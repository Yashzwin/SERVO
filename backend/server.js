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
if (!existsSync(join(WORKSPACE, 'images'))) {
  mkdirSync(join(WORKSPACE, 'images'), { recursive: true });
}

const app = express();

// CORS
app.use(cors());

// JSON parsing
app.use(express.json({ limit: '10mb' }));

// Root route
app.get('/', (req, res) => {
  res.json({
    ok: true,
    service: 'SERVO Backend',
    message: 'SERVO backend is running',
    routes: {
      health: '/api/health',
      imageGeneration: '/api/image-gen',
      workspace: '/workspace'
    }
  });
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    status: 'healthy',
    service: 'SERVO Image Generation',
    hfToken: process.env.HF_TOKEN || process.env.VITE_HF_API_TOKEN ? 'enabled' : 'not_set',
    timestamp: new Date().toISOString()
  });
});

// Serve generated images statically
app.use('/workspace', express.static(WORKSPACE));

// Image generation API route
app.use('/api/image-gen', imageGenRouter);

// 404 fallback
app.use((req, res) => {
  res.status(404).json({
    ok: false,
    error: 'Route not found',
    path: req.originalUrl,
    availableRoutes: ['/', '/api/health', '/api/image-gen', '/workspace']
  });
});

app.listen(PORT, () => {
  const hfSet = process.env.HF_TOKEN || process.env.VITE_HF_API_TOKEN ? 'enabled' : 'NOT SET';
  console.log(`[SERVO Backend] Running on http://localhost:${PORT}`);
  console.log(`[SERVO Backend] HF Token: ${hfSet}`);
  console.log(`[SERVO Backend] Images served from: ${WORKSPACE}/images/`);
});