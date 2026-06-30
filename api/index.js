// Vercel entry point. Serves the Hono app as an Edge Function.
// vercel.json rewrites every path here, so Hono does the routing.
import { handle } from 'hono/vercel';
import app from '../src/app.js';

export const config = { runtime: 'edge' };

export default handle(app);
