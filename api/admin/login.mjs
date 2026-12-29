import {
  checkRateLimit,
  clearRateLimit,
  extractClientKey,
  getAuthStatus,
  issueSessionToken,
  recordFailedAttempt,
  verifyAdminPassword,
} from '../../server/adminAuth.mjs';

export default function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const clientKey = extractClientKey(req.headers, req.socket?.remoteAddress);
  const rate = checkRateLimit(clientKey);
  if (!rate.allowed) {
    res.setHeader('Retry-After', String(rate.retryAfterSec));
    res.status(429).json({
      error: 'Too many sign-in attempts. Please wait a few minutes and try again.',
    });
    return;
  }

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body || '{}');
    } catch {
      body = {};
    }
  }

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
  res.status(200).json(issueSessionToken());
}
