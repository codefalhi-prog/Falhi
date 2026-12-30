import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { type Request, type Response } from 'express';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_BASE64_LENGTH = 11 * 1024 * 1024; // ~8 MB binary
const FIREBASE_CERTS_URL =
  'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';

// Read Firebase projectId from firebase-applet-config.json (public project config)
let firebaseProjectId = '';
try {
  const configPath = path.resolve(__dirname, 'firebase-applet-config.json');
  if (fs.existsSync(configPath)) {
    const rawConfig = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
    if (typeof rawConfig.projectId === 'string') {
      firebaseProjectId = rawConfig.projectId;
    }
  }
} catch {
  // Handled below when verifying tokens
}

// Cache Google public certs for Firebase ID token verification
let cachedCerts: { certs: Record<string, string>; expiresAt: number } | null = null;

async function getFirebaseCerts(): Promise<Record<string, string>> {
  const now = Date.now();
  if (cachedCerts && cachedCerts.expiresAt > now) {
    return cachedCerts.certs;
  }
  const resp = await fetch(FIREBASE_CERTS_URL);
  if (!resp.ok) {
    throw new Error('Failed to fetch auth verification certificates');
  }
  const certs = (await resp.json()) as Record<string, string>;
  const cacheControl = resp.headers.get('cache-control') || '';
  const maxAgeMatch = cacheControl.match(/max-age=(\d+)/);
  const maxAgeMs = maxAgeMatch ? Number(maxAgeMatch[1]) * 1000 : 60 * 60 * 1000;
  cachedCerts = { certs, expiresAt: now + maxAgeMs };
  return certs;
}

function base64UrlDecode(segment: string): Buffer {
  const normalized = segment.replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4);
  return Buffer.from(padded, 'base64');
}

async function verifyFirebaseIdToken(authHeader: string | undefined): Promise<{ uid: string; emailVerified: boolean } | null> {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  const token = authHeader.slice(7).trim();
  const parts = token.split('.');
  if (parts.length !== 3 || !firebaseProjectId) {
    return null;
  }

  try {
    const header = JSON.parse(base64UrlDecode(parts[0]).toString('utf-8')) as { alg?: string; kid?: string };
    if (header.alg !== 'RS256' || !header.kid) {
      return null;
    }

    const payload = JSON.parse(base64UrlDecode(parts[1]).toString('utf-8')) as {
      aud?: string;
      iss?: string;
      sub?: string;
      exp?: number;
      iat?: number;
      email_verified?: boolean;
    };

    const nowSec = Math.floor(Date.now() / 1000);
    const expectedIss = `https://securetoken.google.com/${firebaseProjectId}`;
    if (
      payload.aud !== firebaseProjectId ||
      payload.iss !== expectedIss ||
      !payload.sub ||
      typeof payload.exp !== 'number' ||
      payload.exp < nowSec ||
      typeof payload.iat !== 'number' ||
      payload.iat > nowSec + 300
    ) {
      return null;
    }

    const certs = await getFirebaseCerts();
    const cert = certs[header.kid];
    if (!cert) {
      return null;
    }

    const verifier = crypto.createVerify('RSA-SHA256');
    verifier.update(`${parts[0]}.${parts[1]}`);
    verifier.end();
    const signature = base64UrlDecode(parts[2]);
    const valid = verifier.verify(cert, signature);
    if (!valid) {
      return null;
    }

    return {
      uid: payload.sub,
      emailVerified: payload.email_verified === true,
    };
  } catch {
    return null;
  }
}

// Simple per-user sliding window rate limiter (max 20 extractions per 5 minutes)
const rateBuckets = new Map<string, number[]>();
const RATE_WINDOW_MS = 5 * 60 * 1000;
const RATE_MAX_REQUESTS = 20;

