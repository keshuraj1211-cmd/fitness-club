import 'dotenv/config';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getApp, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import nodemailer from 'nodemailer';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = path.resolve(__dirname, '.data');
const UPLOAD_DIR = path.join(DATA_DIR, 'uploads');
const ENQUIRIES_FILE = path.join(DATA_DIR, 'enquiries.json');
const TIMINGS_FILE = path.join(DATA_DIR, 'timings.json');
const SITE_CONFIG_FILE = path.join(DATA_DIR, 'site-config.json');
const ADMIN_CRED_FILE = path.join(DATA_DIR, 'admin.json');
const CHALLENGE_FILE = path.join(DATA_DIR, 'pending-challenge.json');
const FIREBASE_CONFIG_FILE = path.resolve(__dirname, 'firebase-applet-config.json');

// Owner email allowed to receive auto-generated admin credentials or unlock via Google Sign-In
const OWNER_EMAIL = (process.env.ADMIN_OWNER_EMAIL || 'keshuraj.1211@gmail.com')
  .trim()
  .toLowerCase();

const CHALLENGE_TTL_MS = 10 * 60 * 1000; // 10 minutes
const CHALLENGE_COOLDOWN_MS = 30 * 1000; // 30 seconds between emails
const MAX_CHALLENGE_ATTEMPTS = 5;

// Session signing key from env with runtime ephemeral fallback
const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16
    ? process.env.SESSION_SECRET
    : crypto.randomBytes(32).toString('hex');

const TOKEN_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours

const ALLOWED_MIME_EXTENSIONS: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/avif': 'avif',
  'video/mp4': 'mp4',
  'video/webm': 'webm',
  'video/quicktime': 'mov',
  'video/x-m4v': 'm4v',
};

const ALLOWED_EXT_FALLBACK: Record<string, string> = {
  jpg: 'jpg',
  jpeg: 'jpg',
  png: 'png',
  webp: 'webp',
  gif: 'gif',
  avif: 'avif',
  mp4: 'mp4',
  webm: 'webm',
  mov: 'mov',
  m4v: 'm4v',
};

interface EnquiryRecord {
  id: string;
  fullName: string;
  mobile: string;
  email: string;
  course: string;
  message: string;
  createdAt: string;
}

interface GymTimings {
  weekdaysOpen: string;
  weekdaysClose: string;
  sundayOpen: string;
  sundayClose: string;
}

interface StoredAdmin {
  username: string;
  salt: string;
  passwordHash: string;
  createdAt: string;
}

interface PendingEmailChallenge {
  username: string;
  salt: string;
  passwordHash: string;
  expiresAt: number;
  sentAt: number;
  attempts: number;
}

const DEFAULT_TIMINGS: GymTimings = {
  weekdaysOpen: '',
  weekdaysClose: '',
  sundayOpen: '',
  sundayClose: '',
};

let lastChallengeSentAt = 0;

async function ensureDataDir(): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
}

