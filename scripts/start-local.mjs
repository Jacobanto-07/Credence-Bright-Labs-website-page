import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { generateLocalDevVars } from './local-env.mjs';

const rootDir = process.cwd();

function prefixStream(stream, label, target) {
  let buffer = '';
  stream.on('data', (chunk) => {
    buffer += chunk.toString('utf8');
    const lines = buffer.split(/\r?\n/);
    buffer = lines.pop() ?? '';
    for (const line of lines) {
      if (line.trim().length > 0) {
        target.write(`[${label}] ${line}\n`);
      }
    }
  });
  stream.on('end', () => {
    if (buffer.trim().length > 0) {
      target.write(`[${label}] ${buffer}\n`);
    }
  });
}

function main() {
  console.log('');
  console.log('==============================================================');
  console.log('  Credence Bright Labs — Local Website & Backend Launcher');
  console.log('==============================================================');
  console.log('');

  let summary;
  try {
    summary = generateLocalDevVars({ rootDir });
  } catch (err) {
    console.error('[SETUP ERROR]');
    console.error(err instanceof Error ? err.message : String(err));
    console.error('');
    process.exit(1);
  }

  console.log(`[OK] Validated all ${summary.idCount} Google IDs (${summary.idsFile})`);
  console.log(`[OK] Verified Service Account JSON (${summary.saFile}) — private key stays hidden`);
  console.log(`[OK] Prepared server-side local config (${summary.devVarsPath})`);
  console.log('');

  const wranglerBin = path.join(rootDir, 'node_modules', 'wrangler', 'bin', 'wrangler.js');
  const viteBin = path.join(rootDir, 'node_modules', 'vite', 'bin', 'vite.js');

  if (!fs.existsSync(wranglerBin) || !fs.existsSync(viteBin)) {
    console.error('[DEPENDENCY ERROR]');
    console.error('Project dependencies are missing in node_modules/.');
    console.error('Please run "npm install" first (or use start-local.bat which runs it automatically).');
    process.exit(1);
  }

  console.log('Starting Cloudflare Worker API (port 8787) and Website (port 3000)...');
  console.log('  -> Open in your browser: http://localhost:3000');
  console.log('  -> Press Ctrl+C (or close this window) to stop both.');
  console.log('');

  const workerProc = spawn(
    process.execPath,
    [wranglerBin, 'dev', '--config', 'worker/wrangler.toml', '--env-file', '.dev.vars', '--port', '8787'],
    {
      cwd: rootDir,
      env: process.env,
      stdio: ['ignore', 'pipe', 'pipe'],
    }
  );

  const webProc = spawn(
    process.execPath,
    [viteBin, '--port=3000', '--host=0.0.0.0'],
    {
      cwd: rootDir,
      env: {
        ...process.env,
        VITE_API_BASE_URL: '/',
      },
      stdio: ['ignore', 'pipe', 'pipe'],
    }
  );

  prefixStream(workerProc.stdout, 'worker-api', process.stdout);
  prefixStream(workerProc.stderr, 'worker-api', process.stderr);
  prefixStream(webProc.stdout, 'website', process.stdout);
  prefixStream(webProc.stderr, 'website', process.stderr);

  let shuttingDown = false;
  function shutdown(code = 0) {
    if (shuttingDown) return;
    shuttingDown = true;
    try {
      workerProc.kill('SIGTERM');
    } catch {
      // Ignore already exited
    }
    try {
      webProc.kill('SIGTERM');
    } catch {
      // Ignore already exited
    }
    setTimeout(() => process.exit(code), 200);
  }

  process.on('SIGINT', () => shutdown(0));
  process.on('SIGTERM', () => shutdown(0));

  workerProc.on('exit', (code) => {
    if (!shuttingDown) {
      console.error(`\n[ERROR] Cloudflare Worker stopped unexpectedly (exit code ${code ?? 1}).`);
      shutdown(code ?? 1);
    }
  });

  webProc.on('exit', (code) => {
    if (!shuttingDown) {
      console.error(`\n[ERROR] Website dev server stopped unexpectedly (exit code ${code ?? 1}).`);
      shutdown(code ?? 1);
    }
  });
}

main();
