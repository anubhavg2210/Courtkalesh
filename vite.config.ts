// @ts-nocheck — Node-only Vite config runs directly in Node (project intentionally avoids @types/node)
import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

/**
 * Loads server-side env vars into Node's process.env ONLY (never exposed to browser bundle).
 * Checks root `.env` first, then falls back to `src/.env` if keys were placed there locally.
 */
function loadServerEnvFiles(rootDir: string): void {
  const candidates = [path.join(rootDir, '.env'), path.join(rootDir, 'src', '.env')];
  for (const filePath of candidates) {
    if (!fs.existsSync(filePath)) continue;
    const content = fs.readFileSync(filePath, 'utf8');
    for (const rawLine of content.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line || line.startsWith('#')) continue;
      const eqIdx = line.indexOf('=');
      if (eqIdx === -1) continue;
      const key = line.slice(0, eqIdx).trim();
      // Never inject VITE_* secrets from src/.env unexpectedly into server logic; load server keys only
      if (key.startsWith('VITE_')) continue;
      let val = line.slice(eqIdx + 1).trim();
      if (
        (val.startsWith('"') && val.endsWith('"')) ||
        (val.startsWith("'") && val.endsWith("'"))
      ) {
        val = val.slice(1, -1);
      }
      if (key && !process.env[key]) {
        process.env[key] = val;
      }
    }
  }
}

function localJudgeApiPlugin(): Plugin {
  return {
    name: 'court-kalesh-local-judge-api',
    configureServer(server) {
      loadServerEnvFiles(server.config.root);

      const routes: Record<string, string> = {
        '/api/judge/roast': '/api/judge/roast.ts',
        '/api/judge/verdict': '/api/judge/verdict.ts',
      };

      server.middlewares.use(async (req, res, next) => {
        const urlPath = (req.url || '').split('?')[0];
        const modulePath = routes[urlPath];
        if (!modulePath) {
          next();
          return;
        }

        try {
          loadServerEnvFiles(server.config.root);
          const mod = await server.ssrLoadModule(modulePath);
          const handler = mod.default;

          const apiRes = {
            status(code: number) {
              res.statusCode = code;
              return apiRes;
            },
            setHeader(name: string, value: string) {
              res.setHeader(name, value);
            },
            json(payload: unknown) {
              res.end(JSON.stringify(payload));
            },
            end(body?: string) {
              res.end(body);
            },
          };

          await handler(req, apiRes);
        } catch {
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(JSON.stringify({ error: 'Local judge handler error.' }));
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), localJudgeApiPlugin()],
  server: {
    port: 5173,
  },
});
