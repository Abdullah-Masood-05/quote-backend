<p align="center">
  <img src="assets/logo.svg" alt="Feelings Quote Backend" width="116" height="116" />
</p>

<h1 align="center">Feelings Quote Backend</h1>

<p align="center">Bun + Hono API that turns feelings into shareable quotes using Groq.</p>

<p align="center">
  <img alt="Bun" src="https://img.shields.io/badge/Bun-1.x-000000?logo=bun&logoColor=white" />
  <img alt="Hono" src="https://img.shields.io/badge/Hono-4-E36002?logo=hono&logoColor=white" />
  <img alt="Groq" src="https://img.shields.io/badge/Groq-LLM-F55036" />
</p>

A small [Bun](https://bun.sh) + [Hono](https://hono.dev) API that turns a
person's feelings into short, original, shareable quotes for **WhatsApp Status**
and **Instagram Stories**. Quotes are generated with [Groq](https://groq.com).

This is the backend for the [`vibequotes`](https://github.com/Abdullah-Masood-05/vibequotes)
frontend, kept as its own repo.

## Requirements

- [Bun](https://bun.sh) 1.x
- A Groq API key (free): https://console.groq.com/keys

## Setup

```bash
bun install
cp .env.example .env   # then paste your GROQ_API_KEY into .env
```

> Without a `GROQ_API_KEY`, the API still works — it returns built-in sample
> quotes so the app never hard-fails.

## Run

```bash
bun run dev     # hot-reload on http://localhost:3001
# or
bun run start   # plain start
```

## Environment

| Variable         | Default               | Description                                   |
| ---------------- | --------------------- | --------------------------------------------- |
| `GROQ_API_KEY`   | _(none)_              | Groq API key. If unset, fallback quotes used. |
| `GROQ_MODEL`     | `openai/gpt-oss-120b` | Groq chat model to use.                       |
| `PORT`           | `3001`                | Port to listen on.                            |
| `ALLOWED_ORIGIN` | `*`                   | Comma-separated CORS origins.                 |

## API

### `POST /api/quotes`

Request body:

```json
{
  "feeling": "anxious about my exam tomorrow but trying to stay hopeful",
  "tone": "uplifting",
  "platform": "instagram",
  "count": 3
}
```

- `feeling` _(required)_ — free text, up to 500 chars.
- `tone` — one of `uplifting`, `motivational`, `calm`, `romantic`, `reflective`, `grateful`, `funny`. Defaults to `uplifting`.
- `platform` — `whatsapp` or `instagram`. Defaults to `whatsapp`. Instagram responses include hashtags.
- `count` — 1–6. Defaults to 3.

Response:

```json
{
  "quotes": [
    { "text": "Tomorrow you'll prove to yourself how strong today made you. 💫", "hashtags": ["#examseason", "#youvegotthis"] }
  ],
  "source": "groq",
  "model": "openai/gpt-oss-120b"
}
```

`source` is `"groq"` for model-generated quotes or `"fallback"` for built-in
samples (with an extra `notice` field explaining why).

### `GET /health`

Returns `{ "ok": true }`.
