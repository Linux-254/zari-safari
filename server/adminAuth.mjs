import crypto from 'node:crypto';

const SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours
const RATE_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_ATTEMPTS_PER_WINDOW = 10;

const g = globalThis;
if (!g.__zmAdminStore) {
  g.__zmAdminStore = {
    attempts: new Map(),
  };
}
const store = g.__zmAdminStore;
if (!store.attempts) {
  store.attempts = new Map();
}

function getEnvPassword() {
  return (process.env.ADMIN_PASSWORD ?? '').trim();
}

function getSessionSecret() {
  const explicitSecret = (process.env.ADMIN_SESSION_SECRET ?? '').trim();
  if (explicitSecret.length >= 16) {
    return crypto.createHash('sha256').update(explicitSecret).digest();
  }

  // When ADMIN_PASSWORD is set (e.g., on Vercel serverless), derive a deterministic
  // HMAC key so tokens issued by one serverless isolate verify cleanly on another.
  const envPass = getEnvPassword();
  if (envPass.length > 0) {
    return crypto
      .createHmac('sha256', 'zm-safaris-session-kdf-v1')
      .update(envPass)
      .digest();
  }

  if (!store.ephemeralSecret) {
    store.ephemeralSecret = crypto.randomBytes(32);
  }
  return store.ephemeralSecret;
}

function timingSafeCompareStrings(a, b) {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function hashPasswordScrypt(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyScryptHash(password, stored) {
  const [salt, keyHex] = stored.split(':');
  if (!salt || !keyHex) return false;
  const expected = Buffer.from(keyHex, 'hex');
  const actual = crypto.scryptSync(password, salt, 64);
  if (expected.length !== actual.length) return false;
  return crypto.timingSafeEqual(expected, actual);
}

export function getAuthStatus() {
  const envConfigured = getEnvPassword().length > 0;
  const rawVercelEnv = (process.env.VERCEL_ENV ?? '').trim().toLowerCase();
  const vercelEnv =
    rawVercelEnv === 'production' ||
    rawVercelEnv === 'preview' ||
    rawVercelEnv === 'development'
      ? rawVercelEnv
      : null;
  return {
    configured: envConfigured,
    claimed: envConfigured || Boolean(store.claimedHash),
    vercelEnv,
  };
}

export function checkRateLimit(clientKey) {
  const now = Date.now();
  const map = store.attempts;
  const entry = map.get(clientKey);
  if (!entry || now >= entry.resetAt) {
    map.set(clientKey, { count: 0, resetAt: now + RATE_WINDOW_MS });
    return { allowed: true, retryAfterSec: 0 };
  }
  if (entry.count >= MAX_ATTEMPTS_PER_WINDOW) {
    return {
      allowed: false,
      retryAfterSec: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
    };
  }
  return { allowed: true, retryAfterSec: 0 };
}

export function recordFailedAttempt(clientKey) {
  const now = Date.now();
  const map = store.attempts;
  const entry = map.get(clientKey);
  if (!entry || now >= entry.resetAt) {
    map.set(clientKey, { count: 1, resetAt: now + RATE_WINDOW_MS });
  } else {
    entry.count += 1;
  }
}

export function clearRateLimit(clientKey) {
  store.attempts.delete(clientKey);
}

export function verifyAdminPassword(candidate) {
  if (typeof candidate !== 'string' || candidate.length === 0 || candidate.length > 256) {
    return false;
  }
  const envPass = getEnvPassword();
  if (envPass.length > 0) {
    return timingSafeCompareStrings(candidate, envPass);
  }
  if (store.claimedHash) {
    return verifyScryptHash(candidate, store.claimedHash);
  }
  return false;
}

export function claimInitialAdminPassword(password) {
  if (getEnvPassword().length > 0) {
    return {
      ok: false,
      code: 'ENV_MANAGED',
      error: 'Admin password is managed by server environment configuration. Sign in with your password instead.',
    };
  }
  if (store.claimedHash) {
    return {
      ok: false,
      code: 'ALREADY_CLAIMED',
      error: 'A desk password has already been set on this server. Sign in below with that password.',
    };
  }
  if (typeof password !== 'string' || password.trim().length < 8 || password.length > 256) {
    return {
      ok: false,
      code: 'INVALID_PASSWORD',
      error: 'Choose a password of at least 8 characters.',
    };
  }
  store.claimedHash = hashPasswordScrypt(password);
  return { ok: true };
}

export function issueSessionToken() {
  const iat = Date.now();
  const exp = iat + SESSION_TTL_MS;
  const payload = Buffer.from(JSON.stringify({ sub: 'admin', iat, exp })).toString(
    'base64url'
  );
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(payload)
    .digest('base64url');
  return {
    token: `${payload}.${sig}`,
    expiresAt: exp,
  };
}

export function verifySessionToken(token) {
  if (!token || typeof token !== 'string') return { valid: false };
  const parts = token.split('.');
  if (parts.length !== 2) return { valid: false };
  const [payload, sig] = parts;
  if (!payload || !sig) return { valid: false };

  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(payload)
    .digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return { valid: false };
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(payload, 'base64url').toString('utf8')
    );
    if (parsed.sub !== 'admin' || typeof parsed.exp !== 'number') {
      return { valid: false };
    }
    if (Date.now() >= parsed.exp) {
      return { valid: false };
    }
    return { valid: true, expiresAt: parsed.exp };
  } catch {
    return { valid: false };
  }
}

export function extractBearerToken(authHeader) {
  const raw = Array.isArray(authHeader) ? authHeader[0] : authHeader;
  if (!raw || typeof raw !== 'string') return undefined;
  const match = /^Bearer\s+(.+)$/i.exec(raw.trim());
  return match?.[1];
}

export function extractClientKey(headers, fallbackIp) {
  const xff = headers['x-forwarded-for'];
  const raw = Array.isArray(xff) ? xff[0] : xff;
  const ip = (raw?.split(',')[0] ?? fallbackIp ?? 'unknown').trim();
  return ip || 'unknown';
}