function checkRateLimit(userId: string): boolean {
  const now = Date.now();
  const timestamps = (rateBuckets.get(userId) || []).filter((t) => now - t < RATE_WINDOW_MS);
  if (timestamps.length >= RATE_MAX_REQUESTS) {
    rateBuckets.set(userId, timestamps);
    return false;
  }
  timestamps.push(now);
  rateBuckets.set(userId, timestamps);
  return true;
}

interface ImageInput {
  data: string;
  mimeType: string;
}

function validateImageInput(input: unknown): ImageInput | null {
  if (!input || typeof input !== 'object') return null;
  const candidate = input as Record<string, unknown>;
  const data = typeof candidate.data === 'string' ? candidate.data.trim() : '';
  const mimeType = typeof candidate.mimeType === 'string' ? candidate.mimeType.trim().toLowerCase() : '';
  if (!data || !ALLOWED_MIME_TYPES.has(mimeType)) return null;
  if (data.length > MAX_BASE64_LENGTH) return null;
  if (!/^[A-Za-z0-9+/=]+$/.test(data)) return null;
  return { data, mimeType };
}

function cleanString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[\r\n\t]+/g, ' ').replace(/\s{2,}/g, ' ').trim().slice(0, maxLen);
}

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const EXTRACTION_SCHEMA = {
  type: 'object',
  properties: {
    firstNameFr: {
      type: 'string',
      description: 'First name (Prénom) in Latin/French uppercase exactly as printed on the CNIE.',
    },
    lastNameFr: {
      type: 'string',
      description: 'Family name (Nom) in Latin/French uppercase exactly as printed on the CNIE.',
    },
    firstNameAr: {
      type: 'string',
      description: 'First name (الاسم الشخصي) in Arabic exactly as printed on the CNIE.',
    },
    lastNameAr: {
      type: 'string',
      description: 'Family name (الاسم العائلي) in Arabic exactly as printed on the CNIE.',
    },
    cnie: {
      type: 'string',
      description: 'Moroccan National ID number (e.g. AB123456 or J512345). Uppercase, letters and digits only.',
    },
    cnieExpiry: {
      type: 'string',
      description: 'Expiry date of the CNIE in DD/MM/YYYY format if visible.',
    },
    gender: {
      type: 'string',
      enum: ['M', 'F', ''],
      description: 'Sex: M for Masculin/ذكر, F for Féminin/أنثى. Infer from MRZ line or card field if present.',
    },
    birthDate: {
      type: 'string',
      description: 'Date of birth in DD/MM/YYYY format.',
    },
    birthPlaceFr: {
      type: 'string',
      description: 'Place of birth in French/Latin letters.',
    },
    birthPlaceAr: {
      type: 'string',
      description: 'Place of birth in Arabic.',
    },
    addressFr: {
      type: 'string',
      description: 'Full residential address in French/Latin letters (usually on the back of the Moroccan CNIE). If only Arabic is visible, transliterate accurately to French.',
    },
    addressAr: {
      type: 'string',
      description: 'Full residential address in Arabic (usually on the back of the Moroccan CNIE).',
    },
    professionFr: {
      type: 'string',
      description: 'Profession in French if visible on any attached document, otherwise empty string.',
    },
    professionAr: {
      type: 'string',
      description: 'Profession in Arabic if visible on any attached document, otherwise empty string.',
    },
    drivingLicenseNumber: {
      type: 'string',
      description: 'Existing driving license number (Permis de conduire) if an old license image was attached, otherwise empty string.',
    },
    phone: {
      type: 'string',
      description: 'Moroccan phone number if visible in any attached note/document, otherwise empty string.',
    },
    cityFr: {
      type: 'string',
      description: 'City extracted from the address in French (e.g. Casablanca, Rabat, Fes, Marrakech, Tanger, Agadir).',
    },
    cityAr: {
      type: 'string',
      description: 'City extracted from the address in Arabic (e.g. الدار البيضاء، الرباط، فاس، مراكش، طنجة، أكادير).',
    },
    warnings: {
      type: 'array',
      items: { type: 'string' },
      description: 'Brief Arabic notes listing any blurry, cropped, or missing fields that the operator should verify manually.',
    },
  },
  required: [
    'firstNameFr',
    'lastNameFr',
    'firstNameAr',
    'lastNameAr',
    'cnie',
    'cnieExpiry',
    'gender',
    'birthDate',
    'birthPlaceFr',
    'birthPlaceAr',
    'addressFr',
    'addressAr',
    'professionFr',
    'professionAr',
    'drivingLicenseNumber',
    'phone',
    'cityFr',
    'cityAr',
    'warnings',
  ],
};

