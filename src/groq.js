import Groq from 'groq-sdk';
import { getFallbackQuotes } from './fallback.js';

// Default to a current Groq production model. `llama-3.3-70b-versatile` was
// deprecated on the free/dev tier (June 2026), so we use the recommended
// replacement and let it be overridden via env without touching code.
const MODEL = process.env.GROQ_MODEL || 'openai/gpt-oss-120b';

function buildSystemPrompt() {
  return [
    "You are a gifted writer who turns a person's raw feelings into short,",
    'original, shareable quotes for social media (WhatsApp statuses and',
    'Instagram stories).',
    '',
    'Rules:',
    '- Write ORIGINAL lines. Do not quote famous people or copyrighted text.',
    '- Each quote must be self-contained and ideally under 140 characters so it',
    '  fits comfortably in a status or story.',
    '- Speak directly and warmly to the person. Match the requested tone.',
    '- Tasteful, relevant emoji are welcome (0-2 per quote), never spammy.',
    '- For Instagram, also suggest 2-4 short, lowercase, relevant hashtags per',
    '  quote. For WhatsApp, return an empty hashtags array.',
    '- No numbering, no surrounding quotation marks, no commentary.',
    '',
    'Respond with ONLY a JSON object of this exact shape:',
    '{ "quotes": [ { "text": string, "hashtags": string[] } ] }',
  ].join('\n');
}

function buildUserPrompt({ feeling, tone, platform, count }) {
  return [
    `The person is feeling: "${feeling}"`,
    `Desired tone: ${tone}`,
    `Target platform: ${platform}`,
    `Write exactly ${count} distinct quotes that capture and gently respond to`,
    'this feeling. Vary the angle of each one.',
  ].join('\n');
}

// Pull a clean { quotes: [...] } object out of the model response, tolerating
// stray code fences or prose around the JSON.
function parseQuotes(raw) {
  if (!raw || typeof raw !== 'string') return null;
  let text = raw.trim();

  // Strip ```json ... ``` fences if the model added them.
  const fence = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fence) text = fence[1].trim();

  // Fall back to the outermost {...} if there is leading/trailing prose.
  if (!text.startsWith('{')) {
    const start = text.indexOf('{');
    const end = text.lastIndexOf('}');
    if (start !== -1 && end > start) text = text.slice(start, end + 1);
  }

  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch {
    return null;
  }

  const list = Array.isArray(parsed) ? parsed : parsed.quotes;
  if (!Array.isArray(list)) return null;

  return list
    .map((item) => {
      const quoteText = typeof item === 'string' ? item : item?.text;
      if (!quoteText || typeof quoteText !== 'string') return null;
      const hashtags = Array.isArray(item?.hashtags)
        ? item.hashtags
            .filter((h) => typeof h === 'string')
            .map((h) => (h.startsWith('#') ? h : `#${h}`))
            .slice(0, 4)
        : [];
      return { text: quoteText.trim(), hashtags };
    })
    .filter(Boolean);
}

// Generates quotes for a feeling. Always resolves to a usable result:
// falls back to built-in quotes if the key is missing or the request fails.
export async function generateQuotes({ feeling, tone, platform, count }) {
  if (!process.env.GROQ_API_KEY) {
    return {
      quotes: getFallbackQuotes(count),
      source: 'fallback',
      notice: 'GROQ_API_KEY is not set, so these are built-in sample quotes.',
    };
  }

  try {
    const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
    const completion = await groq.chat.completions.create({
      model: MODEL,
      temperature: 0.9,
      max_completion_tokens: 800,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: buildSystemPrompt() },
        { role: 'user', content: buildUserPrompt({ feeling, tone, platform, count }) },
      ],
    });

    const raw = completion.choices?.[0]?.message?.content;
    const quotes = parseQuotes(raw);

    if (!quotes || quotes.length === 0) {
      return {
        quotes: getFallbackQuotes(count),
        source: 'fallback',
        notice: 'The model returned an unexpected response, so sample quotes are shown.',
      };
    }

    return { quotes: quotes.slice(0, count), source: 'groq', model: MODEL };
  } catch (err) {
    console.error('Groq request failed:', err);
    return {
      quotes: getFallbackQuotes(count),
      source: 'fallback',
      notice: 'Could not reach the quote service, so sample quotes are shown.',
    };
  }
}