async function readJsonFile<T>(filePath: string, fallback: T): Promise<T> {
  try {
    const raw = await fs.readFile(filePath, 'utf8');
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function maskEmail(email: string): string {
  const parts = email.split('@');
  if (parts.length !== 2) return '***';
  const [local, domain] = parts;
  if (local.length <= 2) return `${local[0] || '*'}***@${domain}`;
  return `${local.slice(0, 2)}${'*'.repeat(Math.min(6, local.length - 2))}@${domain}`;
}

function timingSafeTextEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function hashPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

function generateSecurePasscode(length = 10): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
  const bytes = crypto.randomBytes(length);
  let out = '';
  for (let i = 0; i < length; i++) {
    out += alphabet[bytes[i] % alphabet.length];
  }
  return out;
}

function createSignedToken(username: string): string {
  const payload = Buffer.from(
    JSON.stringify({
      sub: username,
      exp: Date.now() + TOKEN_TTL_MS,
      nonce: crypto.randomBytes(8).toString('hex'),
    })
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

function verifySignedToken(token: string): { sub: string; exp: number } | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  if (!timingSafeTextEqual(sig, expectedSig)) return null;
  try {
    const parsed = JSON.parse(
      Buffer.from(payload, 'base64url').toString('utf8')
    ) as { sub?: unknown; exp?: unknown };
    if (
      typeof parsed.sub !== 'string' ||
      typeof parsed.exp !== 'number' ||
      parsed.exp < Date.now()
    ) {
      return null;
    }
    return { sub: parsed.sub, exp: parsed.exp };
  } catch {
    return null;
  }
}

function hasEnvAdmin(): boolean {
  return Boolean(
    process.env.ADMIN_USERNAME &&
      process.env.ADMIN_USERNAME.trim() &&
      process.env.ADMIN_PASSWORD &&
      process.env.ADMIN_PASSWORD.length > 0
  );
}

function hasEmailTransportConfigured(): boolean {
  const hasResend = Boolean(process.env.RESEND_API_KEY && process.env.RESEND_API_KEY.trim());
  const hasSmtp = Boolean(
    process.env.SMTP_USER &&
      process.env.SMTP_USER.trim() &&
      process.env.SMTP_PASS &&
      process.env.SMTP_PASS.trim()
  );
  return hasResend || hasSmtp;
}

async function initFirebaseAdminAuth(): Promise<ReturnType<typeof getAuth> | null> {
  try {
    const cfg = await readJsonFile<{ projectId?: string } | null>(FIREBASE_CONFIG_FILE, null);
    if (!cfg?.projectId) return null;
    const adminApp = getApps().length
      ? getApp()
      : initializeApp({ projectId: cfg.projectId });
    return getAuth(adminApp);
  } catch {
    return null;
  }
}

async function sendOwnerPasscodeEmail(
  recipientEmail: string,
  username: string,
  generatedPassword: string
): Promise<void> {
  const subject = 'FITNESS CLUB Admin Panel — Auto-Generated Credential';
  const textBody = [
    'FITNESS CLUB ADMIN PANEL SECURITY ALERT',
    '',
    'Someone requested admin panel credential activation/login on your Fitness Club website.',
    `Requested User ID: ${username}`,
    `Auto-Generated One-Time Password: ${generatedPassword}`,
    '',
    'This password is valid for 10 minutes and works only when entered together with the User ID above.',
    'If you did not request this, ignore this email — your admin panel stays locked.',
  ].join('\n');

  const safeUser = username.replace(/[<>&"']/g, '');
  const safePass = generatedPassword.replace(/[<>&"']/g, '');

  const htmlBody = `
    <div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto;background:#111111;color:#ffffff;padding:24px;border-radius:12px;border:1px solid #D4AF37;">
      <h2 style="margin:0 0 8px;color:#D4AF37;letter-spacing:1px;">FITNESS CLUB ADMIN PANEL</h2>
      <p style="margin:0 0 16px;color:#d4d4d4;font-size:14px;">
        Auto-generated admin credential requested for your website. Until this password is entered, the admin panel remains locked.
      </p>
      <div style="background:#171717;border:1px solid #333;padding:16px;border-radius:8px;margin-bottom:16px;">
        <p style="margin:0 0 8px;font-size:13px;color:#a3a3a3;">Requested User ID:</p>
        <p style="margin:0 0 14px;font-size:16px;font-weight:bold;color:#ffffff;">${safeUser}</p>
        <p style="margin:0 0 8px;font-size:13px;color:#a3a3a3;">Auto-Generated Password (valid 10 mins):</p>
        <p style="margin:0;font-size:22px;font-weight:bold;letter-spacing:2px;color:#D4AF37;">${safePass}</p>
      </div>
      <p style="margin:0;font-size:12px;color:#737373;">
        If you did not make this request, ignore this email — nobody else can access this password or open the admin panel.
      </p>
    </div>
  `;

  const resendKey = process.env.RESEND_API_KEY?.trim();
  if (resendKey) {
    const fromEmail =
      process.env.RESEND_FROM_EMAIL?.trim() || 'Fitness Club Admin <onboarding@resend.dev>';
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [recipientEmail],
        subject,
        text: textBody,
        html: htmlBody,
      }),
    });
    if (!response.ok) {
      const errText = await response.text().catch(() => '');
      throw new Error(`Email service error: ${errText || response.statusText}`);
    }
    return;
  }

  const smtpUser = process.env.SMTP_USER?.trim();
  const smtpPass = process.env.SMTP_PASS?.trim();
  if (smtpUser && smtpPass) {
    const smtpHost = process.env.SMTP_HOST?.trim() || 'smtp.gmail.com';
    const smtpPort = Number(process.env.SMTP_PORT) || 465;
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });
    await transporter.sendMail({
      from: `"Fitness Club Admin" <${smtpUser}>`,
      to: recipientEmail,
      subject,
      text: textBody,
      html: htmlBody,
    });
    return;
  }

  throw new Error('Email delivery service is not configured.');
}