const SYSTEM_INSTRUCTION = `You are a high-precision OCR & document extraction specialist for Moroccan official identity documents:
- Moroccan National Electronic Identity Card (CNIE / البطاقة الوطنية للتعريف الإلكترونية), both 2008 generation and 2020 generation (front and back sides).
- Moroccan Driving License (Permis de conduire / رخصة السياقة).
- Handwritten or printed notes containing phone numbers or profession.

Extraction accuracy rules:
1. Extract every single visible Latin/French and Arabic field verbatim without guessing missing digits.
2. On the Moroccan CNIE back side, read the MRZ (Machine Readable Zone) lines starting with "I<MAR" or "IDMAR" to double-check the CNIE number, birth date (YYMMDD), gender (M/F), expiry date (YYMMDD), and Latin surname/given name spelling. Cross-check against the front side!
3. Convert all dates strictly to DD/MM/YYYY format.
4. For the Moroccan CNIE address (on the back side), extract the full Arabic address AND accurately write/transliterate the corresponding French address (keeping street numbers, Hay, Imm, Apt, N°, city). If French is printed directly, copy it verbatim.
5. For birth place, extract both Arabic and French versions. If only one language appears on the card, accurately provide the standard official Moroccan French/Arabic equivalent for the other.
6. Format the CNIE number strictly as uppercase letters and digits without spaces (e.g. "BK612345").
7. If a field is NOT visible in any provided image, return an empty string "" and do NOT fabricate data.
8. Add concise Arabic warnings inside "warnings" ONLY for fields that are blurry, obscured, missing (e.g. if the back side with the address wasn't provided), or where OCR confidence is reduced.`;

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '25mb' }));

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ ok: true });
});

