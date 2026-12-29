import { extractBearerToken, verifySessionToken } from '../../server/adminAuth.mjs';

export default function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const token = extractBearerToken(req.headers.authorization);
  const verification = verifySessionToken(token);
  if (!verification.valid) {
    res.status(401).json({ valid: false });
    return;
  }

  res.status(200).json(verification);
}
