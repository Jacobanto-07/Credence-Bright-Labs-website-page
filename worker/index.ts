import type {
  AdminRole,
  AuthenticatedAdmin,
  WorkerEnv,
  WorkerExecutionContext,
  WorkerScheduledController,
} from './types';
import {
  buildCorsHeaders,
  enforceRateLimit,
  errorResponse,
  generateReferenceId,
  jsonResponse,
  writeAuditLog,
} from './lib/http';
import {
  createAdminSession,
  getAuthenticatedAdmin,
  hashPassword,
  hasRole,
  revokeCurrentSession,
  timingSafeStringEqual,
  verifyPassword,
} from './lib/auth';
import { verifyTurnstileToken } from './lib/turnstile';
import {
  ALLOWED_RESUME_EXTENSIONS,
  ALLOWED_RESUME_MIMES,
  cleanText,
  DEFAULT_MAX_RESUME_BYTES,
  getExtension,
  hasValidResumeSignature,
  isValidEmail,
  sanitizeDownloadFilename,
  validateEmployerPayload,
} from './lib/validation';
import {
  CANDIDATE_STATUSES,
  EMPLOYER_STATUSES,
  GENERAL_CONTACT_STATUSES,
  TA360_STATUSES,
  validateAdminRole,
  validateCandidateFormData,
  validateContactPayload,
  validateJobVacancyPayload,
  validatePasswordStrength,
} from './lib/extraValidation';
import {
  dispatchWorkflowNotifications,
  loadServerEmailConfig,
  maskEmailForLog,
  retryDueFailedNotifications,
  retryNotificationById,
} from './lib/email';
import {
  createAdminUser,
  createCandidateSubmission,
  createContactMessage,
  createEmployerEnquiry,
  createJobVacancy,
  deleteDriveFile,
  deleteJobVacancy,
  downloadPrivateFileFromDrive,
  findAdminUserByEmail,
  findAdminUserById,
  getCandidateSubmissionById,
  getContactMessageById,
  getJobById,
  getPublishedJobById,
  getResumesFolderId,
  hasAnySuperAdmin,
  isGoogleStorageConfigured,
  listAdminUsers,
  listAllJobs,
  listAuditLogs,
  listCandidateSubmissions,
  listContactMessages,
  listEmployerEnquiries,
  listNotificationLogs,
  listPublishedJobs,
  pruneExpiredSessionRevocations,
  updateAdminUser,
  updateCandidateStatus,
  updateContactMessageStatus,
  updateEmployerEnquiryStatus,
  updateJobVacancy,
  uploadPrivateResumeToDrive,
} from './lib/google';

const STAFF_WRITE_ROLES: readonly AdminRole[] = ['super_admin', 'recruiter'];
const MAX_JSON_BODY_BYTES = 262_144; // 256 KB
const MAX_MULTIPART_BODY_BYTES = 3_145_728; // 3 MB envelope (resume strictly <= 2 MB)

async function readJsonBody(
  request: Request
): Promise<{ data?: Record<string, unknown>; tooLarge?: boolean }> {
  try {
    const contentLength = Number(request.headers.get('Content-Length') ?? '0');
    if (Number.isFinite(contentLength) && contentLength > MAX_JSON_BODY_BYTES) {
      return { tooLarge: true };
    }
    const contentType = request.headers.get('Content-Type') ?? '';
    if (!contentType.toLowerCase().includes('application/json')) return {};
    const raw = await request.text();
    if (new TextEncoder().encode(raw).byteLength > MAX_JSON_BODY_BYTES) {
      return { tooLarge: true };
    }
    const data = JSON.parse(raw);
    if (!data || typeof data !== 'object' || Array.isArray(data)) return {};
    return { data: data as Record<string, unknown> };
  } catch {
    return {};
  }
}

function safeParseJsonObject(raw: unknown): Record<string, unknown> | null {
  if (!raw || typeof raw !== 'string') return null;
  try {
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as Record<string, unknown>;
    }
    return null;
  } catch {
    return null;
  }
}

function maskPhoneForViewer(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length <= 4) return '****';
  return `******${digits.slice(-4)}`;
}

function getMaxResumeBytes(env: WorkerEnv): number {
  const parsed = Number(env.MAX_RESUME_BYTES);
  if (Number.isFinite(parsed) && parsed > 0 && parsed <= DEFAULT_MAX_RESUME_BYTES) {
    return parsed;
  }
  return DEFAULT_MAX_RESUME_BYTES;
}

function getClientIp(request: Request): string {
  return request.headers.get('CF-Connecting-IP') || 'unknown';
}

async function requireAdmin(
  request: Request,
  env: WorkerEnv,
  cors: Record<string, string>,
  allowedRoles?: readonly AdminRole[]
): Promise<{ admin?: AuthenticatedAdmin; response?: Response }> {
  const admin = await getAuthenticatedAdmin(request, env);
  if (!admin) {
    return { response: errorResponse('Authentication required.', 401, cors) };
  }
  if (allowedRoles && !hasRole(admin, allowedRoles)) {
    return {
      response: errorResponse('You do not have permission for this action.', 403, cors),
    };
  }
  return { admin };
}

