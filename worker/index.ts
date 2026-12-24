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
  extractBearerToken,
  getAuthenticatedAdmin,
  hashPassword,
  hashSessionToken,
  hasRole,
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

function mapPublicJobRow(row: Record<string, unknown>) {
  const disclose = Number(row.disclose_company_name) === 1;
  return {
    id: String(row.id),
    title: String(row.title),
    companyName: disclose && row.company_name ? String(row.company_name) : undefined,
    discloseCompanyName: disclose,
    industry: String(row.industry),
    functionalArea: String(row.functional_area),
    location: String(row.location),
    experienceLevel: String(row.experience_level),
    experienceRequired: String(row.experience_required),
    employmentType: String(row.employment_type),
    summary: String(row.summary),
    datePosted: row.date_posted ? String(row.date_posted) : undefined,
  };
}

function mapAdminJobRow(row: Record<string, unknown>) {
  return {
    ...mapPublicJobRow(row),
    companyName: row.company_name ? String(row.company_name) : undefined,
    status: String(row.status),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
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
            turnstileEnabled: (env.TURNSTILE_ENABLED ?? 'true').toLowerCase() !== 'false',
            emailEnabled: loadServerEmailConfig(env).enabled,
            maxResumeBytes: getMaxResumeBytes(env),
          },
          200,
          cors
        );
      }

      // --- Public Job Vacancies ---
      if (method === 'GET' && path === '/api/jobs') {
        const clauses = [`status = 'published'`];
        const params: unknown[] = [];

        const keyword = cleanText(url.searchParams.get('keyword') ?? '', 120).toLowerCase();
        const industry = cleanText(url.searchParams.get('industry') ?? '', 120);
        const functionalArea = cleanText(url.searchParams.get('functionalArea') ?? '', 120);
        const location = cleanText(url.searchParams.get('location') ?? '', 120).toLowerCase();
        const experienceLevel = cleanText(url.searchParams.get('experienceLevel') ?? '', 80);
        const employmentType = cleanText(url.searchParams.get('employmentType') ?? '', 80);

        if (keyword) {
          clauses.push(`(LOWER(title) LIKE ? OR LOWER(summary) LIKE ? OR LOWER(functional_area) LIKE ?)`);
          const like = `%${keyword}%`;
          params.push(like, like, like);
        }
        if (industry) {
          clauses.push(`industry = ?`);
          params.push(industry);
        }
        if (functionalArea) {
          clauses.push(`functional_area = ?`);
          params.push(functionalArea);
        }
        if (location) {
          clauses.push(`LOWER(location) LIKE ?`);
          params.push(`%${location}%`);
        }
        if (experienceLevel) {
          clauses.push(`experience_level = ?`);
          params.push(experienceLevel);
        }
        if (employmentType) {
          clauses.push(`employment_type = ?`);
          params.push(employmentType);
        }

        const result = await env.DB.prepare(
          `SELECT id, title, company_name, disclose_company_name, industry, functional_area,
                  location, experience_level, experience_required, employment_type, summary, date_posted
           FROM job_vacancies
           WHERE ${clauses.join(' AND ')}
           ORDER BY COALESCE(date_posted, created_at) DESC
           LIMIT 200`
        )
          .bind(...params)
          .all<Record<string, unknown>>();

        return jsonResponse(
          { vacancies: result.results.map(mapPublicJobRow) },
          200,
          cors
        );
      }

      const publicJobMatch = /^\/api\/jobs\/([a-zA-Z0-9_-]{1,100})$/.exec(path);
      if (method === 'GET' && publicJobMatch) {
        const row = await env.DB.prepare(
          `SELECT id, title, company_name, disclose_company_name, industry, functional_area,
                  location, experience_level, experience_required, employment_type, summary, date_posted
           FROM job_vacancies
           WHERE id = ? AND status = 'published'`
        )
          .bind(publicJobMatch[1])
          .first<Record<string, unknown>>();

        if (!row) return errorResponse('Vacancy not found.', 404, cors);
        return jsonResponse({ vacancy: mapPublicJobRow(row) }, 200, cors);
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

        const statements = [
          env.DB.prepare(
            `INSERT INTO employer_enquiries (
               id, reference_id, contact_person_name, company_name, business_email,
               contact_number, company_website, industry, hiring_category, additional_information
             ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
          ).bind(
            enquiryId,
            referenceId,
            data.contactPersonName,
            data.companyName,
            data.businessEmail,
            data.contactNumber,
            data.companyWebsite,
            data.industry,
            data.hiringCategory,
            data.additionalInformation
          ),
          ...data.requirements.map((req) =>
            env.DB.prepare(
              `INSERT INTO employer_requirements (
                 id, enquiry_id, job_title, vacancies, experience_required,
                 employment_type, job_location, hiring_timeline, job_description
               ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
            ).bind(
              crypto.randomUUID(),
              enquiryId,
              req.jobTitle,
              req.vacancies,
              req.experienceRequired,
              req.employmentType,
              req.jobLocation,
              req.hiringTimeline,
              req.jobDescription
            )
          ),
        ];

        await env.DB.batch(statements);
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
            submittedAtIso: new Date().toISOString(),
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

        await env.DB.prepare(
          `INSERT INTO contact_messages (
             id, reference_id, full_name, business_email, phone_number,
             company_name, company_size, recruiter_count, enquiry_type, subject, message
           ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
          .bind(
            messageId,
            referenceId,
            data.fullName,
            data.businessEmail,
            data.phoneNumber,
            data.companyName,
            data.companySize,
            data.recruiterCount,
            data.enquiryType,
            data.subject,
            data.message
          )
          .run();

        await writeAuditLog(env, {
          action: 'contact_message.created',
          resourceType: 'contact_message',
          resourceId: messageId,
          metadata: { referenceId, enquiryType: data.enquiryType },
        });

        const submittedAtIso = new Date().toISOString();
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
                submittedAtIso,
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
                submittedAtIso,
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

      // --- Public Candidate Submission + Private R2 Resume Upload ---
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
          const vacancy = await env.DB.prepare(
            `SELECT id, title FROM job_vacancies WHERE id = ? AND status = 'published'`
          )
            .bind(data.jobVacancyId)
            .first<{ id: string; title: string }>();
          if (!vacancy) {
            return errorResponse('The selected job vacancy is no longer active.', 400, cors);
          }
          validatedVacancyId = vacancy.id;
          validatedVacancyTitle = vacancy.title;
        }

        const now = new Date();
        const yyyy = now.getUTCFullYear();
        const mm = String(now.getUTCMonth() + 1).padStart(2, '0');
        const objectKey = `resumes/${yyyy}/${mm}/${crypto.randomUUID()}.${ext}`;
        const safeOriginalName = sanitizeDownloadFilename(resumeFile.name);
        const contentTypeHeader =
          ext === 'pdf'
            ? 'application/pdf'
            : ext === 'doc'
              ? 'application/msword'
              : 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

        await env.RESUMES_BUCKET.put(objectKey, fileBytes, {
          httpMetadata: {
            contentType: contentTypeHeader,
            contentDisposition: `attachment; filename="${safeOriginalName}"`,
          },
          customMetadata: {
            originalName: safeOriginalName,
          },
        });

        const candidateId = crypto.randomUUID();
        const isJobApplication = Boolean(validatedVacancyId && validatedVacancyTitle);
        const referenceId = generateReferenceId(isJobApplication ? 'APP' : 'CND');

        try {
          await env.DB.prepare(
            `INSERT INTO candidate_submissions (
               id, reference_id, job_vacancy_id, full_name, email, mobile_number,
               current_location, preferred_job_location, current_industry, preferred_industry,
               functional_area, current_designation, total_experience, current_ctc,
               expected_ctc, notice_period, resume_object_key, resume_original_name,
               resume_mime_type, resume_size_bytes
             ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
          )
            .bind(
              candidateId,
              referenceId,
              validatedVacancyId,
              data.fullName,
              data.email,
              data.mobileNumber,
              data.currentLocation,
              data.preferredJobLocation,
              data.currentIndustry,
              data.preferredIndustry,
              data.functionalArea,
              data.currentDesignation,
              data.totalExperience,
              data.currentCtc,
              data.expectedCtc,
              data.noticePeriod,
              objectKey,
              safeOriginalName,
              contentTypeHeader,
              fileBytes.byteLength
            )
            .run();
        } catch (dbErr) {
          // Avoid orphaned private resumes if D1 persistence fails.
          await env.RESUMES_BUCKET.delete(objectKey).catch(() => {});
          throw dbErr;
        }

        await writeAuditLog(env, {
          action: 'candidate_submission.created',
          resourceType: 'candidate_submission',
          resourceId: candidateId,
          metadata: { referenceId, sizeBytes: fileBytes.byteLength, ext, isJobApplication },
        });

        const submittedAtIso = new Date().toISOString();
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
                  submittedAtIso,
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
                  submittedAtIso,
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

        const existingAdmin = await env.DB.prepare(
          `SELECT id FROM admin_users WHERE role = 'super_admin' LIMIT 1`
        ).first<{ id: string }>();
        if (existingAdmin) {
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
        await env.DB.prepare(
          `INSERT INTO admin_users (id, email, full_name, role, password_hash, is_active)
           VALUES (?, ?, ?, 'super_admin', ?, 1)`
        )
          .bind(userId, email, fullName, passwordHash)
          .run();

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

        const user = await env.DB.prepare(
          `SELECT id, email, full_name, role, password_hash, is_active
           FROM admin_users WHERE email = ?`
        )
          .bind(email)
          .first<{
            id: string;
            email: string;
            full_name: string;
            role: AdminRole;
            password_hash: string;
            is_active: number;
          }>();

        if (!user || user.is_active !== 1) {
          return errorResponse('Invalid email or password.', 401, cors);
        }

        const valid = await verifyPassword(password, user.password_hash);
        if (!valid) {
          return errorResponse('Invalid email or password.', 401, cors);
        }

        const session = await createAdminSession(env, user.id);
        await writeAuditLog(env, {
          actorUserId: user.id,
          actorEmail: user.email,
          action: 'auth.login',
          resourceType: 'admin_session',
        });

        return jsonResponse(
          {
            token: session.token,
            expiresAt: session.expiresAt,
            user: {
              id: user.id,
              email: user.email,
              fullName: user.full_name,
              role: user.role,
            },
          },
          200,
          cors
        );
      }

      if (method === 'POST' && path === '/api/auth/logout') {
        const token = extractBearerToken(request);
        if (token) {
          const tokenHash = await hashSessionToken(token);
          await env.DB.prepare(
            `UPDATE admin_sessions SET revoked_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
             WHERE token_hash = ?`
          )
            .bind(tokenHash)
            .run();
        }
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

        const enquiries = await env.DB.prepare(
          `SELECT id, reference_id, contact_person_name, company_name, business_email,
                  contact_number, company_website, industry, hiring_category,
                  additional_information, status, created_at, updated_at
           FROM employer_enquiries
           ORDER BY created_at DESC
           LIMIT 200`
        ).all<Record<string, unknown>>();

        const enquiryIds = enquiries.results.map((e) => String(e.id));
        const reqsByEnquiry = new Map<string, Record<string, unknown>[]>();

        for (let i = 0; i < enquiryIds.length; i += 50) {
          const chunk = enquiryIds.slice(i, i + 50);
          const placeholders = chunk.map(() => '?').join(', ');
          const reqs = await env.DB.prepare(
            `SELECT id, enquiry_id, job_title, vacancies, experience_required,
                    employment_type, job_location, hiring_timeline, job_description
             FROM employer_requirements
             WHERE enquiry_id IN (${placeholders})
             ORDER BY created_at ASC`
          )
            .bind(...chunk)
            .all<Record<string, unknown>>();

          for (const r of reqs.results) {
            const key = String(r.enquiry_id);
            const list = reqsByEnquiry.get(key) ?? [];
            list.push({
              id: String(r.id),
              jobTitle: String(r.job_title),
              vacancies: Number(r.vacancies),
              experienceRequired: String(r.experience_required),
              employmentType: String(r.employment_type),
              jobLocation: String(r.job_location),
              hiringTimeline: String(r.hiring_timeline),
              jobDescription: String(r.job_description),
            });
            reqsByEnquiry.set(key, list);
          }
        }

        return jsonResponse(
          {
            enquiries: enquiries.results.map((e) => ({
              id: String(e.id),
              referenceId: String(e.reference_id),
              contactPersonName: String(e.contact_person_name),
              companyName: String(e.company_name),
              businessEmail: String(e.business_email),
              contactNumber: String(e.contact_number),
              companyWebsite: e.company_website ? String(e.company_website) : null,
              industry: String(e.industry),
              hiringCategory: String(e.hiring_category),
              additionalInformation: e.additional_information
                ? String(e.additional_information)
                : null,
              status: String(e.status),
              createdAt: String(e.created_at),
              requirements: reqsByEnquiry.get(String(e.id)) ?? [],
            })),
          },
          200,
          cors
        );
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

        const res = await env.DB.prepare(
          `UPDATE employer_enquiries
           SET status = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
           WHERE id = ?`
        )
          .bind(status, employerStatusMatch[1])
          .run();

        if (!res.meta.changes) return errorResponse('Employer enquiry not found.', 404, cors);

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

      // --- Admin: Candidates & Private Resume Streaming ---
      if (method === 'GET' && path === '/api/admin/candidates') {
        const auth = await requireAdmin(request, env, cors);
        if (auth.response || !auth.admin) return auth.response!;

        const rows = await env.DB.prepare(
          `SELECT id, reference_id, job_vacancy_id, full_name, email, mobile_number,
                  current_location, preferred_job_location, current_industry, preferred_industry,
                  functional_area, current_designation, total_experience, current_ctc,
                  expected_ctc, notice_period, resume_original_name, resume_mime_type,
                  resume_size_bytes, status, created_at
           FROM candidate_submissions
           ORDER BY created_at DESC
           LIMIT 200`
        ).all<Record<string, unknown>>();

        const isViewer = auth.admin.role === 'viewer';
        return jsonResponse(
          {
            candidates: rows.results.map((c) => ({
              id: String(c.id),
              referenceId: String(c.reference_id),
              jobVacancyId: c.job_vacancy_id ? String(c.job_vacancy_id) : null,
              fullName: String(c.full_name),
              email: isViewer ? maskEmailForLog(String(c.email)) : String(c.email),
              mobileNumber: isViewer
                ? maskPhoneForViewer(String(c.mobile_number))
                : String(c.mobile_number),
              currentLocation: String(c.current_location),
              preferredJobLocation: String(c.preferred_job_location),
              currentIndustry: String(c.current_industry),
              preferredIndustry: String(c.preferred_industry),
              functionalArea: String(c.functional_area),
              currentDesignation: String(c.current_designation),
              totalExperience: String(c.total_experience),
              currentCtc: isViewer ? null : c.current_ctc ? String(c.current_ctc) : null,
              expectedCtc: isViewer ? null : c.expected_ctc ? String(c.expected_ctc) : null,
              noticePeriod: String(c.notice_period),
              resumeOriginalName: isViewer
                ? 'restricted'
                : String(c.resume_original_name),
              resumeMimeType: String(c.resume_mime_type),
              resumeSizeBytes: Number(c.resume_size_bytes),
              status: String(c.status),
              createdAt: String(c.created_at),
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

        const res = await env.DB.prepare(
          `UPDATE candidate_submissions
           SET status = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
           WHERE id = ?`
        )
          .bind(status, candidateStatusMatch[1])
          .run();

        if (!res.meta.changes) return errorResponse('Candidate record not found.', 404, cors);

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

        const candidate = await env.DB.prepare(
          `SELECT id, resume_object_key, resume_original_name, resume_mime_type
           FROM candidate_submissions WHERE id = ?`
        )
          .bind(candidateResumeMatch[1])
          .first<{
            id: string;
            resume_object_key: string;
            resume_original_name: string;
            resume_mime_type: string;
          }>();

        if (!candidate) return errorResponse('Candidate record not found.', 404, cors);

        const object = await env.RESUMES_BUCKET.get(candidate.resume_object_key);
        if (!object) return errorResponse('Resume file not found in private storage.', 404, cors);

        const safeName = sanitizeDownloadFilename(candidate.resume_original_name);

        await writeAuditLog(env, {
          actorUserId: auth.admin.id,
          actorEmail: auth.admin.email,
          action: 'candidate_resume.downloaded',
          resourceType: 'candidate_submission',
          resourceId: candidate.id,
        });

        return new Response(object.body as unknown as BodyInit, {
          status: 200,
          headers: {
            ...cors,
            'Content-Type': candidate.resume_mime_type || 'application/octet-stream',
            'Content-Disposition': `attachment; filename="${safeName}"`,
            'Cache-Control': 'private, no-store',
            'X-Content-Type-Options': 'nosniff',
          },
        });
      }

      // --- Admin: Contact Messages ---
      if (method === 'GET' && path === '/api/admin/contacts') {
        const auth = await requireAdmin(request, env, cors);
        if (auth.response || !auth.admin) return auth.response!;

        const rows = await env.DB.prepare(
          `SELECT id, reference_id, full_name, business_email, phone_number,
                  company_name, company_size, recruiter_count, enquiry_type,
                  subject, message, status, created_at
           FROM contact_messages
           ORDER BY created_at DESC
           LIMIT 200`
        ).all<Record<string, unknown>>();

        return jsonResponse(
          {
            messages: rows.results.map((m) => ({
              id: String(m.id),
              referenceId: String(m.reference_id),
              fullName: String(m.full_name),
              businessEmail: String(m.business_email),
              phoneNumber: String(m.phone_number),
              companyName: m.company_name ? String(m.company_name) : null,
              companySize: m.company_size ? String(m.company_size) : null,
              recruiterCount:
                m.recruiter_count !== null && m.recruiter_count !== undefined
                  ? Number(m.recruiter_count)
                  : null,
              enquiryType: String(m.enquiry_type),
              subject: String(m.subject),
              message: String(m.message),
              status: String(m.status),
              createdAt: String(m.created_at),
            })),
          },
          200,
          cors
        );
      }

      const contactStatusMatch = /^\/api\/admin\/contacts\/([a-zA-Z0-9_-]+)\/status$/.exec(path);
      if (method === 'PATCH' && contactStatusMatch) {
        const auth = await requireAdmin(request, env, cors, STAFF_WRITE_ROLES);
        if (auth.response || !auth.admin) return auth.response!;

        const parsedBody = await readJsonBody(request);
        const body = parsedBody.data;
        const status = cleanText(body?.status, 30);

        const existing = await env.DB.prepare(
          `SELECT id, enquiry_type FROM contact_messages WHERE id = ?`
        )
          .bind(contactStatusMatch[1])
          .first<{ id: string; enquiry_type: string }>();
        if (!existing) return errorResponse('Message not found.', 404, cors);

        const allowedSet =
          existing.enquiry_type === 'TA360' ? TA360_STATUSES : GENERAL_CONTACT_STATUSES;
        if (!allowedSet.has(status)) {
          return errorResponse('Invalid status value for this enquiry type.', 400, cors);
        }

        await env.DB.prepare(
          `UPDATE contact_messages
           SET status = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
           WHERE id = ?`
        )
          .bind(status, existing.id)
          .run();

        await writeAuditLog(env, {
          actorUserId: auth.admin.id,
          actorEmail: auth.admin.email,
          action: 'contact_message.status_updated',
          resourceType: 'contact_message',
          resourceId: existing.id,
          metadata: { status, enquiryType: existing.enquiry_type },
        });

        return jsonResponse({ ok: true, status }, 200, cors);
      }

      // --- Admin: Job Vacancies CRUD ---
      if (method === 'GET' && path === '/api/admin/jobs') {
        const auth = await requireAdmin(request, env, cors);
        if (auth.response || !auth.admin) return auth.response!;

        const rows = await env.DB.prepare(
          `SELECT id, title, company_name, disclose_company_name, industry, functional_area,
                  location, experience_level, experience_required, employment_type, summary,
                  status, date_posted, created_at, updated_at
           FROM job_vacancies
           ORDER BY updated_at DESC
           LIMIT 300`
        ).all<Record<string, unknown>>();

        return jsonResponse({ vacancies: rows.results.map(mapAdminJobRow) }, 200, cors);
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
        await env.DB.prepare(
          `INSERT INTO job_vacancies (
             id, title, company_name, disclose_company_name, industry, functional_area,
             location, experience_level, experience_required, employment_type,
             summary, status, date_posted, created_by
           ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
          .bind(
            id,
            data.title,
            data.companyName,
            data.discloseCompanyName ? 1 : 0,
            data.industry,
            data.functionalArea,
            data.location,
            data.experienceLevel,
            data.experienceRequired,
            data.employmentType,
            data.summary,
            data.status,
            data.datePosted,
            auth.admin.id
          )
          .run();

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

        const existing = await env.DB.prepare(
          `SELECT id, title, company_name, disclose_company_name, industry, functional_area,
                  location, experience_level, experience_required, employment_type,
                  summary, status, date_posted
           FROM job_vacancies WHERE id = ?`
        )
          .bind(adminJobMatch[1])
          .first<Record<string, unknown>>();
        if (!existing) return errorResponse('Job vacancy not found.', 404, cors);

        const merged = {
          title: body.title ?? existing.title,
          companyName: body.companyName !== undefined ? body.companyName : existing.company_name,
          discloseCompanyName:
            body.discloseCompanyName !== undefined
              ? body.discloseCompanyName
              : Number(existing.disclose_company_name) === 1,
          industry: body.industry ?? existing.industry,
          functionalArea: body.functionalArea ?? existing.functional_area,
          location: body.location ?? existing.location,
          experienceLevel: body.experienceLevel ?? existing.experience_level,
          experienceRequired: body.experienceRequired ?? existing.experience_required,
          employmentType: body.employmentType ?? existing.employment_type,
          summary: body.summary ?? existing.summary,
          status: body.status ?? existing.status,
          datePosted: body.datePosted !== undefined ? body.datePosted : existing.date_posted,
        };

        const { data, errors } = validateJobVacancyPayload(merged);
        if (!data || errors) {
          return errorResponse('Invalid job vacancy fields.', 400, cors, { fields: errors });
        }

        await env.DB.prepare(
          `UPDATE job_vacancies SET
             title = ?, company_name = ?, disclose_company_name = ?, industry = ?,
             functional_area = ?, location = ?, experience_level = ?, experience_required = ?,
             employment_type = ?, summary = ?, status = ?, date_posted = ?,
             updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
           WHERE id = ?`
        )
          .bind(
            data.title,
            data.companyName,
            data.discloseCompanyName ? 1 : 0,
            data.industry,
            data.functionalArea,
            data.location,
            data.experienceLevel,
            data.experienceRequired,
            data.employmentType,
            data.summary,
            data.status,
            data.datePosted,
            adminJobMatch[1]
          )
          .run();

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

        const res = await env.DB.prepare(`DELETE FROM job_vacancies WHERE id = ?`)
          .bind(adminJobMatch[1])
          .run();
        if (!res.meta.changes) return errorResponse('Job vacancy not found.', 404, cors);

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

        const rows = await env.DB.prepare(
          `SELECT id, email, full_name, role, is_active, created_at
           FROM admin_users ORDER BY created_at ASC`
        ).all<Record<string, unknown>>();

        return jsonResponse(
          {
            users: rows.results.map((u) => ({
              id: String(u.id),
              email: String(u.email),
              fullName: String(u.full_name),
              role: String(u.role),
              isActive: Number(u.is_active) === 1,
              createdAt: String(u.created_at),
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

        const existing = await env.DB.prepare(`SELECT id FROM admin_users WHERE email = ?`)
          .bind(email)
          .first<{ id: string }>();
        if (existing) return errorResponse('A staff user with this email already exists.', 409, cors);

        const id = crypto.randomUUID();
        const passwordHash = await hashPassword(password);
        await env.DB.prepare(
          `INSERT INTO admin_users (id, email, full_name, role, password_hash, is_active)
           VALUES (?, ?, ?, ?, ?, 1)`
        )
          .bind(id, email, fullName, role, passwordHash)
          .run();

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

        const existing = await env.DB.prepare(
          `SELECT id, role, is_active FROM admin_users WHERE id = ?`
        )
          .bind(targetId)
          .first<{ id: string; role: AdminRole; is_active: number }>();
        if (!existing) return errorResponse('Staff user not found.', 404, cors);

        const nextRole = body.role !== undefined ? validateAdminRole(body.role) : existing.role;
        if (!nextRole) return errorResponse('Invalid role.', 400, cors);
        const nextActive =
          body.isActive !== undefined ? (body.isActive ? 1 : 0) : existing.is_active;

        if (targetId === auth.admin.id && nextActive === 0) {
          return errorResponse('You cannot deactivate your own account.', 400, cors);
        }

        await env.DB.prepare(
          `UPDATE admin_users
           SET role = ?, is_active = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
           WHERE id = ?`
        )
          .bind(nextRole, nextActive, targetId)
          .run();

        if (nextActive === 0) {
          await env.DB.prepare(
            `UPDATE admin_sessions SET revoked_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
             WHERE user_id = ? AND revoked_at IS NULL`
          )
            .bind(targetId)
            .run();
        }

        await writeAuditLog(env, {
          actorUserId: auth.admin.id,
          actorEmail: auth.admin.email,
          action: 'admin_user.updated',
          resourceType: 'admin_user',
          resourceId: targetId,
          metadata: { role: nextRole, isActive: nextActive === 1 },
        });

        return jsonResponse({ ok: true }, 200, cors);
      }

      // --- Admin: Audit Logs (super_admin only) ---
      if (method === 'GET' && path === '/api/admin/audit-logs') {
        const auth = await requireAdmin(request, env, cors, ['super_admin']);
        if (auth.response || !auth.admin) return auth.response!;

        const rows = await env.DB.prepare(
          `SELECT id, actor_email, action, resource_type, resource_id, metadata_json, created_at
           FROM audit_logs ORDER BY created_at DESC LIMIT 150`
        ).all<Record<string, unknown>>();

        return jsonResponse(
          {
            logs: rows.results.map((l) => ({
              id: String(l.id),
              actorEmail: l.actor_email ? String(l.actor_email) : null,
              action: String(l.action),
              resourceType: String(l.resource_type),
              resourceId: l.resource_id ? String(l.resource_id) : null,
              metadata: safeParseJsonObject(l.metadata_json),
              createdAt: String(l.created_at),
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

        const rows = await env.DB.prepare(
          `SELECT id, event_type, audience, template_key, reference_id, secondary_reference_id,
                  recipient_masked, subject_redacted, provider_name, provider_message_id,
                  status, attempt_count, last_error_code, last_error_summary,
                  next_retry_at, sent_at, created_at
           FROM email_notifications
           ORDER BY created_at DESC
           LIMIT 200`
        ).all<Record<string, unknown>>();

        const emailConfig = loadServerEmailConfig(env);
        return jsonResponse(
          {
            emailEnabled: emailConfig.enabled,
            providerName: emailConfig.provider,
            notifications: rows.results.map((n) => ({
              id: String(n.id),
              eventType: String(n.event_type),
              audience: String(n.audience),
              templateKey: String(n.template_key),
              referenceId: String(n.reference_id),
              secondaryReferenceId: n.secondary_reference_id
                ? String(n.secondary_reference_id)
                : null,
              recipientMasked: String(n.recipient_masked),
              subjectRedacted: String(n.subject_redacted),
              providerName: String(n.provider_name),
              providerMessageId: n.provider_message_id ? String(n.provider_message_id) : null,
              status: String(n.status),
              attemptCount: Number(n.attempt_count),
              lastErrorCode: n.last_error_code ? String(n.last_error_code) : null,
              lastErrorSummary: n.last_error_summary ? String(n.last_error_summary) : null,
              nextRetryAt: n.next_retry_at ? String(n.next_retry_at) : null,
              sentAt: n.sent_at ? String(n.sent_at) : null,
              createdAt: String(n.created_at),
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
    const cleanupAndRetry = async () => {
      await retryDueFailedNotifications(env, 25).catch(() => {});
      await env.DB.prepare(
        `DELETE FROM admin_sessions
         WHERE expires_at <= strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
            OR revoked_at IS NOT NULL`
      )
        .run()
        .catch(() => {});
      const cutoffMs = Date.now() - 2 * 60 * 60_000;
      await env.DB.prepare(`DELETE FROM rate_limits WHERE window_start_ms < ?`)
        .bind(cutoffMs)
        .run()
        .catch(() => {});
    };

    ctx.waitUntil(cleanupAndRetry());
  },
};
