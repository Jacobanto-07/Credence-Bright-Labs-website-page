import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

export const REQUIRED_GOOGLE_KEYS = [
  'GDRIVE_ROOT_FOLDER_ID',
  'GDRIVE_RESUMES_FOLDER_ID',
  'GDRIVE_SYSTEM_LOGS_FOLDER_ID',
  'GSHEET_HIRING_ENQUIRIES_ID',
  'GSHEET_CONTACT_ENQUIRIES_ID',
  'GSHEET_CANDIDATE_APPLICATIONS_ID',
  'GSHEET_EMAIL_LOGS_ID',
  'GSHEET_SYSTEM_LOGS_ID',
];

const PLACEHOLDER_RE = /^(REPLACE_WITH_|YOUR_|<|PASTE_)/i;
const ID_FORMAT_RE = /^[a-zA-Z0-9_-]{3,160}$/;

function stripBom(text) {
  return text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
}

function unquote(value) {
  const trimmed = value.trim().replace(/[;,]+$/, '').trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

export function parseGoogleConfigText(raw) {
  const result = {};
  for (const rawLine of stripBom(raw).split(/\r?\n/)) {
    let line = rawLine.trim();
    if (!line || line.startsWith('#') || line.startsWith('//')) continue;

    if (/^(export|set)\s+/i.test(line)) {
      line = line.replace(/^(export|set)\s+/i, '').trim();
    }

    const eqIdx = line.indexOf('=');
    const colonIdx = line.indexOf(':');
    const sepIdx =
      eqIdx > 0 && (colonIdx < 0 || eqIdx < colonIdx) ? eqIdx : colonIdx;
    if (sepIdx <= 0) continue;

    const key = line.slice(0, sepIdx).trim();
    let val = line.slice(sepIdx + 1).trim();

    // Strip inline trailing comments only outside quotes
    if (!val.startsWith('"') && !val.startsWith("'")) {
      const hashIdx = val.indexOf(' #');
      if (hashIdx >= 0) val = val.slice(0, hashIdx).trim();
    }

    val = unquote(val);
    if (key) {
      result[key] = val;
    }
  }
  return result;
}

export function parseEnvFile(raw) {
  const map = {};
  for (const rawLine of stripBom(raw).split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIdx = line.indexOf('=');
    if (eqIdx <= 0) continue;
    const key = line.slice(0, eqIdx).trim();
    const val = unquote(line.slice(eqIdx + 1));
    if (key) map[key] = val;
  }
  return map;
}

export function escapeEnvValue(value) {
  return value.replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/"/g, '\\"');
}

export function findGoogleIdsSource(rootDir, explicitPath) {
  if (explicitPath) {
    const resolved = path.resolve(explicitPath);
    if (!fs.existsSync(resolved) || !fs.statSync(resolved).isFile()) {
      throw new Error(`Could not find Google config file at: ${explicitPath}`);
    }
    return resolved;
  }

  const candidates = [
    path.join(rootDir, 'local-secrets', 'google-ids.json'),
    path.join(rootDir, 'local-secrets', 'google-config.txt'),
    path.join(rootDir, 'google-ids.json'),
    path.join(rootDir, 'google-config.txt'),
  ];

  for (const candidate of candidates) {
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
      return candidate;
    }
  }

  throw new Error(
    [
      'Missing Google Drive & Sheets IDs configuration file.',
      'Please place your existing "google-config.txt" inside the "local-secrets" folder:',
      `  ${path.join(rootDir, 'local-secrets', 'google-config.txt')}`,
      '(Or copy local-secrets/google-ids.example.json to local-secrets/google-ids.json and fill in the 8 IDs.)',
    ].join('\n')
  );
}

