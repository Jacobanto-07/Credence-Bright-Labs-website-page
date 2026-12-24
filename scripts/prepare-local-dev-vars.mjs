import { generateLocalDevVars } from './local-env.mjs';

try {
  const [, , configPath, serviceAccountPath] = process.argv;
  const summary = generateLocalDevVars({ configPath, serviceAccountPath });
  console.log(`[OK] Verified all ${summary.idCount} Google IDs from ${summary.idsFile}`);
  console.log(`[OK] Verified Service Account JSON at ${summary.saFile} (credentials kept hidden)`);
  console.log(`[OK] Generated gitignored ${summary.devVarsPath}`);
} catch (err) {
  console.error('');
  console.error('[ERROR]', err instanceof Error ? err.message : String(err));
  process.exit(1);
}
