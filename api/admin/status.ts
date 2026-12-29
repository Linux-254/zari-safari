import type { IncomingMessage, ServerResponse } from 'node:http';
import { getAuthStatus } from '../../server/adminAuth';

interface VercelReq extends IncomingMessage {
  method?: string;
}

interface VercelRes extends ServerResponse {
  status: (code: number) => VercelRes;
  json: (data: unknown) => void;
}

export default function handler(req: VercelReq, res: VercelRes) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }
  res.status(200).json(getAuthStatus());
}