function isSafeUrlValue(val: string): boolean {
  if (!val) return true;
  if (/^media:\/\/[a-zA-Z0-9_-]{4,80}$/.test(val.trim())) {
    return true;
  }
  if (
    val.startsWith('/assets/') ||
    val.startsWith('/src/assets/') ||
    val.startsWith('/uploads/')
  ) {
    return !val.includes('..');
  }
  try {
    const parsed = new URL(val);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function sanitizeConfigObject(input: unknown): { ok: true; value: unknown } | { ok: false; error: string } {
  if (input === null || typeof input !== 'object') {
    return { ok: false, error: 'Configuration payload must be a JSON object.' };
  }

  const walk = (node: unknown, keyPath: string): string | null => {
    if (typeof node === 'string') {
      if (node.length > 5000) {
        return `Field "${keyPath}" exceeds maximum allowed length.`;
      }
      if (
        (keyPath.endsWith('Url') ||
          keyPath.endsWith('Image') ||
          keyPath === 'image' ||
          keyPath === 'heroImage' ||
          keyPath === 'welcomeImage' ||
          keyPath === 'logoUrl' ||
          keyPath === 'videoUrl' ||
          keyPath === 'heroVideoUrl') &&
        !isSafeUrlValue(node)
      ) {
        return `Invalid or unsafe URL in "${keyPath}". Use http/https or uploaded local path.`;
      }
      if (
        keyPath.startsWith('colors.') &&
        !/^#[0-9A-Fa-f]{3,8}$/.test(node.trim())
      ) {
        return `Invalid hex color value in "${keyPath}".`;
      }
      return null;
    }
    if (Array.isArray(node)) {
      if (node.length > 100) {
        return `List "${keyPath}" has too many items.`;
      }
      for (let i = 0; i < node.length; i++) {
        const err = walk(node[i], `${keyPath}[${i}]`);
        if (err) return err;
      }
      return null;
    }
    if (node && typeof node === 'object') {
      for (const [k, v] of Object.entries(node as Record<string, unknown>)) {
        if (k === '__proto__' || k === 'constructor' || k === 'prototype') {
          return 'Invalid property key.';
        }
        const err = walk(v, keyPath ? `${keyPath}.${k}` : k);
        if (err) return err;
      }
    }
    return null;
  };

  const validationError = walk(input, '');
  if (validationError) {
    return { ok: false, error: validationError };
  }
  return { ok: true, value: input };
}

function requireAdminAuth(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ ok: false, error: 'Admin sign-in required.' });
    return;
  }
  const token = authHeader.slice(7).trim();
  const claims = verifySignedToken(token);
  if (!claims) {
    res.status(401).json({ ok: false, error: 'Session expired. Please sign in again.' });
    return;
  }
  (req as Request & { adminUser?: string }).adminUser = claims.sub;
  next();
}

