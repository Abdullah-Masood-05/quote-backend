// Local Bun entry point. On Vercel the app is served by api/index.js instead.
import app from './app.js';

const port = Number(process.env.PORT) || 3001;
console.log(`🟢 vibequotes-api listening on http://localhost:${port}`);

export default { port, fetch: app.fetch };
