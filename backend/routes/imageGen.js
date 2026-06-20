/**
 * SERVO Image Generation API
 * HuggingFace Router API only — 3 models, 3 retries each.
 * Saves image to workspace/images/, serves via express.static.
 */

import { Router } from 'express';
import { writeFileSync } from 'fs';
import { join } from 'path';

const router = Router();

const HF_TOKEN = process.env.HF_TOKEN || process.env.VITE_HF_API_TOKEN || '';
const WORKSPACE_IMAGES = join(process.cwd(), 'workspace', 'images');

// HuggingFace models in priority order (same as brixam)
const HF_MODELS = [
  { name: 'black-forest-labs/FLUX.1-schnell', label: 'FLUX.1-schnell' },
  { name: 'stabilityai/stable-diffusion-xl-base-1.0', label: 'SDXL' },
  { name: 'stabilityai/stable-diffusion-3.5-large-turbo', label: 'SD3.5-turbo' },
];

const RETRY_DELAYS = [3000, 6000, 10000];
const HF_TIMEOUT = 90000;
const MIN_IMAGE_BYTES = 1000;

function delay(ms) {
  return new Promise(r => setTimeout(r, ms));
}

function generateFilename() {
  return `img-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.png`;
}

function isRetryable(errMessage) {
  if (!errMessage) return false;
  const lower = errMessage.toLowerCase();
  return lower.includes('rate limit') || lower.includes('too many')
    || lower.includes('429') || lower.includes('503') || lower.includes('loading')
    || lower.includes('timeout') || lower.includes('abort') || lower.includes('fetch')
    || lower.includes('depleted') || lower.includes('402');
}

/**
 * Try HuggingFace router API with model fallback chain.
 * Returns { buffer, model } or null if all fail.
 */
async function tryHuggingFace(prompt) {
  if (!HF_TOKEN) {
    console.warn('[HF] No token set — cannot generate images');
    return null;
  }

  for (const model of HF_MODELS) {
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        console.log(`[HF] Trying ${model.label} (attempt ${attempt + 1})...`);

        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), HF_TIMEOUT);

        const response = await fetch(
          `https://router.huggingface.co/hf-inference/models/${model.name}`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${HF_TOKEN}`,
            },
            body: JSON.stringify({ inputs: prompt }),
            signal: controller.signal,
          }
        );
        clearTimeout(timeout);

        // Credits exhausted — skip to next model
        if (response.status === 402) {
          console.warn(`[HF] ${model.label}: Credits exhausted (402), trying next model`);
          break;
        }

        // Rate limited or model loading — retry
        if (response.status === 429 || response.status === 503) {
          const retrySec = RETRY_DELAYS[attempt] / 1000;
          console.warn(`[HF] ${model.label}: ${response.status}, retrying in ${retrySec}s...`);
          await delay(RETRY_DELAYS[attempt]);
          continue;
        }

        if (!response.ok) {
          const body = await response.text().catch(() => '');
          if (isRetryable(body)) {
            await delay(RETRY_DELAYS[attempt]);
            continue;
          }
          console.warn(`[HF] ${model.label}: HTTP ${response.status}`);
          break;
        }

        // Validate content type
        const contentType = response.headers.get('content-type') || '';
        if (!contentType.startsWith('image/')) {
          console.warn(`[HF] ${model.label}: Response is not an image (${contentType})`);
          break;
        }

        const buffer = Buffer.from(await response.arrayBuffer());

        // Validate size
        if (buffer.length < MIN_IMAGE_BYTES) {
          console.warn(`[HF] ${model.label}: Image too small (${buffer.length} bytes)`);
          break;
        }

        console.log(`[HF] ${model.label}: Success! (${buffer.length} bytes)`);
        return { buffer, model: model.label };

      } catch (err) {
        console.warn(`[HF] ${model.label} attempt ${attempt + 1} error:`, err.message);
        if (isRetryable(err.message)) {
          await delay(RETRY_DELAYS[attempt]);
          continue;
        }
        break;
      }
    }

    // Pause between models
    await delay(2000);
  }

  return null;
}

// POST /api/image-gen
router.post('/', async (req, res) => {
  const { prompt } = req.body;
  if (!prompt || typeof prompt !== 'string') {
    return res.status(400).json({ error: 'Missing or invalid "prompt" in request body.' });
  }

  const enrichedPrompt = `a beautiful, appetizing photograph of ${prompt}, professional food photography, warm lighting, overhead shot, clean white plate, vibrant fresh colors, realistic`;

  const result = await tryHuggingFace(enrichedPrompt);

  if (!result) {
    return res.status(503).json({ error: 'Image generation is temporarily unavailable. Please check that your HuggingFace token has credits.' });
  }

  // Save image to disk
  const filename = generateFilename();
  const filepath = join(WORKSPACE_IMAGES, filename);
  writeFileSync(filepath, result.buffer);

  const imageUrl = `/workspace/images/${filename}`;

  console.log(`[SERVO Image] Generated via ${result.model} → ${filename}`);
  res.json({ imageUrl, model: result.model });
});

export default router;
