import 'dotenv/config';
import dns from 'node:dns';
import express from 'express';
import cors from 'cors';
import { createClient } from '@supabase/supabase-js';
import { createApiRouter } from './routes/api.js';

dns.setDefaultResultOrder('ipv4first');

const PORT = process.env.PORT || 5000;
const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY;

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  console.error('Missing SUPABASE_URL or SUPABASE_ANON_KEY in backend/.env');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const app = express();
app.use(cors());
app.use(express.json({ limit: '5mb' }));

app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'GeoPulse Chennai Flood Intelligence API',
    navic_datum: 'IRNSS / WGS84-Aligned',
  });
});

app.use('/api', createApiRouter(supabase));

app.listen(PORT, () => {
  console.log(`GeoPulse Backend listening on http://localhost:${PORT}`);
});