app.post('/api/extract-cnie', async (req: Request, res: Response) => {
  if (!process.env.GEMINI_API_KEY) {
    res.status(500).json({ error: 'مفتاح الذكاء الاصطناعي غير مضبوط على الخادم.' });
    return;
  }

  const verifiedUser = await verifyFirebaseIdToken(req.headers.authorization);
  if (!verifiedUser || !verifiedUser.emailVerified) {
    res.status(401).json({ error: 'يرجى تسجيل الدخول بحساب Google مُفعّل لاستخدام المسح الذكي.' });
    return;
  }

  if (!checkRateLimit(verifiedUser.uid)) {
    res.status(429).json({ error: 'تم تجاوز الحد المؤقت لطلبات القراءة. يرجى المحاولة بعد قليل.' });
    return;
  }

  const body = (req.body || {}) as Record<string, unknown>;
  const frontImage = validateImageInput(body.frontImage);
  const backImage = validateImageInput(body.backImage);
  const extraImage = validateImageInput(body.extraImage);

  if (!frontImage && !backImage && !extraImage) {
    res.status(400).json({ error: 'يرجى إرفاق صورة واحدة على الأقل (JPG أو PNG أو WebP) بحجم أقل من 8 ميغابايت.' });
    return;
  }

  const contentBlocks: Array<
    | { type: 'image'; mime_type: string; data: string }
    | { type: 'text'; text: string }
  > = [];

  if (frontImage) {
    contentBlocks.push({
      type: 'text',
      text: 'صورة الوجه الأمامي للبطاقة الوطنية (CNIE Recto):',
    });
    contentBlocks.push({
      type: 'image',
      mime_type: frontImage.mimeType,
      data: frontImage.data,
    });
  }

  if (backImage) {
    contentBlocks.push({
      type: 'text',
      text: 'صورة الوجه الخلفي للبطاقة الوطنية (CNIE Verso) وتحتوي على العنوان ورمز MRZ:',
    });
    contentBlocks.push({
      type: 'image',
      mime_type: backImage.mimeType,
      data: backImage.data,
    });
  }

  if (extraImage) {
    contentBlocks.push({
      type: 'text',
      text: 'وثيقة إضافية (رخصة سياقة قديمة أو ملاحظة رقم هاتف / مهنة):',
    });
    contentBlocks.push({
      type: 'image',
      mime_type: extraImage.mimeType,
      data: extraImage.data,
    });
  }

  contentBlocks.push({
    type: 'text',
    text: 'استخرج جميع البيانات المتوفرة بدقة عالية وفق المخطط المطلوب JSON، وراجع التطابق بين الوجهين ورمز MRZ.',
  });

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction: SYSTEM_INSTRUCTION,
      input: contentBlocks,
      store: false,
      generation_config: {
        thinking_level: 'low',
      },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: EXTRACTION_SCHEMA,
      },
    });

    const rawText = interaction.output_text?.trim();
    if (!rawText) {
      res.status(502).json({ error: 'تعذر استخراج البيانات من الصورة. يرجى التقاط صورة أوضح بدون انعكاس ضوئي.' });
      return;
    }

    const parsed = JSON.parse(rawText) as Record<string, unknown>;
    const rawGender = typeof parsed.gender === 'string' ? parsed.gender.trim().toUpperCase() : '';
    const gender: 'M' | 'F' | '' = rawGender === 'M' || rawGender === 'F' ? rawGender : '';

    const normalized = {
      firstNameFr: cleanString(parsed.firstNameFr, 100).toUpperCase(),
      lastNameFr: cleanString(parsed.lastNameFr, 100).toUpperCase(),
      firstNameAr: cleanString(parsed.firstNameAr, 100),
      lastNameAr: cleanString(parsed.lastNameAr, 100),
      cnie: cleanString(parsed.cnie, 32).replace(/[^A-Za-z0-9\-]/g, '').toUpperCase(),
      cnieExpiry: cleanString(parsed.cnieExpiry, 32),
      gender,
      birthDate: cleanString(parsed.birthDate, 32),
      birthPlaceFr: cleanString(parsed.birthPlaceFr, 150),
      birthPlaceAr: cleanString(parsed.birthPlaceAr, 150),
      addressFr: cleanString(parsed.addressFr, 300),
      addressAr: cleanString(parsed.addressAr, 300),
      professionFr: cleanString(parsed.professionFr, 120),
      professionAr: cleanString(parsed.professionAr, 120),
      drivingLicenseNumber: cleanString(parsed.drivingLicenseNumber, 50),
      phone: cleanString(parsed.phone, 32).replace(/[^0-9+\-\s()]/g, ''),
      cityFr: cleanString(parsed.cityFr, 100),
      cityAr: cleanString(parsed.cityAr, 100),
      warnings: Array.isArray(parsed.warnings)
        ? parsed.warnings
            .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
            .slice(0, 6)
            .map((w) => cleanString(w, 200))
        : [],
    };

    res.json({ data: normalized });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.error('CNIE extraction error:', message);
    if (message.includes('RESOURCE_EXHAUSTED') || message.includes('429')) {
      res.status(429).json({ error: 'تم بلوغ حد استخدام الخدمة مؤقتاً. يرجى المحاولة لاحقاً.' });
      return;
    }
    if (message.includes('API_KEY_INVALID') || message.includes('PERMISSION_DENIED') || message.includes('403')) {
      res.status(502).json({ error: 'يرجى التحقق من مفتاح Gemini API في إعدادات Secrets.' });
      return;
    }
    res.status(502).json({ error: 'حدث خطأ أثناء قراءة الوثيقة. يرجى إعادة المحاولة بصورة أوضح.' });
  }
});

async function startServer() {
  if (!IS_PRODUCTION) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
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
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
