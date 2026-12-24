import type { WorkerEnv } from '../../types';
import { getGoogleAccessToken } from './auth';

const DRIVE_UPLOAD_BASE = 'https://www.googleapis.com/upload/drive/v3/files';
const DRIVE_FILES_BASE = 'https://www.googleapis.com/drive/v3/files';
const DRIVE_ID_RE = /^[a-zA-Z0-9_-]{5,128}$/;

function buildMultipartBody(
  metadata: Record<string, unknown>,
  mimeType: string,
  fileBytes: Uint8Array,
  boundary: string
): Uint8Array {
  const encoder = new TextEncoder();
  const preamble = encoder.encode(
    `--${boundary}\r\n` +
      `Content-Type: application/json; charset=UTF-8\r\n\r\n` +
      `${JSON.stringify(metadata)}\r\n` +
      `--${boundary}\r\n` +
      `Content-Type: ${mimeType}\r\n\r\n`
  );
  const epilogue = encoder.encode(`\r\n--${boundary}--`);

  const combined = new Uint8Array(preamble.byteLength + fileBytes.byteLength + epilogue.byteLength);
  combined.set(preamble, 0);
  combined.set(fileBytes, preamble.byteLength);
  combined.set(epilogue, preamble.byteLength + fileBytes.byteLength);
  return combined;
}

/**
 * Uploads a validated resume binary directly into the private `Candidate_Resumes`
 * Google Drive folder without creating any public or link-sharing permissions.
 */
export async function uploadPrivateResumeToDrive(
  env: WorkerEnv,
  params: {
    folderId: string;
    storedFileName: string;
    originalFileName: string;
    mimeType: string;
    bytes: Uint8Array;
    referenceId: string;
  }
): Promise<{ fileId: string }> {
  const token = await getGoogleAccessToken(env);
  const boundary = `cbl_resume_${crypto.randomUUID().replace(/-/g, '')}`;
  const metadata = {
    name: params.storedFileName,
    parents: [params.folderId],
    mimeType: params.mimeType,
    description: `Private candidate resume (${params.referenceId}) — Credence Bright Labs`,
    appProperties: {
      referenceId: params.referenceId,
      originalName: params.originalFileName.slice(0, 110),
    },
  };

  const body = buildMultipartBody(metadata, params.mimeType, params.bytes, boundary);
  const url = `${DRIVE_UPLOAD_BASE}?uploadType=multipart&fields=id,name,mimeType,size&supportsAllDrives=true`;

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': `multipart/related; boundary=${boundary}`,
    },
    body,
    signal: AbortSignal.timeout(20_000),
  });

  if (!response.ok) {
    throw new Error(`Google Drive resume upload failed (${response.status}).`);
  }

  const json = (await response.json()) as { id?: string };
  if (!json.id) {
    throw new Error('Google Drive upload response did not return a file ID.');
  }

  return { fileId: json.id };
}

/**
 * Streams a private candidate resume file from Google Drive strictly for
 * authenticated staff endpoints (`super_admin` / `recruiter`).
 */
export async function downloadPrivateFileFromDrive(
  env: WorkerEnv,
  fileId: string
): Promise<Response | null> {
  if (!DRIVE_ID_RE.test(fileId)) {
    return null;
  }

  const token = await getGoogleAccessToken(env);
  const url = `${DRIVE_FILES_BASE}/${encodeURIComponent(fileId)}?alt=media&supportsAllDrives=true`;

  const response = await fetch(url, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
    },
    signal: AbortSignal.timeout(20_000),
  });

  if (response.status === 404) {
    return null;
  }
  if (!response.ok) {
    throw new Error(`Google Drive resume download failed (${response.status}).`);
  }

  return response;
}

/**
 * Deletes an uploaded resume file (used for rollback if Sheet metadata write fails).
 */
export async function deleteDriveFile(env: WorkerEnv, fileId: string): Promise<void> {
  if (!DRIVE_ID_RE.test(fileId)) return;

  const token = await getGoogleAccessToken(env);
  const url = `${DRIVE_FILES_BASE}/${encodeURIComponent(fileId)}?supportsAllDrives=true`;

  await fetch(url, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`,
    },
    signal: AbortSignal.timeout(10_000),
  });
}