export function findServiceAccountSource(rootDir, explicitPath) {
  if (explicitPath) {
    const resolved = path.resolve(explicitPath);
    if (!fs.existsSync(resolved) || !fs.statSync(resolved).isFile()) {
      throw new Error(`Could not find Service Account JSON file at: ${explicitPath}`);
    }
    return resolved;
  }

  const preferred = path.join(rootDir, 'local-secrets', 'service-account.json');
  if (fs.existsSync(preferred) && fs.statSync(preferred).isFile()) {
    return preferred;
  }

  const secretsDir = path.join(rootDir, 'local-secrets');
  if (fs.existsSync(secretsDir) && fs.statSync(secretsDir).isDirectory()) {
    const ignoredNames = new Set([
      'google-ids.json',
      'google-ids.example.json',
    ]);
    const jsonFiles = fs
      .readdirSync(secretsDir)
      .filter((name) => name.toLowerCase().endsWith('.json') && !ignoredNames.has(name));

    const validSaFiles = [];
    for (const fileName of jsonFiles) {
      const fullPath = path.join(secretsDir, fileName);
      try {
        const parsed = JSON.parse(stripBom(fs.readFileSync(fullPath, 'utf8')));
        if (parsed && parsed.type === 'service_account') {
          validSaFiles.push(fullPath);
        }
      } catch {
        // Ignore non-JSON or malformed files while scanning
      }
    }

    if (validSaFiles.length === 1) {
      return validSaFiles[0];
    }

    if (validSaFiles.length > 1) {
      throw new Error(
        [
          'Multiple Google Service Account JSON files were found in local-secrets/.',
          'Please keep only the Credence Bright Labs website Service Account file there, or rename it to:',
          `  ${preferred}`,
        ].join('\n')
      );
    }
  }

  throw new Error(
    [
      'Missing Google Service Account JSON key file.',
      'Please copy your downloaded Service Account JSON key into the "local-secrets" folder and name it:',
      `  ${preferred}`,
      '(Do not open or edit the private key inside the JSON file.)',
    ].join('\n')
  );
}

export function loadAndValidateGoogleIds(filePath) {
  const raw = fs.readFileSync(filePath, 'utf8');
  let parsed;

  if (filePath.toLowerCase().endsWith('.json')) {
    try {
      parsed = JSON.parse(stripBom(raw));
    } catch {
      throw new Error(
        `Could not read ${path.basename(filePath)} because it is not valid JSON.`
      );
    }
  } else {
    parsed = parseGoogleConfigText(raw);
  }

  const missing = [];
  const invalid = [];

  for (const key of REQUIRED_GOOGLE_KEYS) {
    const val = typeof parsed?.[key] === 'string' ? parsed[key].trim() : '';
    if (!val) {
      missing.push(key);
    } else if (/^https?:\/\//i.test(val)) {
      invalid.push(`${key} (paste only the Google ID, not the full https:// URL)`);
    } else if (PLACEHOLDER_RE.test(val) || !ID_FORMAT_RE.test(val)) {
      invalid.push(`${key} (contains placeholder text or unsupported characters)`);
    }
  }

  if (missing.length > 0 || invalid.length > 0) {
    const lines = [`Invalid or incomplete Google IDs in ${path.relative(process.cwd(), filePath)}:`];
    if (missing.length > 0) {
      lines.push('  Missing or empty:');
      for (const k of missing) lines.push(`    - ${k}`);
    }
    if (invalid.length > 0) {
      lines.push('  Needs correction:');
      for (const item of invalid) lines.push(`    - ${item}`);
    }
    throw new Error(lines.join('\n'));
  }

  const ids = {};
  for (const key of REQUIRED_GOOGLE_KEYS) {
    ids[key] = String(parsed[key]).trim();
  }
  return ids;
}