export default {
  async fetch(
    request: Request,
    env: WorkerEnv,
    ctx?: WorkerExecutionContext
  ): Promise<Response> {
    const cors = buildCorsHeaders(request, env);
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, '') || '/';
    const method = request.method.toUpperCase();

    if (method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: cors });
    }

    try {
      // --- Health Check ---
      if (method === 'GET' && path === '/api/health') {
        return jsonResponse(
          {
            ok: true,
            service: 'credence-bright-labs-api',
            environment: env.ENVIRONMENT ?? 'unconfigured',
            storageBackend: 'google_drive_sheets',
            storageConfigured: isGoogleStorageConfigured(env),
            turnstileEnabled: (env.TURNSTILE_ENABLED ?? 'true').toLowerCase() !== 'false',
            emailEnabled: loadServerEmailConfig(env).enabled,
            maxResumeBytes: getMaxResumeBytes(env),
          },
          200,
          cors
        );
      }

      if (!isGoogleStorageConfigured(env)) {
        return errorResponse(
          'Google Drive and Google Sheets storage is not yet configured for this environment.',
          503,
          cors
        );
      }

      // --- Public Job Vacancies ---
      if (method === 'GET' && path === '/api/jobs') {
        const vacancies = await listPublishedJobs(env, {
          keyword: cleanText(url.searchParams.get('keyword') ?? '', 120),
          industry: cleanText(url.searchParams.get('industry') ?? '', 120),
          functionalArea: cleanText(url.searchParams.get('functionalArea') ?? '', 120),
          location: cleanText(url.searchParams.get('location') ?? '', 120),
          experienceLevel: cleanText(url.searchParams.get('experienceLevel') ?? '', 80),
          employmentType: cleanText(url.searchParams.get('employmentType') ?? '', 80),
        });

        return jsonResponse({ vacancies }, 200, cors);
      }

      const publicJobMatch = /^\/api\/jobs\/([a-zA-Z0-9_-]{1,100})$/.exec(path);
      if (method === 'GET' && publicJobMatch) {
        const vacancy = await getPublishedJobById(env, publicJobMatch[1]);
        if (!vacancy) return errorResponse('Vacancy not found.', 404, cors);
        return jsonResponse({ vacancy }, 200, cors);
      }

      // --- Public Employer Hiring Enquiry ---
      if (method === 'POST' && path === '/api/enquiries/employer') {
        const ip = getClientIp(request);
        const rl = await enforceRateLimit(env, {
          key: `emp:${ip}`,
          maxRequests: 20,
          windowMs: 10 * 60_000,
        });
        if (!rl.allowed) {
          return errorResponse(
            'Too many requests. Please wait a few minutes and try again.',
            429,
            cors,
            undefined,
            { 'Retry-After': String(rl.retryAfterSeconds) }
          );
        }

        const parsedBody = await readJsonBody(request);
        if (parsedBody.tooLarge) {
          return errorResponse('Request payload is too large.', 413, cors);
        }
        const body = parsedBody.data;
        if (!body) return errorResponse('Expected JSON request body.', 400, cors);

        const turnstile = await verifyTurnstileToken(
          typeof body.turnstileToken === 'string' ? body.turnstileToken : null,
          ip === 'unknown' ? null : ip,
          env
        );
        if (!turnstile.ok) {
          return errorResponse(
            turnstile.error ?? 'Verification failed.',
            turnstile.status ?? 403,
            cors
          );
        }

        const { data, errors } = validateEmployerPayload(body);
        if (!data || errors) {
          return errorResponse('Please correct the highlighted fields.', 400, cors, { fields: errors });
        }

        const enquiryId = crypto.randomUUID();
        const referenceId = generateReferenceId('EMP');

        const { createdAt } = await createEmployerEnquiry(env, {
          id: enquiryId,
          referenceId,
          contactPersonName: data.contactPersonName,
          companyName: data.companyName,
          businessEmail: data.businessEmail,
          contactNumber: data.contactNumber,
          companyWebsite: data.companyWebsite,
          industry: data.industry,
          hiringCategory: data.hiringCategory,
          additionalInformation: data.additionalInformation,
          requirements: data.requirements,
        });

        await writeAuditLog(env, {
          action: 'employer_enquiry.created',
          resourceType: 'employer_enquiry',
          resourceId: enquiryId,
          metadata: { referenceId, positionCount: data.requirements.length },
        });

        const notifications = await dispatchWorkflowNotifications(
          env,
          {
            eventType: 'employer_enquiry',
            referenceId,
            contactPersonName: data.contactPersonName,
            companyName: data.companyName,
            businessEmail: data.businessEmail,
            contactNumber: data.contactNumber,
            companyWebsite: data.companyWebsite,
            industry: data.industry,
            hiringCategory: data.hiringCategory,
            additionalInformation: data.additionalInformation,
            requirements: data.requirements.map((r) => ({
              jobTitle: r.jobTitle,
              vacancies: r.vacancies,
              experienceRequired: r.experienceRequired,
              employmentType: r.employmentType,
              jobLocation: r.jobLocation,
              hiringTimeline: r.hiringTimeline,
            })),
            submittedAtIso: createdAt,
          },
          { backgroundCtx: ctx }
        );

        return jsonResponse(
          {
            referenceId,
            notifications: {
              emailEnabled: notifications.emailEnabled,
              items: notifications.results.map((r) => ({
                templateKey: r.templateKey,
                audience: r.audience,
                status: r.status,
              })),
            },
          },
          201,
          cors
        );
      }

      // --- Public General / TA360 Contact Message ---
      if (method === 'POST' && path === '/api/enquiries/contact') {
        const ip = getClientIp(request);
        const rl = await enforceRateLimit(env, {
          key: `msg:${ip}`,
          maxRequests: 20,
          windowMs: 10 * 60_000,
        });
        if (!rl.allowed) {
          return errorResponse(
            'Too many requests. Please wait a few minutes and try again.',
            429,
            cors,
            undefined,
            { 'Retry-After': String(rl.retryAfterSeconds) }
          );
        }

        const parsedBody = await readJsonBody(request);
        if (parsedBody.tooLarge) {
          return errorResponse('Request payload is too large.', 413, cors);
        }
        const body = parsedBody.data;
        if (!body) return errorResponse('Expected JSON request body.', 400, cors);

        const turnstile = await verifyTurnstileToken(
          typeof body.turnstileToken === 'string' ? body.turnstileToken : null,
          ip === 'unknown' ? null : ip,
          env
        );
        if (!turnstile.ok) {
          return errorResponse(
            turnstile.error ?? 'Verification failed.',
            turnstile.status ?? 403,
            cors
          );
        }

        const { data, errors } = validateContactPayload(body);
        if (!data || errors) {
          return errorResponse('Please correct the highlighted fields.', 400, cors, { fields: errors });
        }

        const messageId = crypto.randomUUID();
        const isTa360Enquiry = data.enquiryType === 'TA360';
        const referenceId = generateReferenceId(isTa360Enquiry ? 'TA360' : 'MSG');

        const { createdAt } = await createContactMessage(env, {
          id: messageId,
          referenceId,
          fullName: data.fullName,
          businessEmail: data.businessEmail,
          phoneNumber: data.phoneNumber,
          companyName: data.companyName,
          companySize: data.companySize,
          recruiterCount: data.recruiterCount,
          enquiryType: data.enquiryType,
          subject: data.subject,
          message: data.message,
        });

        await writeAuditLog(env, {
          action: 'contact_message.created',
          resourceType: 'contact_message',
          resourceId: messageId,
          metadata: { referenceId, enquiryType: data.enquiryType },
        });

        const notifications = isTa360Enquiry
          ? await dispatchWorkflowNotifications(
              env,
              {
                eventType: 'ta360_enquiry',
                referenceId,
                contactPersonName: data.fullName,
                companyName: data.companyName ?? 'Not provided',
                businessEmail: data.businessEmail,
                phoneNumber: data.phoneNumber,
                companySize: data.companySize,
                recruiterCount: data.recruiterCount,
                message: data.message,
                submittedAtIso: createdAt,
              },
              { backgroundCtx: ctx }
            )
          : await dispatchWorkflowNotifications(
              env,
              {
                eventType: 'general_enquiry',
                referenceId,
                fullName: data.fullName,
                businessEmail: data.businessEmail,
                phoneNumber: data.phoneNumber,
                companyName: data.companyName,
                enquiryCategory: data.enquiryType,
                subject: data.subject,
                message: data.message,
                submittedAtIso: createdAt,
              },
              { backgroundCtx: ctx }
            );

        return jsonResponse(
          {
            referenceId,
            notifications: {
              emailEnabled: notifications.emailEnabled,
              items: notifications.results.map((r) => ({
                templateKey: r.templateKey,
                audience: r.audience,
                status: r.status,
              })),
            },
          },
          201,
          cors
        );
      }

      // --- Public Candidate Submission + Private Google Drive Resume Upload ---
      if (method === 'POST' && path === '/api/candidates/submit') {
        const ip = getClientIp(request);
        const rl = await enforceRateLimit(env, {
          key: `cnd:${ip}`,
          maxRequests: 15,
          windowMs: 10 * 60_000,
        });
        if (!rl.allowed) {
          return errorResponse(
            'Too many requests. Please wait a few minutes and try again.',
            429,
            cors,
            undefined,
            { 'Retry-After': String(rl.retryAfterSeconds) }
          );
        }

        const contentLength = Number(request.headers.get('Content-Length') ?? '0');
        if (Number.isFinite(contentLength) && contentLength > MAX_MULTIPART_BODY_BYTES) {
          return errorResponse('Resume file size must not exceed 2 MB.', 413, cors);
        }

        const contentType = request.headers.get('Content-Type') ?? '';
        if (!contentType.toLowerCase().includes('multipart/form-data')) {
          return errorResponse('Expected multipart/form-data submission.', 400, cors);
        }

        const formData = await request.formData();
        const tokenValue = formData.get('turnstileToken');
        const turnstile = await verifyTurnstileToken(
          typeof tokenValue === 'string' ? tokenValue : null,
          ip === 'unknown' ? null : ip,
          env
        );
        if (!turnstile.ok) {
          return errorResponse(
            turnstile.error ?? 'Verification failed.',
            turnstile.status ?? 403,
            cors
          );
        }

        const { data, errors } = validateCandidateFormData(formData);
        if (!data || errors) {
          return errorResponse('Please correct the highlighted fields.', 400, cors, { fields: errors });
        }

        const fileEntry = formData.get('resume');
        if (!fileEntry || typeof fileEntry === 'string') {
          return errorResponse('Resume file (PDF, DOC, or DOCX) is required.', 400, cors);
        }
        const resumeFile = fileEntry as File;
        const maxBytes = getMaxResumeBytes(env);

        const ext = getExtension(resumeFile.name);
        if (!ALLOWED_RESUME_EXTENSIONS.has(ext)) {
          return errorResponse('Only PDF, DOC, and DOCX resume files are accepted.', 400, cors);
        }
        if (resumeFile.type && !ALLOWED_RESUME_MIMES.has(resumeFile.type)) {
          return errorResponse('Unsupported resume MIME type.', 400, cors);
        }
        if (resumeFile.size <= 0) {
          return errorResponse('The uploaded resume file appears to be empty.', 400, cors);
        }
        if (resumeFile.size > maxBytes) {
          return errorResponse('Resume file size must not exceed 2 MB.', 400, cors);
        }

        const fileBytes = new Uint8Array(await resumeFile.arrayBuffer());
        if (fileBytes.byteLength <= 0 || fileBytes.byteLength > maxBytes) {
          return errorResponse('Resume file size must not exceed 2 MB.', 400, cors);
        }
        if (!hasValidResumeSignature(fileBytes, ext)) {
          return errorResponse(
            'The uploaded file content does not match a valid PDF, DOC, or DOCX document.',
            400,
            cors
          );
        }

        let validatedVacancyId: string | null = null;
        let validatedVacancyTitle: string | null = null;
        if (data.jobVacancyId) {
          const vacancy = await getPublishedJobById(env, data.jobVacancyId);
          if (!vacancy) {
            return errorResponse('The selected job vacancy is no longer active.', 400, cors);
          }
          validatedVacancyId = vacancy.id;
          validatedVacancyTitle = vacancy.title;
        }

        const candidateId = crypto.randomUUID();
        const isJobApplication = Boolean(validatedVacancyId && validatedVacancyTitle);
        const referenceId = generateReferenceId(isJobApplication ? 'APP' : 'CND');

        const safeOriginalName = sanitizeDownloadFilename(resumeFile.name);
        const contentTypeHeader =
          ext === 'pdf'
            ? 'application/pdf'
            : ext === 'doc'
              ? 'application/msword'
              : 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
        const storedFileName = `${referenceId}_${candidateId}.${ext}`;

        const uploaded = await uploadPrivateResumeToDrive(env, {
          folderId: getResumesFolderId(env),
          storedFileName,
          originalFileName: safeOriginalName,
          mimeType: contentTypeHeader,
          bytes: fileBytes,
          referenceId,
        });

        let createdAt: string;
        try {
          const res = await createCandidateSubmission(env, {
            id: candidateId,
            referenceId,
            jobVacancyId: validatedVacancyId,
            fullName: data.fullName,
            email: data.email,
            mobileNumber: data.mobileNumber,
            currentLocation: data.currentLocation,
            preferredJobLocation: data.preferredJobLocation,
            currentIndustry: data.currentIndustry,
            preferredIndustry: data.preferredIndustry,
            functionalArea: data.functionalArea,
            currentDesignation: data.currentDesignation,
            totalExperience: data.totalExperience,
            currentCtc: data.currentCtc,
            expectedCtc: data.expectedCtc,
            noticePeriod: data.noticePeriod,
            resumeDriveFileId: uploaded.fileId,
            resumeOriginalName: safeOriginalName,
            resumeMimeType: contentTypeHeader,
            resumeSizeBytes: fileBytes.byteLength,
          });
          createdAt = res.createdAt;
        } catch (sheetErr) {
          // Avoid orphaned private resumes if Google Sheets metadata persistence fails.
          await deleteDriveFile(env, uploaded.fileId).catch(() => {});
          throw sheetErr;
        }

        await writeAuditLog(env, {
          action: 'candidate_submission.created',
          resourceType: 'candidate_submission',
          resourceId: candidateId,
          metadata: {
            referenceId,
            sizeBytes: fileBytes.byteLength,
            ext,
            isJobApplication,
            resumeDriveFileId: uploaded.fileId,
          },
        });

        const notifications =
          isJobApplication && validatedVacancyId && validatedVacancyTitle
            ? await dispatchWorkflowNotifications(
                env,
                {
                  eventType: 'job_application',
                  applicationReferenceId: referenceId,
                  jobReferenceId: validatedVacancyId,
                  jobTitle: validatedVacancyTitle,
                  fullName: data.fullName,
                  email: data.email,
                  currentLocation: data.currentLocation,
                  totalExperience: data.totalExperience,
                  noticePeriod: data.noticePeriod,
                  resumeReceived: true,
                  submittedAtIso: createdAt,
                },
                { backgroundCtx: ctx }
              )
            : await dispatchWorkflowNotifications(
                env,
                {
                  eventType: 'candidate_registration',
                  referenceId,
                  fullName: data.fullName,
                  email: data.email,
                  mobileNumber: data.mobileNumber,
                  currentLocation: data.currentLocation,
                  preferredJobLocation: data.preferredJobLocation,
                  currentIndustry: data.currentIndustry,
                  preferredIndustry: data.preferredIndustry,
                  functionalArea: data.functionalArea,
                  currentDesignation: data.currentDesignation,
                  totalExperience: data.totalExperience,
                  noticePeriod: data.noticePeriod,
                  resumeReceived: true,
                  submittedAtIso: createdAt,
                },
                { backgroundCtx: ctx }
              );

        return jsonResponse(
          {
            referenceId,
            notifications: {
              emailEnabled: notifications.emailEnabled,
              items: notifications.results.map((r) => ({
                templateKey: r.templateKey,
                audience: r.audience,
                status: r.status,
              })),
            },
          },
          201,
          cors
        );
      }

      // --- One-Time Super Admin Bootstrap ---
      if (method === 'POST' && path === '/api/auth/bootstrap') {
        if (!env.ADMIN_BOOTSTRAP_SECRET) {
          return errorResponse('Bootstrap endpoint is disabled.', 403, cors);
        }

        const ip = getClientIp(request);
        const rl = await enforceRateLimit(env, {
          key: `boot:${ip}`,
          maxRequests: 5,
          windowMs: 60 * 60_000,
        });
        if (!rl.allowed) {
          return errorResponse(
            'Too many bootstrap attempts. Please try again later.',
            429,
            cors,
            undefined,
            { 'Retry-After': String(rl.retryAfterSeconds) }
          );
        }

        const providedSecret = request.headers.get('X-Bootstrap-Secret') ?? '';
        if (!providedSecret || !timingSafeStringEqual(providedSecret, env.ADMIN_BOOTSTRAP_SECRET)) {
          return errorResponse('Invalid bootstrap secret.', 403, cors);
        }

        if (await hasAnySuperAdmin(env)) {
          return errorResponse(
            'A super_admin account already exists. Bootstrap is permanently locked.',
            409,
            cors
          );
        }

        const parsedBody = await readJsonBody(request);
        if (parsedBody.tooLarge) {
          return errorResponse('Request payload is too large.', 413, cors);
        }
        const body = parsedBody.data;
        if (!body) return errorResponse('Expected JSON request body.', 400, cors);
        const email = cleanText(body.email, 254).toLowerCase();
        const fullName = cleanText(body.fullName, 160);
        const password = typeof body.password === 'string' ? body.password : '';

        if (!isValidEmail(email)) return errorResponse('Valid email is required.', 400, cors);
        if (fullName.length < 2) return errorResponse('Full name is required.', 400, cors);
        const pwErr = validatePasswordStrength(password);
        if (pwErr) return errorResponse(pwErr, 400, cors);

        const userId = crypto.randomUUID();
        const passwordHash = await hashPassword(password);
        await createAdminUser(env, {
          id: userId,
          email,
          fullName,
          role: 'super_admin',
          passwordHash,
        });

        await writeAuditLog(env, {
          actorUserId: userId,
          actorEmail: email,
          action: 'admin_user.bootstrapped',
          resourceType: 'admin_user',
          resourceId: userId,
        });

        return jsonResponse(
          { user: { id: userId, email, fullName, role: 'super_admin' } },
          201,
          cors
        );
      }

      // --- Staff Authentication ---
      if (method === 'POST' && path === '/api/auth/login') {
        const parsedBody = await readJsonBody(request);
        if (parsedBody.tooLarge) {
          return errorResponse('Request payload is too large.', 413, cors);
        }
        const body = parsedBody.data;
        if (!body) return errorResponse('Expected JSON request body.', 400, cors);
        const email = cleanText(body.email, 254).toLowerCase();
        const password = typeof body.password === 'string' ? body.password : '';

        const ip = getClientIp(request);
        const rl = await enforceRateLimit(env, {
          key: `login:${ip}:${email || 'empty'}`,
          maxRequests: 10,
          windowMs: 15 * 60_000,
        });
        if (!rl.allowed) {
          return errorResponse(
            'Too many sign-in attempts. Please wait 15 minutes before trying again.',
            429,
            cors,
            undefined,
            { 'Retry-After': String(rl.retryAfterSeconds) }
          );
        }

        if (!isValidEmail(email) || !password) {
          return errorResponse('Invalid email or password.', 401, cors);
        }

        const user = await findAdminUserByEmail(env, email);
        if (!user || !user.isActive) {
          return errorResponse('Invalid email or password.', 401, cors);
        }

        const valid = await verifyPassword(password, user.passwordHash);
        if (!valid) {
          return errorResponse('Invalid email or password.', 401, cors);
        }

        const session = await createAdminSession(env, { id: user.id, role: user.role });
        await writeAuditLog(env, {
          actorUserId: user.id,
          actorEmail: user.email,
          action: 'auth.login',
          resourceType: 'admin_session',
          resourceId: session.sessionId,
        });

        return jsonResponse(
          {
            token: session.token,
            expiresAt: session.expiresAt,
            user: {
              id: user.id,
              email: user.email,
              fullName: user.fullName,
              role: user.role,
            },
          },
          200,
          cors
        );
      }

      if (method === 'POST' && path === '/api/auth/logout') {
        await revokeCurrentSession(request, env);
        return jsonResponse({ ok: true }, 200, cors);
      }

      if (method === 'GET' && path === '/api/auth/me') {
        const auth = await requireAdmin(request, env, cors);
        if (auth.response || !auth.admin) return auth.response!;
        return jsonResponse(
          {
            user: {
              id: auth.admin.id,
              email: auth.admin.email,
              fullName: auth.admin.fullName,
              role: auth.admin.role,
            },
          },
          200,
          cors
        );
      }

      // --- Admin: Employer Enquiries ---
      if (method === 'GET' && path === '/api/admin/employers') {
        const auth = await requireAdmin(request, env, cors);
        if (auth.response || !auth.admin) return auth.response!;

        const enquiries = await listEmployerEnquiries(env);
        return jsonResponse({ enquiries }, 200, cors);
      }

      const employerStatusMatch = /^\/api\/admin\/employers\/([a-zA-Z0-9_-]+)\/status$/.exec(path);
      if (method === 'PATCH' && employerStatusMatch) {
        const auth = await requireAdmin(request, env, cors, STAFF_WRITE_ROLES);
        if (auth.response || !auth.admin) return auth.response!;

        const parsedBody = await readJsonBody(request);
        const body = parsedBody.data;
        const status = cleanText(body?.status, 30);
        if (!EMPLOYER_STATUSES.has(status)) {
          return errorResponse('Invalid status value.', 400, cors);
        }

        const updated = await updateEmployerEnquiryStatus(env, employerStatusMatch[1], status);
        if (!updated) return errorResponse('Employer enquiry not found.', 404, cors);

        await writeAuditLog(env, {
          actorUserId: auth.admin.id,
          actorEmail: auth.admin.email,
          action: 'employer_enquiry.status_updated',
          resourceType: 'employer_enquiry',
          resourceId: employerStatusMatch[1],
          metadata: { status },
        });

        return jsonResponse({ ok: true, status }, 200, cors);
      }

      // --- Admin: Candidates & Private Drive Resume Streaming ---
      if (method === 'GET' && path === '/api/admin/candidates') {
        const auth = await requireAdmin(request, env, cors);
        if (auth.response || !auth.admin) return auth.response!;

        const rows = await listCandidateSubmissions(env);
        const isViewer = auth.admin.role === 'viewer';

        return jsonResponse(
          {
            candidates: rows.map((c) => ({
              id: c.id,
              referenceId: c.reference_id,
              jobVacancyId: c.job_vacancy_id || null,
              fullName: c.full_name,
              email: isViewer ? maskEmailForLog(c.email) : c.email,
              mobileNumber: isViewer ? maskPhoneForViewer(c.mobile_number) : c.mobile_number,
              currentLocation: c.current_location,
              preferredJobLocation: c.preferred_job_location,
              currentIndustry: c.current_industry,
              preferredIndustry: c.preferred_industry,
              functionalArea: c.functional_area,
              currentDesignation: c.current_designation,
              totalExperience: c.total_experience,
              currentCtc: isViewer ? null : c.current_ctc || null,
              expectedCtc: isViewer ? null : c.expected_ctc || null,
              noticePeriod: c.notice_period,
              resumeOriginalName: isViewer ? 'restricted' : c.resume_original_name,
              resumeMimeType: c.resume_mime_type,
              resumeSizeBytes: Number(c.resume_size_bytes || '0'),
              status: c.status || 'new',
              createdAt: c.created_at,
            })),
          },
          200,
          cors
        );
      }

      const candidateStatusMatch = /^\/api\/admin\/candidates\/([a-zA-Z0-9_-]+)\/status$/.exec(path);
      if (method === 'PATCH' && candidateStatusMatch) {
        const auth = await requireAdmin(request, env, cors, STAFF_WRITE_ROLES);
        if (auth.response || !auth.admin) return auth.response!;

        const parsedBody = await readJsonBody(request);
        const body = parsedBody.data;
        const status = cleanText(body?.status, 30);
        if (!CANDIDATE_STATUSES.has(status)) {
          return errorResponse('Invalid status value.', 400, cors);
        }

        const updated = await updateCandidateStatus(env, candidateStatusMatch[1], status);
        if (!updated) return errorResponse('Candidate record not found.', 404, cors);

        await writeAuditLog(env, {
          actorUserId: auth.admin.id,
          actorEmail: auth.admin.email,
          action: 'candidate_submission.status_updated',
          resourceType: 'candidate_submission',
          resourceId: candidateStatusMatch[1],
          metadata: { status },
        });

        return jsonResponse({ ok: true, status }, 200, cors);
      }

      const candidateResumeMatch = /^\/api\/admin\/candidates\/([a-zA-Z0-9_-]+)\/resume$/.exec(path);
      if (method === 'GET' && candidateResumeMatch) {
        const auth = await requireAdmin(request, env, cors, STAFF_WRITE_ROLES);
        if (auth.response || !auth.admin) return auth.response!;

        const entry = await getCandidateSubmissionById(env, candidateResumeMatch[1]);
        if (!entry) return errorResponse('Candidate record not found.', 404, cors);

        const driveResponse = await downloadPrivateFileFromDrive(
          env,
          entry.record.resume_drive_file_id
        );
        if (!driveResponse || !driveResponse.body) {
          return errorResponse('Resume file not found in private storage.', 404, cors);
        }

        const safeName = sanitizeDownloadFilename(entry.record.resume_original_name);

        await writeAuditLog(env, {
          actorUserId: auth.admin.id,
          actorEmail: auth.admin.email,
          action: 'candidate_resume.downloaded',
          resourceType: 'candidate_submission',
          resourceId: entry.record.id,
          metadata: { resumeDriveFileId: entry.record.resume_drive_file_id },
        });

        return new Response(driveResponse.body as unknown as BodyInit, {
          status: 200,
          headers: {
            ...cors,
            'Content-Type': entry.record.resume_mime_type || 'application/octet-stream',
            'Content-Disposition': `attachment; filename="${safeName}"`,
            'Cache-Control': 'private, no-store',
            'X-Content-Type-Options': 'nosniff',
          },
        });
      }

      // --- Admin: Contact & TA360 Messages ---
      if (method === 'GET' && path === '/api/admin/contacts') {
        const auth = await requireAdmin(request, env, cors);
        if (auth.response || !auth.admin) return auth.response!;

        const messages = await listContactMessages(env);
        return jsonResponse({ messages }, 200, cors);
      }

      const contactStatusMatch = /^\/api\/admin\/contacts\/([a-zA-Z0-9_-]+)\/status$/.exec(path);
      if (method === 'PATCH' && contactStatusMatch) {
        const auth = await requireAdmin(request, env, cors, STAFF_WRITE_ROLES);
        if (auth.response || !auth.admin) return auth.response!;

        const parsedBody = await readJsonBody(request);
        const body = parsedBody.data;
        const status = cleanText(body?.status, 30);

        const existing = await getContactMessageById(env, contactStatusMatch[1]);
        if (!existing) return errorResponse('Message not found.', 404, cors);

        const allowedSet =
          existing.record.enquiry_type === 'TA360'
            ? TA360_STATUSES
            : GENERAL_CONTACT_STATUSES;
        if (!allowedSet.has(status)) {
          return errorResponse('Invalid status value for this enquiry type.', 400, cors);
        }

        await updateContactMessageStatus(env, contactStatusMatch[1], status);

        await writeAuditLog(env, {
          actorUserId: auth.admin.id,
          actorEmail: auth.admin.email,
          action: 'contact_message.status_updated',
          resourceType: 'contact_message',
          resourceId: existing.record.id,
          metadata: { status, enquiryType: existing.record.enquiry_type },
        });

        return jsonResponse({ ok: true, status }, 200, cors);
      }

      // --- Admin: Job Vacancies CRUD ---
      if (method === 'GET' && path === '/api/admin/jobs') {
        const auth = await requireAdmin(request, env, cors);
        if (auth.response || !auth.admin) return auth.response!;

        const vacancies = await listAllJobs(env);
        return jsonResponse(
          {
            vacancies: vacancies.map((v) => ({
              id: v.id,
              title: v.title,
              companyName: v.companyName,
              discloseCompanyName: v.discloseCompanyName,
              industry: v.industry,
              functionalArea: v.functionalArea,
              location: v.location,
              experienceLevel: v.experienceLevel,
              experienceRequired: v.experienceRequired,
              employmentType: v.employmentType,
              summary: v.summary,
              datePosted: v.datePosted,
              status: v.status,
              createdAt: v.createdAt,
              updatedAt: v.updatedAt,
            })),
          },
          200,
          cors
        );
      }

      if (method === 'POST' && path === '/api/admin/jobs') {
        const auth = await requireAdmin(request, env, cors, STAFF_WRITE_ROLES);
        if (auth.response || !auth.admin) return auth.response!;

        const parsedBody = await readJsonBody(request);
        if (parsedBody.tooLarge) {
          return errorResponse('Request payload is too large.', 413, cors);
        }
        const body = parsedBody.data;
        if (!body) return errorResponse('Expected JSON request body.', 400, cors);
        const { data, errors } = validateJobVacancyPayload(body);
        if (!data || errors) {
          return errorResponse('Invalid job vacancy fields.', 400, cors, { fields: errors });
        }

        const id = crypto.randomUUID();
        await createJobVacancy(env, {
          id,
          title: data.title,
          companyName: data.companyName,
          discloseCompanyName: data.discloseCompanyName,
          industry: data.industry,
          functionalArea: data.functionalArea,
          location: data.location,
          experienceLevel: data.experienceLevel,
          experienceRequired: data.experienceRequired,
          employmentType: data.employmentType,
          summary: data.summary,
          status: data.status,
          datePosted: data.datePosted,
          createdBy: auth.admin.id,
        });

        await writeAuditLog(env, {
          actorUserId: auth.admin.id,
          actorEmail: auth.admin.email,
          action: 'job_vacancy.created',
          resourceType: 'job_vacancy',
          resourceId: id,
          metadata: { status: data.status, title: data.title },
        });

        return jsonResponse({ id }, 201, cors);
      }

      const adminJobMatch = /^\/api\/admin\/jobs\/([a-zA-Z0-9_-]+)$/.exec(path);
      if (method === 'PATCH' && adminJobMatch) {
        const auth = await requireAdmin(request, env, cors, STAFF_WRITE_ROLES);
        if (auth.response || !auth.admin) return auth.response!;

        const parsedBody = await readJsonBody(request);
        if (parsedBody.tooLarge) {
          return errorResponse('Request payload is too large.', 413, cors);
        }
        const body = parsedBody.data;
        if (!body) return errorResponse('Expected JSON request body.', 400, cors);

        const existing = await getJobById(env, adminJobMatch[1]);
        if (!existing) return errorResponse('Job vacancy not found.', 404, cors);

        const merged = {
          title: body.title ?? existing.mapped.title,
          companyName:
            body.companyName !== undefined ? body.companyName : existing.mapped.companyName,
          discloseCompanyName:
            body.discloseCompanyName !== undefined
              ? body.discloseCompanyName
              : existing.mapped.discloseCompanyName,
          industry: body.industry ?? existing.mapped.industry,
          functionalArea: body.functionalArea ?? existing.mapped.functionalArea,
          location: body.location ?? existing.mapped.location,
          experienceLevel: body.experienceLevel ?? existing.mapped.experienceLevel,
          experienceRequired:
            body.experienceRequired ?? existing.mapped.experienceRequired,
          employmentType: body.employmentType ?? existing.mapped.employmentType,
          summary: body.summary ?? existing.mapped.summary,
          status: body.status ?? existing.mapped.status,
          datePosted:
            body.datePosted !== undefined ? body.datePosted : existing.mapped.datePosted,
        };

        const { data, errors } = validateJobVacancyPayload(merged);
        if (!data || errors) {
          return errorResponse('Invalid job vacancy fields.', 400, cors, { fields: errors });
        }

        await updateJobVacancy(env, adminJobMatch[1], {
          title: data.title,
          companyName: data.companyName,
          discloseCompanyName: data.discloseCompanyName,
          industry: data.industry,
          functionalArea: data.functionalArea,
          location: data.location,
          experienceLevel: data.experienceLevel,
          experienceRequired: data.experienceRequired,
          employmentType: data.employmentType,
          summary: data.summary,
          status: data.status,
          datePosted: data.datePosted,
        });

        await writeAuditLog(env, {
          actorUserId: auth.admin.id,
          actorEmail: auth.admin.email,
          action: 'job_vacancy.updated',
          resourceType: 'job_vacancy',
          resourceId: adminJobMatch[1],
          metadata: { status: data.status },
        });

        return jsonResponse({ ok: true }, 200, cors);
      }

      if (method === 'DELETE' && adminJobMatch) {
        const auth = await requireAdmin(request, env, cors, STAFF_WRITE_ROLES);
        if (auth.response || !auth.admin) return auth.response!;

        const deleted = await deleteJobVacancy(env, adminJobMatch[1]);
        if (!deleted) return errorResponse('Job vacancy not found.', 404, cors);

        await writeAuditLog(env, {
          actorUserId: auth.admin.id,
          actorEmail: auth.admin.email,
          action: 'job_vacancy.deleted',
          resourceType: 'job_vacancy',
          resourceId: adminJobMatch[1],
        });

        return jsonResponse({ ok: true }, 200, cors);
      }

      // --- Admin: Staff Users & Roles (super_admin only) ---
      if (method === 'GET' && path === '/api/admin/users') {
        const auth = await requireAdmin(request, env, cors, ['super_admin']);
        if (auth.response || !auth.admin) return auth.response!;

        const users = await listAdminUsers(env);
        return jsonResponse(
          {
            users: users.map((u) => ({
              id: u.id,
              email: u.email,
              fullName: u.fullName,
              role: u.role,
              isActive: u.isActive,
              createdAt: u.createdAt,
            })),
          },
          200,
          cors
        );
      }

      if (method === 'POST' && path === '/api/admin/users') {
        const auth = await requireAdmin(request, env, cors, ['super_admin']);
        if (auth.response || !auth.admin) return auth.response!;

        const parsedBody = await readJsonBody(request);
        if (parsedBody.tooLarge) {
          return errorResponse('Request payload is too large.', 413, cors);
        }
        const body = parsedBody.data;
        if (!body) return errorResponse('Expected JSON request body.', 400, cors);
        const email = cleanText(body.email, 254).toLowerCase();
        const fullName = cleanText(body.fullName, 160);
        const role = validateAdminRole(body.role);
        const password = typeof body.password === 'string' ? body.password : '';

        if (!isValidEmail(email)) return errorResponse('Valid email is required.', 400, cors);
        if (fullName.length < 2) return errorResponse('Full name is required.', 400, cors);
        if (!role) return errorResponse('Invalid role.', 400, cors);
        const pwErr = validatePasswordStrength(password);
        if (pwErr) return errorResponse(pwErr, 400, cors);

        const existing = await findAdminUserByEmail(env, email);
        if (existing) return errorResponse('A staff user with this email already exists.', 409, cors);

        const id = crypto.randomUUID();
        const passwordHash = await hashPassword(password);
        await createAdminUser(env, { id, email, fullName, role, passwordHash });

        await writeAuditLog(env, {
          actorUserId: auth.admin.id,
          actorEmail: auth.admin.email,
          action: 'admin_user.created',
          resourceType: 'admin_user',
          resourceId: id,
          metadata: { email, role },
        });

        return jsonResponse({ id }, 201, cors);
      }

      const adminUserMatch = /^\/api\/admin\/users\/([a-zA-Z0-9_-]+)$/.exec(path);
      if (method === 'PATCH' && adminUserMatch) {
        const auth = await requireAdmin(request, env, cors, ['super_admin']);
        if (auth.response || !auth.admin) return auth.response!;

        const targetId = adminUserMatch[1];
        const parsedBody = await readJsonBody(request);
        if (parsedBody.tooLarge) {
          return errorResponse('Request payload is too large.', 413, cors);
        }
        const body = parsedBody.data;
        if (!body) return errorResponse('Expected JSON request body.', 400, cors);

        const existing = await findAdminUserById(env, targetId);
        if (!existing) return errorResponse('Staff user not found.', 404, cors);

        const nextRole =
          body.role !== undefined ? validateAdminRole(body.role) : existing.user.role;
        if (!nextRole) return errorResponse('Invalid role.', 400, cors);
        const nextActive =
          body.isActive !== undefined ? Boolean(body.isActive) : existing.user.isActive;

        if (targetId === auth.admin.id && !nextActive) {
          return errorResponse('You cannot deactivate your own account.', 400, cors);
        }

        await updateAdminUser(env, targetId, { role: nextRole, isActive: nextActive });

        await writeAuditLog(env, {
          actorUserId: auth.admin.id,
          actorEmail: auth.admin.email,
          action: 'admin_user.updated',
          resourceType: 'admin_user',
          resourceId: targetId,
          metadata: { role: nextRole, isActive: nextActive },
        });

        return jsonResponse({ ok: true }, 200, cors);
      }

      // --- Admin: Audit Logs (super_admin only) ---
      if (method === 'GET' && path === '/api/admin/audit-logs') {
        const auth = await requireAdmin(request, env, cors, ['super_admin']);
        if (auth.response || !auth.admin) return auth.response!;

        const rows = await listAuditLogs(env, 150);
        return jsonResponse(
          {
            logs: rows.map((l) => ({
              id: l.id,
              actorEmail: l.actor_email || null,
              action: l.action,
              resourceType: l.resource_type,
              resourceId: l.resource_id || null,
              metadata: safeParseJsonObject(l.metadata_json),
              createdAt: l.created_at,
            })),
          },
          200,
          cors
        );
      }

      // --- Admin: Email Notification Status Logs & Manual Retry (super_admin only) ---
      if (method === 'GET' && path === '/api/admin/notifications') {
        const auth = await requireAdmin(request, env, cors, ['super_admin']);
        if (auth.response || !auth.admin) return auth.response!;

        const rows = await listNotificationLogs(env, 200);
        const emailConfig = loadServerEmailConfig(env);
        return jsonResponse(
          {
            emailEnabled: emailConfig.enabled,
            providerName: emailConfig.provider,
            notifications: rows.map((n) => ({
              id: n.id,
              eventType: n.event_type,
              audience: n.audience,
              templateKey: n.template_key,
              referenceId: n.reference_id,
              secondaryReferenceId: n.secondary_reference_id || null,
              recipientMasked: n.recipient_masked,
              subjectRedacted: n.subject_redacted,
              providerName: n.provider_name,
              providerMessageId: n.provider_message_id || null,
              status: n.status,
              attemptCount: Number(n.attempt_count || '0'),
              lastErrorCode: n.last_error_code || null,
              lastErrorSummary: n.last_error_summary || null,
              nextRetryAt: n.next_retry_at || null,
              sentAt: n.sent_at || null,
              createdAt: n.created_at,
            })),
          },
          200,
          cors
        );
      }

      const notificationRetryMatch = /^\/api\/admin\/notifications\/([a-zA-Z0-9_-]+)\/retry$/.exec(path);
      if (method === 'POST' && notificationRetryMatch) {
        const auth = await requireAdmin(request, env, cors, ['super_admin']);
        if (auth.response || !auth.admin) return auth.response!;

        const result = await retryNotificationById(env, notificationRetryMatch[1]);
        await writeAuditLog(env, {
          actorUserId: auth.admin.id,
          actorEmail: auth.admin.email,
          action: 'email_notification.retried',
          resourceType: 'email_notification',
          resourceId: notificationRetryMatch[1],
          metadata: { ok: result.ok, status: result.status },
        });

        if (result.reason === 'Notification log entry not found.') {
          return errorResponse(result.reason, 404, cors);
        }

        return jsonResponse(result, 200, cors);
      }

      return errorResponse('Not found.', 404, cors);
    } catch (err) {
      console.error('Worker API error:', err instanceof Error ? err.message : 'Unknown error');
      return errorResponse('An internal server error occurred.', 500, cors);
    }
  },

  async scheduled(
    _controller: WorkerScheduledController,
    env: WorkerEnv,
    ctx: WorkerExecutionContext
  ): Promise<void> {
    if (!isGoogleStorageConfigured(env)) return;

    const cleanupAndRetry = async () => {
      await retryDueFailedNotifications(env, 25).catch(() => {});
      await pruneExpiredSessionRevocations(env).catch(() => {});
    };

    ctx.waitUntil(cleanupAndRetry());
  },
};