async function startServer(): Promise<void> {
  await ensureDataDir();
  const firebaseAdminAuth = await initFirebaseAdminAuth();
  const app = express();
  app.use(express.json({ limit: '15mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  // Admin status (strictly owner-locked — open self-setup is permanently disabled)
  app.get('/api/admin/status', async (_req: Request, res: Response) => {
    const stored = await readJsonFile<StoredAdmin | null>(ADMIN_CRED_FILE, null);
    res.json({
      ok: true,
      ownerEmail: OWNER_EMAIL,
      ownerEmailMasked: maskEmail(OWNER_EMAIL),
      emailDeliveryConfigured: hasEmailTransportConfigured(),
      hasPasswordLogin: Boolean(stored) || hasEnvAdmin(),
      googleOwnerAuthAvailable: Boolean(firebaseAdminAuth),
    });
  });

  // Generate a random single-use password and send strictly to OWNER_EMAIL
  app.post('/api/admin/request-email-code', async (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown>;
    const username = typeof body.username === 'string' ? body.username.trim() : '';

    if (username.length < 3 || username.length > 64) {
      res.status(400).json({ ok: false, error: 'User ID must be 3 to 64 characters.' });
      return;
    }

    if (!hasEmailTransportConfigured()) {
      res.status(503).json({
        ok: false,
        emailNotConfigured: true,
        error: `Email delivery is not configured yet. Add RESEND_API_KEY or SMTP_USER + SMTP_PASS in Settings → Secrets so auto-generated passwords can be emailed to ${OWNER_EMAIL}, OR sign in below with Verified Owner Google Account.`,
      });
      return;
    }

    const now = Date.now();
    if (now - lastChallengeSentAt < CHALLENGE_COOLDOWN_MS) {
      const waitSec = Math.ceil((CHALLENGE_COOLDOWN_MS - (now - lastChallengeSentAt)) / 1000);
      res.status(429).json({
        ok: false,
        error: `Please wait ${waitSec} seconds before requesting another password email.`,
      });
      return;
    }

    const generatedPassword = generateSecurePasscode(10);
    const salt = crypto.randomBytes(16).toString('hex');
    const passwordHash = hashPassword(generatedPassword, salt);

    const challenge: PendingEmailChallenge = {
      username,
      salt,
      passwordHash,
      expiresAt: now + CHALLENGE_TTL_MS,
      sentAt: now,
      attempts: 0,
    };

    try {
      await ensureDataDir();
      await sendOwnerPasscodeEmail(OWNER_EMAIL, username, generatedPassword);
      lastChallengeSentAt = now;
      await fs.writeFile(CHALLENGE_FILE, JSON.stringify(challenge, null, 2), 'utf8');
      res.json({
        ok: true,
        sentToMasked: maskEmail(OWNER_EMAIL),
        expiresMinutes: 10,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to send email.';
      res.status(502).json({
        ok: false,
        error: `Could not send password to ${maskEmail(OWNER_EMAIL)}: ${msg}`,
      });
    }
  });

  // Verify the emailed User ID + Auto-Generated Password to unlock & store hashed credential
  app.post('/api/admin/verify-email-code', async (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown>;
    const username = typeof body.username === 'string' ? body.username.trim() : '';
    const password = typeof body.password === 'string' ? body.password.trim() : '';

    if (!username || !password) {
      res.status(400).json({
        ok: false,
        error: 'Both User ID and the emailed password are required.',
      });
      return;
    }

    const challenge = await readJsonFile<PendingEmailChallenge | null>(CHALLENGE_FILE, null);
    if (!challenge) {
      res.status(404).json({
        ok: false,
        error: 'No pending emailed password found. Click "Generate & Send Password to Email" first.',
      });
      return;
    }

    if (Date.now() > challenge.expiresAt) {
      await fs.unlink(CHALLENGE_FILE).catch(() => null);
      res.status(410).json({
        ok: false,
        error: 'Emailed password expired. Please request a fresh password.',
      });
      return;
    }

    if (challenge.attempts >= MAX_CHALLENGE_ATTEMPTS) {
      await fs.unlink(CHALLENGE_FILE).catch(() => null);
      res.status(429).json({
        ok: false,
        error: 'Too many invalid attempts. Please request a fresh password email.',
      });
      return;
    }

    const candidateHash = hashPassword(password, challenge.salt);
    const userOk = timingSafeTextEqual(username, challenge.username);
    const passOk = timingSafeTextEqual(candidateHash, challenge.passwordHash);

    if (!userOk || !passOk) {
      challenge.attempts += 1;
      await fs.writeFile(CHALLENGE_FILE, JSON.stringify(challenge, null, 2), 'utf8').catch(() => null);
      const remaining = Math.max(0, MAX_CHALLENGE_ATTEMPTS - challenge.attempts);
      res.status(401).json({
        ok: false,
        error:
          remaining > 0
            ? `Incorrect User ID or emailed password (${remaining} attempts remaining).`
            : 'Too many invalid attempts. Request a new password email.',
      });
      return;
    }

    // Consume single-use challenge and store hashed credential for subsequent logins
    await fs.unlink(CHALLENGE_FILE).catch(() => null);
    const record: StoredAdmin = {
      username: challenge.username,
      salt: challenge.salt,
      passwordHash: challenge.passwordHash,
      createdAt: new Date().toISOString(),
    };
    await ensureDataDir();
    await fs.writeFile(ADMIN_CRED_FILE, JSON.stringify(record, null, 2), 'utf8');

    const token = createSignedToken(record.username);
    res.json({ ok: true, username: record.username, token });
  });

  // Verified Owner Google Sign-In (verifies Firebase ID token strictly against OWNER_EMAIL)
  app.post('/api/admin/google-login', async (req: Request, res: Response) => {
    if (!firebaseAdminAuth) {
      res.status(503).json({
        ok: false,
        error: 'Owner Google verification is not available on server.',
      });
      return;
    }

    const body = req.body as Record<string, unknown>;
    const idToken = typeof body.idToken === 'string' ? body.idToken.trim() : '';
    if (!idToken) {
      res.status(400).json({ ok: false, error: 'Missing Google verification token.' });
      return;
    }

    try {
      const decoded = await firebaseAdminAuth.verifyIdToken(idToken);
      const email = typeof decoded.email === 'string' ? decoded.email.trim().toLowerCase() : '';
      if (!decoded.email_verified || !email) {
        res.status(403).json({
          ok: false,
          error: 'Google account email must be verified.',
        });
        return;
      }

      if (email !== OWNER_EMAIL) {
        res.status(403).json({
          ok: false,
          error: `Access denied. Only owner email (${OWNER_EMAIL}) is authorized to unlock Admin Panel.`,
        });
        return;
      }

      const displayUser =
        (typeof decoded.name === 'string' && decoded.name.trim()) || OWNER_EMAIL;
      const token = createSignedToken(displayUser);
      res.json({ ok: true, username: displayUser, token });
    } catch {
      res.status(401).json({
        ok: false,
        error: 'Google verification failed or expired. Please try again.',
      });
    }
  });

  // Existing Admin Login (only works when verified credentials exist; never offers open setup)
  app.post('/api/admin/login', async (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown>;
    const username = typeof body.username === 'string' ? body.username.trim() : '';
    const password = typeof body.password === 'string' ? body.password : '';

    if (!username || !password) {
      res.status(400).json({ ok: false, error: 'User ID and password are required.' });
      return;
    }

    const stored = await readJsonFile<StoredAdmin | null>(ADMIN_CRED_FILE, null);
    if (stored) {
      const computedHash = hashPassword(password, stored.salt);
      if (
        timingSafeTextEqual(username, stored.username) &&
        timingSafeTextEqual(computedHash, stored.passwordHash)
      ) {
        const token = createSignedToken(stored.username);
        res.json({ ok: true, username: stored.username, token });
        return;
      }
      res.status(401).json({ ok: false, error: 'Invalid User ID or Password.' });
      return;
    }

    if (hasEnvAdmin()) {
      const envUser = process.env.ADMIN_USERNAME!.trim();
      const envPass = process.env.ADMIN_PASSWORD!;
      if (timingSafeTextEqual(username, envUser) && timingSafeTextEqual(password, envPass)) {
        const token = createSignedToken(envUser);
        res.json({ ok: true, username: envUser, token });
        return;
      }
      res.status(401).json({ ok: false, error: 'Invalid User ID or Password.' });
      return;
    }

    res.status(403).json({
      ok: false,
      error: `Admin credentials are locked. Generate a password to ${OWNER_EMAIL} or sign in with owner Google account first.`,
    });
  });

  // Session verify
  app.get('/api/admin/me', requireAdminAuth, (req: Request, res: Response) => {
    const adminUser = (req as Request & { adminUser?: string }).adminUser;
    res.json({ ok: true, username: adminUser });
  });

  // Public site configuration read
  app.get('/api/site-config', async (_req: Request, res: Response) => {
    const saved = await readJsonFile<Record<string, unknown> | null>(SITE_CONFIG_FILE, null);
    res.json({ ok: true, config: saved });
  });

  // Protected site configuration save
  app.put('/api/admin/site-config', requireAdminAuth, async (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown>;
    const sanitized = sanitizeConfigObject(body.config);
    if (!sanitized.ok) {
      res.status(400).json({ ok: false, error: sanitized.error });
      return;
    }
    await ensureDataDir();
    await fs.writeFile(
      SITE_CONFIG_FILE,
      JSON.stringify(sanitized.value, null, 2),
      'utf8'
    );
    res.json({ ok: true, config: sanitized.value });
  });

  // Protected reset config
  app.post('/api/admin/reset-config', requireAdminAuth, async (_req: Request, res: Response) => {
    try {
      await fs.unlink(SITE_CONFIG_FILE);
    } catch {
      // File may not exist yet
    }
    res.json({ ok: true });
  });

  // Protected Media Upload (Images & Videos up to 35 MB via raw stream or JSON base64)
  app.post(
    '/api/admin/upload',
    requireAdminAuth,
    express.raw({
      limit: '36mb',
      type: ['application/octet-stream', 'image/*', 'video/*'],
    }),
    async (req: Request, res: Response) => {
      try {
        let buffer: Buffer;
        let mimeType = '';

        if (Buffer.isBuffer(req.body)) {
          mimeType = String(req.headers['x-mime-type'] || req.headers['content-type'] || '')
            .split(';')[0]
            .trim()
            .toLowerCase();
          buffer = req.body;
        } else {
          const body = req.body as Record<string, unknown>;
          mimeType = typeof body.mimeType === 'string' ? body.mimeType.toLowerCase() : '';
          const base64Data = typeof body.data === 'string' ? body.data : '';
          if (!base64Data || base64Data.length > 48 * 1024 * 1024) {
            res.status(400).json({
              ok: false,
              error: 'File must be non-empty and under 35 MB.',
            });
            return;
          }
          const cleanBase64 = base64Data.includes(',')
            ? base64Data.split(',')[1]
            : base64Data;
          buffer = Buffer.from(cleanBase64, 'base64');
        }

        const rawExtHeader = String(req.headers['x-file-ext'] || '')
          .trim()
          .toLowerCase()
          .replace(/^\./, '');
        const ext =
          ALLOWED_MIME_EXTENSIONS[mimeType] ||
          ALLOWED_EXT_FALLBACK[rawExtHeader];
        if (!ext) {
          res.status(400).json({
            ok: false,
            error:
              'Unsupported file format. Allowed: JPG, PNG, WEBP, GIF, AVIF, MP4, WEBM, MOV, M4V.',
          });
          return;
        }

        if (buffer.length === 0 || buffer.length > 35 * 1024 * 1024) {
          res.status(400).json({ ok: false, error: 'File exceeds 35 MB size limit.' });
          return;
        }

        await ensureDataDir();
        const safeName = `media_${Date.now()}_${crypto.randomBytes(6).toString('hex')}.${ext}`;
        const resolvedPath = path.resolve(UPLOAD_DIR, safeName);
        if (!resolvedPath.startsWith(UPLOAD_DIR + path.sep)) {
          res.status(400).json({ ok: false, error: 'Invalid upload path.' });
          return;
        }

        await fs.writeFile(resolvedPath, buffer);
        res.status(201).json({ ok: true, url: `/uploads/${safeName}` });
      } catch {
        res.status(500).json({ ok: false, error: 'Upload failed.' });
      }
    }
  );

  // Safe uploaded media delivery
  app.get('/uploads/:filename', async (req: Request, res: Response) => {
    const rawName = req.params.filename || '';
    if (!/^[a-zA-Z0-9_.-]+$/.test(rawName)) {
      res.status(400).end();
      return;
    }
    const resolvedPath = path.resolve(UPLOAD_DIR, rawName);
    if (!resolvedPath.startsWith(UPLOAD_DIR + path.sep)) {
      res.status(403).end();
      return;
    }
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.sendFile(resolvedPath, (err) => {
      if (err && !res.headersSent) {
        res.status(404).end();
      }
    });
  });

  // Public contact enquiry submission
  app.post('/api/enquiries', async (req: Request, res: Response) => {
    try {
      const body = req.body as Record<string, unknown>;
      const fullName = typeof body.fullName === 'string' ? body.fullName.trim() : '';
      const rawMobile = typeof body.mobile === 'string' ? body.mobile : '';
      const mobile = rawMobile.replace(/\D/g, '');
      const email = typeof body.email === 'string' ? body.email.trim() : '';
      const course = typeof body.course === 'string' ? body.course.trim() : '';
      const message = typeof body.message === 'string' ? body.message.trim() : '';

      if (fullName.length < 2 || fullName.length > 100) {
        res.status(400).json({ ok: false, error: 'Please enter a valid full name.' });
        return;
      }

      if (!/^[6-9]\d{9}$/.test(mobile)) {
        res.status(400).json({
          ok: false,
          error: 'Please enter a valid 10-digit Indian mobile number.',
        });
        return;
      }

      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        res.status(400).json({ ok: false, error: 'Please enter a valid email address.' });
        return;
      }

      if (course.length < 2 || course.length > 120) {
        res.status(400).json({ ok: false, error: 'Please select a valid fitness course.' });
        return;
      }

      if (message.length > 1000) {
        res.status(400).json({
          ok: false,
          error: 'Message must be 1000 characters or fewer.',
        });
        return;
      }

      await ensureDataDir();
      const existing = await readJsonFile<EnquiryRecord[]>(ENQUIRIES_FILE, []);
      const record: EnquiryRecord = {
        id: `FC-${Date.now().toString(36).toUpperCase()}`,
        fullName,
        mobile,
        email,
        course,
        message,
        createdAt: new Date().toISOString(),
      };
      existing.push(record);
      await fs.writeFile(ENQUIRIES_FILE, JSON.stringify(existing, null, 2), 'utf8');

      res.status(201).json({
        ok: true,
        id: record.id,
        createdAt: record.createdAt,
      });
    } catch {
      res.status(500).json({
        ok: false,
        error: 'Unable to save your enquiry right now. Please call 9857458596.',
      });
    }
  });

  // Protected Enquiries List & Delete
  app.get('/api/admin/enquiries', requireAdminAuth, async (_req: Request, res: Response) => {
    const list = await readJsonFile<EnquiryRecord[]>(ENQUIRIES_FILE, []);
    res.json({ ok: true, enquiries: [...list].reverse() });
  });

  app.delete('/api/admin/enquiries/:id', requireAdminAuth, async (req: Request, res: Response) => {
    const targetId = req.params.id;
    const list = await readJsonFile<EnquiryRecord[]>(ENQUIRIES_FILE, []);
    const filtered = list.filter((item) => item.id !== targetId);
    await ensureDataDir();
    await fs.writeFile(ENQUIRIES_FILE, JSON.stringify(filtered, null, 2), 'utf8');
    res.json({ ok: true });
  });

  // Public Gym Timings Read
  app.get('/api/timings', async (_req: Request, res: Response) => {
    const timings = await readJsonFile<GymTimings>(TIMINGS_FILE, DEFAULT_TIMINGS);
    res.json({ ok: true, timings });
  });

  // Protected Gym Timings Update
  app.put('/api/timings', requireAdminAuth, async (req: Request, res: Response) => {
    try {
      const body = req.body as Record<string, unknown>;
      const timings: GymTimings = {
        weekdaysOpen: typeof body.weekdaysOpen === 'string' ? body.weekdaysOpen.trim().slice(0, 40) : '',
        weekdaysClose: typeof body.weekdaysClose === 'string' ? body.weekdaysClose.trim().slice(0, 40) : '',
        sundayOpen: typeof body.sundayOpen === 'string' ? body.sundayOpen.trim().slice(0, 40) : '',
        sundayClose: typeof body.sundayClose === 'string' ? body.sundayClose.trim().slice(0, 40) : '',
      };
      await ensureDataDir();
      await fs.writeFile(TIMINGS_FILE, JSON.stringify(timings, null, 2), 'utf8');
      res.json({ ok: true, timings });
    } catch {
      res.status(500).json({ ok: false, error: 'Failed to save gym timings.' });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Fitness Club server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
