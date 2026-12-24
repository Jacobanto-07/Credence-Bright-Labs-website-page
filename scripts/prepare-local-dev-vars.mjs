import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const REQUIRED_GOOGLE_KEYS = [
  'GDRIVE_ROOT_FOLDER_ID',
  'GDRIVE_RESUMES_FOLDER_ID',
  'GDRIVE_SYSTEM_LOGS_FOLDER_ID',
  'GSHEET_HIRING_ENQUIRIES_ID',
  'GSHEET_CONTACT_ENQUIRIES_ID',
  'GSHEET_CANDIDATE_APPLICATIONS_ID',
  'GSHEET_EMAIL_LOGS_ID',
  'GSHEET_SYSTEM_LOGS_ID',
];

function parseConfigText(raw) {
  const result = {};
  for (const rawLine of raw.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIdx = line.indexOf('=');
    const colonIdx = line.indexOf(':');
    const sepIdx =
      eqIdx > 0 && (colonIdx < 0 || eqIdx < colonIdx) ? eqIdx : colonIdx;
    if (sepIdx <= 0) continue;

    const key = line.slice(0, sepIdx).trim();
    let val = line.slice(sepIdx + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1).trim();
    }
    if (key) {
      result[key] = val;
    }
  }
  return result;
}

function escapeEnvValue(value) {
  return value.replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/"/g, '\\"');
}

function main() {
  const [, , configArg, keyJsonArg] = process.argv;
  if (!configArg) {
    console.error(
      'Usage: node scripts/prepare-local-dev-vars.mjs <path-to-google-config.txt> [path-to-service-account.json]'
    );
    process.exit(1);
  }

  const configPath = path.resolve(configArg);
  if (!fs.existsSync(configPath) || !fs.statSync(configPath).isFile()) {
    console.error('Could not find google-config file at:', configPath);
    process.exit(1);
  }

  const parsedIds = parseConfigText(fs.readFileSync(configPath, 'utf8'));
  const missingKeys = REQUIRED_GOOGLE_KEYS.filter(
    (k) => !parsedIds[k] || parsedIds[k].trim().length === 0
  );

  if (missingKeys.length > 0) {
    console.error('Missing or empty required variable name(s) in google-config file:');
    for (const k of missingKeys) {
      console.error(`  - ${k}`);
    }
    process.exit(1);
  }

  let saEmail = '';
  let saPrivateKey = '';
  if (keyJsonArg) {
    const keyPath = path.resolve(keyJsonArg);
    if (!fs.existsSync(keyPath) || !fs.statSync(keyPath).isFile()) {
      console.error('Could not find Service Account JSON file at:', keyPath);
      process.exit(1);
    }
    const keyData = JSON.parse(fs.readFileSync(keyPath, 'utf8'));
    if (
      keyData.type !== 'service_account' ||
      typeof keyData.client_email !== 'string' ||
      typeof keyData.private_key !== 'string'
    ) {
      console.error('The JSON file does not appear to be a valid Google Service Account key.');
      process.exit(1);
    }
    saEmail = keyData.client_email.trim();
    saPrivateKey = keyData.private_key.trim();
  }

  const sessionSecret = crypto.randomBytes(32).toString('hex');
  const bootstrapSecret = crypto.randomBytes(24).toString('hex');

  const lines = [
    '# Local-only Wrangler variables & secrets (gitignored — never commit)',
    'ENVIRONMENT="development"',
    'STORAGE_BACKEND="google_drive_sheets"',
    'ALLOWED_ORIGINS="http://localhost:3000,http://127.0.0.1:3000"',
    'TURNSTILE_ENABLED="false"',
    `SESSION_SIGNING_SECRET="${sessionSecret}"`,
    `ADMIN_BOOTSTRAP_SECRET="${bootstrapSecret}"`,
    'EMAIL_ENABLED="false"',
    'EMAIL_PROVIDER="disabled"',
    '',
    '# Dedicated Google Drive & Google Sheets IDs loaded from google-config.txt',
    ...REQUIRED_GOOGLE_KEYS.map((k) => `${k}="${escapeEnvValue(parsedIds[k])}"`),
    '',
    '# Dedicated Google Service Account credentials',
    `GOOGLE_SERVICE_ACCOUNT_EMAIL="${escapeEnvValue(saEmail)}"`,
    `GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY="${escapeEnvValue(saPrivateKey)}"`,
    '',
  ];

  const outPath = path.resolve(process.cwd(), '.dev.vars');
  fs.writeFileSync(outPath, lines.join('\n'), { encoding: 'utf8', mode: 0o600 });
  fs.chmodSync(outPath, 0o600);

  console.log('Successfully generated gitignored .dev.vars with 0600 permissions.');
  console.log(`Loaded all ${REQUIRED_GOOGLE_KEYS.length} Google resource IDs.`);
  console.log(
    saEmail
      ? 'Loaded Service Account email and private key from JSON without printing secrets.'
      : 'Service Account JSON path was omitted; add GOOGLE_SERVICE_ACCOUNT_EMAIL and GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY to .dev.vars before running wrangler dev.'
  );
}

main();
