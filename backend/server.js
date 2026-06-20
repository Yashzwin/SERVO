import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { join } from 'path';
import { existsSync, mkdirSync } from 'fs';
import imageGenRouter from './routes/imageGen.js';

const PORT = process.env.PORT || 8787;
const WORKSPACE = join(process.cwd(), 'workspace');

// Ensure workspace directory exists
if (!existsSync(WORKSPACE)) mkdirSync(WORKSPACE, { recursive: true });
if (!existsSync(join(WORKSPACE, 'images'))) mkdirSync(join(WORKSPACE, 'images'), { recursive: true });

const app = express();

// CORS — allow Vite dev server (and any origin)
app.use(cors());

// JSON parsing
app.use(express.json());

// Serve generated images statically
app.use('/workspace', express.static(WORKSPACE));

// Image generation API route
app.use('/api/image-gen', imageGenRouter);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'SERVO Image Generation', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  const hfSet = (process.env.HF_TOKEN || process.env.VITE_HF_API_TOKEN) ? 'enabled' : 'NOT SET';
  console.log(`[SERVO Image Server] Running on http://localhost:${PORT}`);
  console.log(`[SERVO Image Server] HF Token: ${hfSet}`);
  console.log(`[SERVO Image Server] Images served from: ${WORKSPACE}/images/`);
});
