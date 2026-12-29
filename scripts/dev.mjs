import { spawn } from 'node:child_process';
import net from 'node:net';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptsDir = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(scriptsDir, '..');
const viteBin = join(rootDir, 'node_modules', 'vite', 'bin', 'vite.js');

function isPortAvailable(port, host) {
  return new Promise((resolvePromise) => {
    const tester = net.createServer();
    tester.once('error', () => resolvePromise(false));
    tester.once('listening', () => {
      tester.close(() => resolvePromise(true));
    });
    tester.listen(port, host);
  });
}

async function resolveDevApiPort() {
  const host = process.env.API_HOST || '0.0.0.0';
  const basePort = Number(process.env.PORT || process.env.API_PORT || 3001);
  if (process.env.API_PORT || process.env.PORT) {
    return basePort;
  }

  for (let candidate = basePort; candidate < basePort + 20; candidate += 1) {
    if (await isPortAvailable(candidate, host)) {
      if (candidate !== basePort) {
        console.warn(
          `[dev] Port ${basePort} is already in use; starting local backend on port ${candidate} instead.`,
        );
      }
      return candidate;
    }
  }
  return basePort;
}

const apiPort = String(await resolveDevApiPort());
const childEnv = {
  ...process.env,
  API_PORT: apiPort,
};

const backend = spawn(process.execPath, [join(rootDir, 'backend', 'dev-server.mjs')], {
  cwd: rootDir,
  stdio: 'inherit',
  env: childEnv,
});

const frontend = spawn(
  process.execPath,
  [viteBin, '--config', join(rootDir, 'frontend', 'vite.config.ts')],
  {
    cwd: rootDir,
    stdio: 'inherit',
    env: childEnv,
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
