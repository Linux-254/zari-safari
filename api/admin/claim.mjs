import {
  checkRateLimit,
  claimInitialAdminPassword,
  clearRateLimit,
  extractClientKey,
  issueSessionToken,
  recordFailedAttempt,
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
      error: 'Too many attempts. Please wait a few minutes and try again.',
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
  const result = claimInitialAdminPassword(password);
  if (!result.ok) {
    recordFailedAttempt(clientKey);
    res.status(400).json({ error: result.error });
    return;
  }

  clearRateLimit(clientKey);
  res.status(200).json(issueSessionToken());
}
