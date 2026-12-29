import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  checkRateLimit,
  claimInitialAdminPassword,
  clearRateLimit,
  extractClientKey,
  issueSessionToken,
  recordFailedAttempt,
} from '../../server/adminAuth';

interface VercelReq extends IncomingMessage {
  method?: string;
  body?: unknown;
}

interface VercelRes extends ServerResponse {
  status: (code: number) => VercelRes;
  json: (data: unknown) => void;
}

export default function handler(req: VercelReq, res: VercelRes) {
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

  const body =
    typeof req.body === 'string'
      ? (JSON.parse(req.body || '{}') as { password?: unknown })
      : (req.body as { password?: unknown } | undefined);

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
