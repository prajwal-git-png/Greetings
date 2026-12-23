import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { GoogleGenAI } from '@google/genai';

const app = express();
const PORT = Number(process.env.PORT || 3000);
const isProd = process.env.NODE_ENV === 'production';

app.set('trust proxy', 1);
app.use(express.json({ limit: '64kb' }));

// Simple in-memory per-IP rate limiter for /api/compose
const rateMap = new Map<string, { count: number; resetAt: number }>();
function checkRateLimit(ip: string, maxRequests = 20, windowMs = 60_000): boolean {
  const now = Date.now();
  const entry = rateMap.get(ip);
  if (!entry || entry.resetAt <= now) {
    rateMap.set(ip, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= maxRequests) return false;
  entry.count += 1;
  return true;
}

const VALID_OCCASIONS = new Set([
  'love',
  'friendship',
  'wedding',
  'anniversary',
  'birthday',
  'memorial',
  'new_baby',
  'graduation',
  'thank_you',
  'get_well',
  'festival',
  'custom',
]);
const VALID_TONES = new Set(['heartfelt', 'playful', 'poetic', 'formal']);
const VALID_FESTIVALS = new Set(['christmas', 'new_year', 'diwali', 'eid']);

function cleanStr(val: unknown, max: number): string {
  if (typeof val !== 'string') return '';
  return val
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, max);
}

const geminiKey = process.env.GEMINI_API_KEY?.trim();
const ai = geminiKey
  ? new GoogleGenAI({
      apiKey: geminiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    })
  : null;

app.post('/api/compose', async (req, res) => {
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  if (!checkRateLimit(ip)) {
    res.status(429).json({ ok: false, error: 'Too many requests. Please pause a moment.' });
    return;
  }

  const body = req.body as Record<string, unknown> | undefined;
  const occasion = cleanStr(body?.occasion, 30);
  const tone = cleanStr(body?.tone, 20);
  const recipientName = cleanStr(body?.recipientName, 60);
  const senderName = cleanStr(body?.senderName, 60);
  const memory = cleanStr(body?.memory, 320);
  const relationship = cleanStr(body?.relationship, 40);
  const festivalType = cleanStr(body?.festivalType, 20);
  const ageRaw = body?.ageOrYears;
  const ageOrYears =
    typeof ageRaw === 'number' && Number.isFinite(ageRaw) && ageRaw >= 0 && ageRaw <= 150
      ? Math.floor(ageRaw)
      : undefined;

  if (!VALID_OCCASIONS.has(occasion) || !VALID_TONES.has(tone) || !recipientName || !senderName) {
    res.status(400).json({ ok: false, error: 'Invalid greeting details.' });
    return;
  }

  if (!ai) {
    res.status(200).json({ ok: false, fallback: true });
    return;
  }

  const safeFestival = VALID_FESTIVALS.has(festivalType) ? festivalType : undefined;
  const isMemorial = occasion === 'memorial';

  const systemInstruction = [
    'You are Velora, a refined literary greeting writer.',
    'Write 100% original prose only—never quote song lyrics, published poems, or clichés.',
    'Keep the letter between 85 and 140 words in 2 to 3 natural paragraphs separated by blank lines.',
    'Use natural grammar weaving in the recipient name, sender name, relationship, memory, and milestone number when provided.',
    isMemorial
      ? 'CRITICAL: This is a memorial remembrance card. Maintain deeply serene, gentle, dignified language. Absolutely zero upbeat, playful, celebratory, or party language.'
      : `Write in a ${tone} tone that feels warm, tactile, and bespoke.`,
    'Return plain text only (no markdown, no asterisks, no emojis).',
  ].join(' ');

  const promptLines = [
    `Occasion: ${occasion.replace('_', ' ')}${safeFestival ? ` (${safeFestival.replace('_', ' ')})` : ''}`,
    `Recipient: ${recipientName}`,
    `Sender: ${senderName}`,
    `Tone: ${isMemorial ? 'gentle and solemn' : tone}`,
    relationship ? `Relationship: ${relationship}` : '',
    ageOrYears ? `Milestone number: ${ageOrYears}` : '',
    memory ? `Shared memory or note to weave in naturally: ${memory}` : '',
  ].filter(Boolean);

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 9000);

    const interaction = await Promise.race([
      ai.interactions.create({
        model: 'gemini-helium',
        input: promptLines.join('\n'),
        system_instruction: systemInstruction,
        generation_config: { thinking_level: 'low' },
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              headline: { type: 'string', description: 'Short elegant headline (max 8 words).' },
              letter: { type: 'string', description: 'Original 85-140 word letter with blank lines between paragraphs.' },
              quote: { type: 'string', description: 'One original poetic sentence (max 24 words).' },
              signOff: { type: 'string', description: 'Warm closing line including the sender name.' },
              wishes: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    title: { type: 'string', description: '2-3 word wish title.' },
                    body: { type: 'string', description: 'One graceful wish sentence (max 16 words).' },
                  },
                  required: ['title', 'body'],
                },
                description: 'Exactly 3 distinct wishes.',
              },
            },
            required: ['headline', 'letter', 'quote', 'signOff', 'wishes'],
          },
        },
      }),
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error('compose_timeout')), 9000)
      ),
    ]).finally(() => clearTimeout(timeout));

    const rawText = interaction.output_text?.trim();
    if (!rawText) {
      res.status(200).json({ ok: false, fallback: true });
      return;
    }

    const parsed = JSON.parse(rawText) as {
      headline?: unknown;
      letter?: unknown;
      quote?: unknown;
      signOff?: unknown;
      wishes?: Array<{ title?: unknown; body?: unknown }>;
    };

    const headline = cleanStr(parsed.headline, 120);
    const letter = cleanStr(parsed.letter, 2200);
    const quote = cleanStr(parsed.quote, 240);
    const signOff = cleanStr(parsed.signOff, 110);
    const wishesRaw = Array.isArray(parsed.wishes) ? parsed.wishes.slice(0, 3) : [];
    const wishes = wishesRaw.map((w) => ({
      title: cleanStr(w?.title, 50),
      body: cleanStr(w?.body, 200),
    }));

    if (!headline || letter.length < 30 || !quote || !signOff || wishes.length !== 3) {
      res.status(200).json({ ok: false, fallback: true });
      return;
    }

    res.status(200).json({
      ok: true,
      copy: { headline, letter, quote, signOff, wishes, source: 'ai' },
    });
  } catch {
    res.status(200).json({ ok: false, fallback: true });
  }
});

// Health endpoint
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

async function startServer() {
  if (!isProd) {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.resolve(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Not found');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Velora server listening on http://localhost:${PORT}`);
  });
}

startServer();
