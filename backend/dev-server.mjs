import { existsSync, readFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { mkdir } from 'node:fs/promises';
import http from 'node:http';
import { dirname, extname, join, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'esbuild';

const backendDir = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(backendDir, '..');

function loadEnvFile(envPath) {
  if (!existsSync(envPath)) return false;

  const lines = readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIndex = line.indexOf('=');
    if (eqIndex <= 0) continue;

    const key = line.slice(0, eqIndex).trim();
    // Load server-side env vars only (never inject VITE_* into backend logic)
    if (key.startsWith('VITE_')) continue;

    let value = line.slice(eqIndex + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (process.env[key] === undefined) {
      process.env[key] = value;
    }
  }
  return true;
}

function loadRootEnv() {
  const rootEnv = join(rootDir, '.env');
  if (loadEnvFile(rootEnv)) {
    console.log('[backend] Loaded server env from .env');
  } else {
    console.warn('[backend] No root .env found — using Mock/Demo fallback');
  }
}

loadRootEnv();

const cacheDir = join(rootDir, 'node_modules', '.cache', 'court-kalesh-backend');
await mkdir(cacheDir, { recursive: true });
const bundlePath = join(cacheDir, 'judge-handlers.mjs');

await build({
  stdin: {
    contents: `
      export { default as roastHandler } from './backend/judge/roast.ts';
      export { default as verdictHandler } from './backend/judge/verdict.ts';
      export { default as ttsHandler, warmTtsEngine } from './backend/judge/tts.ts';
      export { default as polishHandler } from './backend/judge/polish.ts';
    `,
    resolveDir: rootDir,
    loader: 'ts',
  },
  bundle: true,
  platform: 'node',
  format: 'esm',
  packages: 'external',
  outfile: bundlePath,
});

const { roastHandler, verdictHandler, ttsHandler, polishHandler, warmTtsEngine } = await import(
  `${pathToFileURL(bundlePath).href}?t=${Date.now()}`
);

if (process.env.TTS_PROVIDER_ORDER?.toLowerCase().includes('piper')) {
  void warmTtsEngine?.();
}

function createApiResponseAdapter(nodeRes) {
  const wrapper = {
    status(code) {
      nodeRes.statusCode = code;
      return wrapper;
    },
    setHeader(name, value) {
      nodeRes.setHeader(name, value);
    },
    json(payload) {
      if (!nodeRes.hasHeader('Content-Type')) {
        nodeRes.setHeader('Content-Type', 'application/json; charset=utf-8');
      }
      nodeRes.end(JSON.stringify(payload));
    },
    end(body) {
      nodeRes.end(body);
    },
  };
  return wrapper;
}

const port = Number(process.env.PORT || process.env.API_PORT || 3001);
const host = process.env.API_HOST || '0.0.0.0';
const frontendDistDir = resolve(rootDir, 'frontend', 'dist');
const contentTypes = {
  '.css': 'text/css; charset=utf-8',
  '.gif': 'image/gif',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.jpeg': 'image/jpeg',
  '.jpg': 'image/jpeg',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.mp3': 'audio/mpeg',
  '.mpeg': 'audio/mpeg',
  '.mp4': 'video/mp4',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};

const server = http.createServer(async (req, res) => {
  const urlPath = (req.url || '/').split('?')[0];

  if (urlPath === '/api/health') {
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Access-Control-Allow-Origin', process.env.ALLOWED_ORIGIN?.trim() || '*');
    res.end(JSON.stringify({ ok: true, service: 'court-kalesh-backend' }));
    return;
  }

  const adaptedRes = createApiResponseAdapter(res);

  try {
    if (urlPath === '/api/judge/roast') {
      await roastHandler(req, adaptedRes);
      return;
    }
    if (urlPath === '/api/judge/verdict') {
      await verdictHandler(req, adaptedRes);
      return;
    }
    if (urlPath === '/api/judge/tts') {
      await ttsHandler(req, adaptedRes);
      return;
    }
    if (urlPath === '/api/judge/polish') {
      await polishHandler(req, adaptedRes);
      return;
    }

    if (urlPath.startsWith('/api/')) {
      res.statusCode = 404;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(JSON.stringify({ error: 'API route not found.' }));
      return;
    }

    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.statusCode = 405;
      res.setHeader('Allow', 'GET, HEAD');
      res.end('Method not allowed.');
      return;
    }

    let decodedPath;
    try {
      decodedPath = decodeURIComponent(urlPath);
    } catch {
      res.statusCode = 400;
      res.end('Invalid URL path.');
      return;
    }

    const requestedPath = decodedPath === '/' ? '/index.html' : decodedPath;
    const filePath = resolve(frontendDistDir, `.${requestedPath}`);
    if (filePath !== frontendDistDir && !filePath.startsWith(`${frontendDistDir}${sep}`)) {
      res.statusCode = 403;
      res.end('Forbidden.');
      return;
    }

    let body;
    let servedPath = filePath;
    try {
      body = await readFile(filePath);
    } catch (error) {
      const hasFileExtension = extname(requestedPath) !== '';
      if (!hasFileExtension && error?.code === 'ENOENT') {
        servedPath = join(frontendDistDir, 'index.html');
        try {
          body = await readFile(servedPath);
        } catch {
          res.statusCode = 200;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(
            JSON.stringify({
              ok: true,
              service: 'court-kalesh-backend',
              endpoints: [
                '/api/health',
                '/api/judge/roast',
                '/api/judge/verdict',
                '/api/judge/tts',
                '/api/judge/polish',
              ],
            }),
          );
          return;
        }
      } else {
        res.statusCode = 404;
        res.end('Not found.');
        return;
      }
    }

    res.statusCode = 200;
    res.setHeader('Content-Type', contentTypes[extname(servedPath).toLowerCase()] || 'application/octet-stream');
    res.setHeader('Content-Length', body.length);
    if (req.method === 'HEAD') res.end();
    else res.end(body);
    return;

  } catch (err) {
    if (!res.writableEnded) {
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(JSON.stringify({ error: 'Internal backend error.' }));
    }
    console.error('[backend]', err);
  }
});

server.on('error', (err) => {
  if (err && err.code === 'EADDRINUSE') {
    console.error(
      `[backend] Port ${port} is already in use. Stop the existing server or set API_PORT=<free-port>.`,
    );
    process.exit(1);
  }
  console.error('[backend] Server error:', err);
  process.exit(1);
});

server.listen(port, host, () => {
  console.log(`[backend] Judge API listening on http://${host}:${port}`);
});

function shutdown() {
  server.close(() => process.exit(0));
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
