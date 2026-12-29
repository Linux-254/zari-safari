import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  checkRateLimit,
  claimInitialAdminPassword,
  clearRateLimit,
  extractBearerToken,
  extractClientKey,
  getAuthStatus,
  issueSessionToken,
  recordFailedAttempt,
  verifyAdminPassword,
  verifySessionToken,
} from './server/adminAuth.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const httpServer = http.createServer(app);
  const port = Number(process.env.PORT) || 3000;
  const isProd = process.env.NODE_ENV === 'production';

  app.set('trust proxy', 1);
  app.use(express.json({ limit: '16kb' }));

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Admin auth status
  app.get('/api/admin/status', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json(getAuthStatus());
  });

  // Admin password sign-in
  app.post('/api/admin/login', (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const clientKey = extractClientKey(req.headers, req.ip);
    const rate = checkRateLimit(clientKey);
    if (!rate.allowed) {
      res.setHeader('Retry-After', String(rate.retryAfterSec));
      res.status(429).json({
        error: 'Too many sign-in attempts. Please wait a few minutes and try again.',
      });
      return;
    }

    const body = req.body as { password?: unknown } | undefined;
    const password = typeof body?.password === 'string' ? body.password : '';
    const status = getAuthStatus();

    if (!status.claimed) {
      res.status(409).json({
        error:
          'This server does not detect ADMIN_PASSWORD yet, and no session password is set on this instance.',
        code: 'NOT_CLAIMED',
      });
      return;
    }

    if (!verifyAdminPassword(password)) {
      recordFailedAttempt(clientKey);
      res.status(401).json({ error: 'Incorrect admin password.' });
      return;
    }

    clearRateLimit(clientKey);
    const session = issueSessionToken();
    res.json(session);
  });

  // First-run password claim (disabled whenever ADMIN_PASSWORD env var is set or already claimed)
  app.post('/api/admin/claim', (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const clientKey = extractClientKey(req.headers, req.ip);
    const rate = checkRateLimit(clientKey);
    if (!rate.allowed) {
      res.setHeader('Retry-After', String(rate.retryAfterSec));
      res.status(429).json({
        error: 'Too many attempts. Please wait a few minutes and try again.',
      });
      return;
    }

    const body = req.body as { password?: unknown } | undefined;
    const password = typeof body?.password === 'string' ? body.password : '';
    const result = claimInitialAdminPassword(password);
    if (!result.ok) {
      recordFailedAttempt(clientKey);
      const statusCode =
        result.code === 'ALREADY_CLAIMED' || result.code === 'ENV_MANAGED' ? 409 : 400;
      res.status(statusCode).json({ error: result.error, code: result.code });
      return;
    }

    clearRateLimit(clientKey);
    const session = issueSessionToken();
    res.json(session);
  });

  // Verify Bearer token
  app.get('/api/admin/verify', (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const token = extractBearerToken(req.headers.authorization);
    const verification = verifySessionToken(token);
    if (!verification.valid) {
      res.status(401).json({ valid: false });
      return;
    }
    res.json(verification);
  });

  if (!isProd) {
    const hmrDisabled = process.env.DISABLE_HMR === 'true';
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: hmrDisabled ? false : { server: httpServer },
        ws: hmrDisabled ? false : { server: httpServer },
        watch: hmrDisabled ? null : {},
      },
      appType: 'spa',
    });

    if (hmrDisabled) {
      app.get('/@vite/client', async (_req, res, next) => {
        try {
          const transformed = await vite.transformRequest('/@vite/client');
          if (!transformed) {
            next();
            return;
          }
          const code = transformed.code.replace(
            'transport.connect(createHMRHandler(handleMessage));',
            '/* HMR disabled: Vite WebSocket connection omitted */'
          );
          res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
          res.setHeader('Cache-Control', 'no-cache');
          res.send(code);
        } catch (err) {
          next(err);
        }
      });
    }

    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(
      express.static(distDir, {
        maxAge: '7d',
        setHeaders(res, filePath) {
          if (filePath.includes(`${path.sep}assets${path.sep}`)) {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          }
        },
      })
    );
    app.get('*', (_req, res) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  httpServer.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
  });
}

void startServer();
