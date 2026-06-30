import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { generateQuotes } from './groq.js';

const MAX_FEELING_LENGTH = 500;
const VALID_TONES = new Set([
  'uplifting',
  'motivational',
  'calm',
  'romantic',
  'reflective',
  'grateful',
  'funny',
]);
const VALID_PLATFORMS = new Set(['whatsapp', 'instagram']);

const app = new Hono();

// CORS: allow the frontend origin. Defaults to "*" for easy local dev;
// set ALLOWED_ORIGIN (comma-separated) to lock it down in production.
const allowed = process.env.ALLOWED_ORIGIN?.split(',')
  .map((s) => s.trim())
  .filter(Boolean);
app.use('/*', cors({ origin: allowed?.length ? allowed : '*' }));

app.get('/', (c) =>
  c.json({ name: 'feelings-quote-backend', status: 'ok', endpoint: 'POST /api/quotes' }),
);

app.get('/health', (c) => c.json({ ok: true }));

app.post('/api/quotes', async (c) => {
  let body;
  try {
    body = await c.req.json();
  } catch {
    return c.json({ error: 'Invalid JSON body.' }, 400);
  }

  const feeling = String(body?.feeling ?? '')
    .trim()
    .slice(0, MAX_FEELING_LENGTH);
  if (!feeling) {
    return c.json({ error: 'Please describe how you are feeling.' }, 400);
  }

  const tone = VALID_TONES.has(body?.tone) ? body.tone : 'uplifting';
  const platform = VALID_PLATFORMS.has(body?.platform) ? body.platform : 'whatsapp';
  const count = Math.max(1, Math.min(Number(body?.count) || 3, 6));

  const result = await generateQuotes({ feeling, tone, platform, count });
  return c.json(result);
});

const port = Number(process.env.PORT) || 3001;
console.log(`🟢 Feelings quote backend listening on http://localhost:${port}`);

export default { port, fetch: app.fetch };
