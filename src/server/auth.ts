import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { db } from './db.ts';
import type { AdminAuthStatus } from '../types.ts';

const TOKEN_TTL_MS = 12 * 60 * 60 * 1000;
const RATE_WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILED_ATTEMPTS = 5;

interface RateEntry {
  failures: number;
  firstFailedAt: number;
}

const loginAttempts = new Map<string, RateEntry>();

function getSessionSecret(): string {
  const fromEnv = (process.env.SESSION_SECRET || '').trim();
  if (fromEnv.length >= 16) {
    return fromEnv;
  }

  const row = db
    .prepare('SELECT value FROM app_secrets WHERE key = ?')
    .get('session_secret') as { value: string } | undefined;

  if (row?.value) {
    return row.value;
  }

  const generated = crypto.randomBytes(32).toString('hex');
  db.prepare(
    'INSERT OR REPLACE INTO app_secrets (key, value, created_at) VALUES (?, ?, ?)'
  ).run('session_secret', generated, new Date().toISOString());
  return generated;
}

export function isEnvAuthMode(): boolean {
  const user = (process.env.ADMIN_USERNAME || '').trim();
  const pass = (process.env.ADMIN_PASSWORD || '').trim();
  return user.length > 0 && pass.length > 0;
}

export function getAuthStatus(): AdminAuthStatus {
  if (isEnvAuthMode()) {
    return { mode: 'env', needsSetup: false };
  }
  const row = db
    .prepare('SELECT COUNT(*) as count FROM admins')
    .get() as { count: number };
  return { mode: 'db', needsSetup: row.count === 0 };
}

function safeEqualText(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

export function hashPassword(password: string): { hash: string; salt: string } {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return { hash: derived, salt };
}

export function verifyScryptPassword(
  password: string,
  expectedHashHex: string,
  salt: string
): boolean {
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHashHex, 'hex');
  if (derived.length !== expected.length) {
    return false;
  }
  return crypto.timingSafeEqual(derived, expected);
}

export function createInitialAdmin(username: string, password: string): void {
  const now = new Date().toISOString();
  const { hash, salt } = hashPassword(password);
  db.prepare(
    'INSERT INTO admins (username, password_hash, password_salt, created_at, updated_at) VALUES (?, ?, ?, ?, ?)'
  ).run(username, hash, salt, now, now);
}

export function updateAdminCredentials(
  currentUsername: string,
  newUsername: string,
  newPassword: string
): void {
  const now = new Date().toISOString();
  const { hash, salt } = hashPassword(newPassword);
  db.prepare(
    'UPDATE admins SET username = ?, password_hash = ?, password_salt = ?, updated_at = ? WHERE username = ?'
  ).run(newUsername, hash, salt, now, currentUsername);
}

export function verifyCredentials(username: string, password: string): boolean {
  if (isEnvAuthMode()) {
    const envUser = (process.env.ADMIN_USERNAME || '').trim();
    const envPass = (process.env.ADMIN_PASSWORD || '').trim();
    return safeEqualText(username, envUser) && safeEqualText(password, envPass);
  }

  const row = db
    .prepare('SELECT username, password_hash, password_salt FROM admins WHERE username = ?')
    .get(username) as
    | { username: string; password_hash: string; password_salt: string }
    | undefined;

  if (!row) {
    // Perform dummy scrypt work to avoid username timing oracle
    crypto.scryptSync(password, 'seriallharry_dummy_salt', 64);
    return false;
  }

  return verifyScryptPassword(password, row.password_hash, row.password_salt);
}

interface SessionPayload {
  sub: string;
  iat: number;
  exp: number;
}

export function signSessionToken(username: string): string {
  const now = Date.now();
  const payload: SessionPayload = {
    sub: username,
    iat: now,
    exp: now + TOKEN_TTL_MS,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encodedPayload)
    .digest('base64url');
  return `${encodedPayload}.${sig}`;
}

export function verifySessionToken(token: string): SessionPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encodedPayload, sig] = parts;
  if (!encodedPayload || !sig) return null;

  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encodedPayload)
    .digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const decoded = JSON.parse(
      Buffer.from(encodedPayload, 'base64url').toString('utf8')
    ) as SessionPayload;
    if (!decoded.sub || typeof decoded.exp !== 'number' || decoded.exp <= Date.now()) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

export function getClientIp(req: Request): string {
  return req.ip || req.socket.remoteAddress || 'unknown';
}

export function checkLoginRateLimit(ip: string): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const entry = loginAttempts.get(ip);
  if (!entry) return { allowed: true, retryAfterSec: 0 };

  if (now - entry.firstFailedAt > RATE_WINDOW_MS) {
    loginAttempts.delete(ip);
    return { allowed: true, retryAfterSec: 0 };
  }

  if (entry.failures >= MAX_FAILED_ATTEMPTS) {
    const remainingMs = RATE_WINDOW_MS - (now - entry.firstFailedAt);
    return { allowed: false, retryAfterSec: Math.max(1, Math.ceil(remainingMs / 1000)) };
  }

  return { allowed: true, retryAfterSec: 0 };
}

export function recordFailedLogin(ip: string): void {
  const now = Date.now();
  const entry = loginAttempts.get(ip);
  if (!entry || now - entry.firstFailedAt > RATE_WINDOW_MS) {
    loginAttempts.set(ip, { failures: 1, firstFailedAt: now });
  } else {
    entry.failures += 1;
  }
}

export function clearFailedLogins(ip: string): void {
  loginAttempts.delete(ip);
}

export interface AuthenticatedRequest extends Request {
  adminUsername?: string;
}

export function requireAdmin(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }
  const token = authHeader.slice(7).trim();
  const payload = verifySessionToken(token);
  if (!payload) {
    res.status(401).json({ error: 'Session expired or invalid' });
    return;
  }
  req.adminUsername = payload.sub;
  next();
}
