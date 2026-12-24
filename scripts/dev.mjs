import { spawn } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptsDir = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(scriptsDir, '..');
const viteBin = join(rootDir, 'node_modules', 'vite', 'bin', 'vite.js');

const backend = spawn(process.execPath, [join(rootDir, 'backend', 'dev-server.mjs')], {
  cwd: rootDir,
  stdio: 'inherit',
  env: process.env,
});

const frontend = spawn(
  process.execPath,
  [viteBin, '--config', join(rootDir, 'frontend', 'vite.config.ts')],
  {
    cwd: rootDir,
    stdio: 'inherit',
    env: process.env,
  },
);

let shuttingDown = false;

function stopAll(exitCode = 0) {
  if (shuttingDown) return;
  shuttingDown = true;
  if (!backend.killed) backend.kill();
  if (!frontend.killed) frontend.kill();
  process.exit(exitCode);
}

backend.on('exit', (code) => {
  if (!shuttingDown) {
    console.error(`[dev] Backend exited with code ${code ?? 1}`);
    stopAll(code ?? 1);
  }
});

frontend.on('exit', (code) => {
  if (!shuttingDown) {
    console.error(`[dev] Frontend exited with code ${code ?? 1}`);
    stopAll(code ?? 1);
  }
});

process.on('SIGINT', () => stopAll(0));
process.on('SIGTERM', () => stopAll(0));