export function loadAndValidateServiceAccount(filePath) {
  let data;
  try {
    data = JSON.parse(stripBom(fs.readFileSync(filePath, 'utf8')));
  } catch {
    throw new Error(
      `Could not parse ${path.relative(process.cwd(), filePath)} as valid JSON.`
    );
  }

  if (
    !data ||
    data.type !== 'service_account' ||
    typeof data.client_email !== 'string' ||
    !data.client_email.includes('@') ||
    typeof data.private_key !== 'string' ||
    !data.private_key.includes('BEGIN PRIVATE KEY')
  ) {
    throw new Error(
      [
        `The file ${path.relative(process.cwd(), filePath)} is not a valid Google Service Account JSON key.`,
        'Please re-download the JSON key from Google Cloud Console -> IAM & Admin -> Service Accounts -> Keys.',
      ].join('\n')
    );
  }

  return {
    clientEmail: data.client_email.trim(),
    privateKey: data.private_key.trim(),
  };
}

export function generateLocalDevVars(options = {}) {
  const rootDir = options.rootDir ?? process.cwd();
  const idsFile = findGoogleIdsSource(rootDir, options.configPath);
  const saFile = findServiceAccountSource(rootDir, options.serviceAccountPath);

  const ids = loadAndValidateGoogleIds(idsFile);
  const sa = loadAndValidateServiceAccount(saFile);

  const devVarsPath = path.join(rootDir, '.dev.vars');
  let existingEnv = {};
  if (fs.existsSync(devVarsPath) && fs.statSync(devVarsPath).isFile()) {
    existingEnv = parseEnvFile(fs.readFileSync(devVarsPath, 'utf8'));
  }

  const sessionSecret =
    typeof existingEnv.SESSION_SIGNING_SECRET === 'string' &&
    existingEnv.SESSION_SIGNING_SECRET.length >= 32 &&
    !existingEnv.SESSION_SIGNING_SECRET.includes('change-me')
      ? existingEnv.SESSION_SIGNING_SECRET
      : crypto.randomBytes(32).toString('hex');

  const bootstrapSecret =
    typeof existingEnv.ADMIN_BOOTSTRAP_SECRET === 'string' &&
    existingEnv.ADMIN_BOOTSTRAP_SECRET.length >= 24 &&
    !existingEnv.ADMIN_BOOTSTRAP_SECRET.includes('change-me')
      ? existingEnv.ADMIN_BOOTSTRAP_SECRET
      : crypto.randomBytes(24).toString('hex');

  const lines = [
    '# Auto-generated local Wrangler configuration (gitignored — never commit)',
    'ENVIRONMENT="development"',
    'STORAGE_BACKEND="google_drive_sheets"',
    'ALLOWED_ORIGINS="http://localhost:3000,http://127.0.0.1:3000"',
    'TURNSTILE_ENABLED="false"',
    `SESSION_SIGNING_SECRET="${escapeEnvValue(sessionSecret)}"`,
    `ADMIN_BOOTSTRAP_SECRET="${escapeEnvValue(bootstrapSecret)}"`,
    'EMAIL_ENABLED="false"',
    'EMAIL_PROVIDER="disabled"',
    '',
    '# Dedicated Google Drive & Google Sheets IDs',
    ...REQUIRED_GOOGLE_KEYS.map((key) => `${key}="${escapeEnvValue(ids[key])}"`),
    '',
    '# Dedicated Google Service Account credentials (kept server-side only)',
    `GOOGLE_SERVICE_ACCOUNT_EMAIL="${escapeEnvValue(sa.clientEmail)}"`,
    `GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY="${escapeEnvValue(sa.privateKey)}"`,
    '',
  ];

  fs.writeFileSync(devVarsPath, lines.join('\n'), { encoding: 'utf8', mode: 0o600 });
  try {
    fs.chmodSync(devVarsPath, 0o600);
  } catch {
    // Windows NTFS ignores POSIX chmod; file remains local and gitignored.
  }

  return {
    idsFile: path.relative(rootDir, idsFile),
    saFile: path.relative(rootDir, saFile),
    devVarsPath: path.relative(rootDir, devVarsPath),
    idCount: REQUIRED_GOOGLE_KEYS.length,
  };
}
