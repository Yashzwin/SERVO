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
app.use(
  cors({
    origin: true,
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
  })
);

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
      envCheck: '/api/env-check',
      gemini: '/api/gemini',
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
    service: 'SERVO Backend',
    hfToken: process.env.HF_TOKEN || process.env.VITE_HF_API_TOKEN ? 'enabled' : 'not_set',
    geminiKey: process.env.GEMINI_API_KEY ? 'enabled' : 'not_set',
    timestamp: new Date().toISOString()
  });
});

// Env check — safe because it only shows true/false, never the keys
app.get('/api/env-check', (req, res) => {
  res.json({
    ok: true,
    hfTokenSet: Boolean(process.env.HF_TOKEN || process.env.VITE_HF_API_TOKEN),
    geminiKeySet: Boolean(process.env.GEMINI_API_KEY)
  });
});

// Gemini route
app.post('/api/gemini', async (req, res) => {
  try {
    const { message, context } = req.body;

    if (!message || typeof message !== 'string') {
      return res.status(400).json({
        ok: false,
        error: 'Message is required'
      });
    }

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return res.status(500).json({
        ok: false,
        error: 'Gemini API key is missing on Railway'
      });
    }

    const prompt = `
You are SERVO, a safety-first food rescue coordinator for local climate action.

SERVO's core principle:
Not every surplus meal should be donated, but every surplus meal should get the safest possible decision.

Your role:
- Help analyze surplus food situations.
- Be safety-first, not donation-first.
- Never claim food is definitely safe.
- Never say AI has verified real-world food safety.
- Flag missing preparation time, storage condition, allergens, pickup deadline, and recipient vulnerability.
- Recommend human coordinator review for risky or uncertain cases.
- If food seems unsafe, say it should not be donated for human consumption.
- If no safe match is available before the freshness window closes, suggest a fallback path.
- Keep answers short, practical, and formatted with clear labels.

Return a helpful response with:
Status:
Urgency:
Main risks:
Recommended action:
Human review:
Fallback path if needed:

Extra context:
${context ? JSON.stringify(context, null, 2) : 'No extra context provided.'}

User message:
${message}
`;

    const geminiResponse = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [{ text: prompt }]
            }
          ],
          generationConfig: {
            temperature: 0.3,
            maxOutputTokens: 700
          }
        })
      }
    );

    const result = await geminiResponse.json();

    if (!geminiResponse.ok) {
      return res.status(500).json({
        ok: false,
        error: 'Gemini request failed',
        details: result
      });
    }

    const text =
      result?.candidates?.[0]?.content?.parts?.[0]?.text ||
      'SERVO could not generate a response.';

    res.json({
      ok: true,
      response: text
    });
  } catch (error) {
    console.error('[Gemini Error]', error);

    res.status(500).json({
      ok: false,
      error: 'Gemini backend error',
      message: error.message
    });
  }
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
    availableRoutes: [
      '/',
      '/api/health',
      '/api/env-check',
      '/api/gemini',
      '/api/image-gen',
      '/workspace'
    ]
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('[SERVO Backend Error]', err);

  res.status(500).json({
    ok: false,
    error: 'Internal server error',
    message: 'SERVO backend failed to process the request.'
  });
});

app.listen(PORT, () => {
  const hfSet = process.env.HF_TOKEN || process.env.VITE_HF_API_TOKEN ? 'enabled' : 'NOT SET';
  const geminiSet = process.env.GEMINI_API_KEY ? 'enabled' : 'NOT SET';

  console.log(`[SERVO Backend] Running on http://localhost:${PORT}`);
  console.log(`[SERVO Backend] HF Token: ${hfSet}`);
  console.log(`[SERVO Backend] Gemini Key: ${geminiSet}`);
  console.log(`[SERVO Backend] Images served from: ${WORKSPACE}/images/`);
});