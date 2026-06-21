/**
 * SERVO Image Generation — Cloudflare Pages Function
 * HuggingFace Router API with 3-model fallback chain.
 * Returns image as base64 data URL (no filesystem needed).
 */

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

function isRetryable(msg) {
  if (!msg) return false;
  const lower = msg.toLowerCase();
  return lower.includes('rate limit') || lower.includes('too many')
    || lower.includes('429') || lower.includes('503') || lower.includes('loading')
    || lower.includes('timeout') || lower.includes('abort') || lower.includes('fetch')
    || lower.includes('depleted') || lower.includes('402');
}

async function tryHuggingFace(prompt, token) {
  for (const model of HF_MODELS) {
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), HF_TIMEOUT);

        const response = await fetch(
          `https://router.huggingface.co/hf-inference/models/${model.name}`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`,
            },
            body: JSON.stringify({ inputs: prompt }),
            signal: controller.signal,
          }
        );
        clearTimeout(timeout);

        if (response.status === 402) break; // Credits exhausted, try next model

        if (response.status === 429 || response.status === 503) {
          await delay(RETRY_DELAYS[attempt]);
          continue;
        }

        if (!response.ok) {
          const body = await response.text().catch(() => '');
          if (isRetryable(body)) {
            await delay(RETRY_DELAYS[attempt]);
            continue;
          }
          break;
        }

        const contentType = response.headers.get('content-type') || '';
        if (!contentType.startsWith('image/')) break;

        const arrayBuf = await response.arrayBuffer();
        if (arrayBuf.byteLength < MIN_IMAGE_BYTES) break;

        // Convert to base64 data URL
        const bytes = new Uint8Array(arrayBuf);
        let binary = '';
        for (let i = 0; i < bytes.length; i++) {
          binary += String.fromCharCode(bytes[i]);
        }
        const base64 = btoa(binary);
        const dataUrl = `data:${contentType};base64,${base64}`;

        return { imageUrl: dataUrl, model: model.label };
      } catch (err) {
        if (isRetryable(err.message)) {
          await delay(RETRY_DELAYS[attempt]);
          continue;
        }
        break;
      }
    }
    await delay(2000); // Pause between models
  }
  return null;
}

export async function onRequestPost(context) {
  const { request, env } = context;

  // CORS headers
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  };

  try {
    const body = await request.json();
    const { prompt } = body;

    if (!prompt || typeof prompt !== 'string') {
      return new Response(
        JSON.stringify({ error: 'Missing or invalid "prompt" in request body.' }),
        { status: 400, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
      );
    }

    const token = env.HF_TOKEN;
    if (!token) {
      return new Response(
        JSON.stringify({ error: 'HuggingFace token not configured. Set HF_TOKEN in Cloudflare dashboard.' }),
        { status: 503, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
      );
    }

    const enrichedPrompt = `a beautiful, appetizing photograph of ${prompt}, professional food photography, warm lighting, overhead shot, clean white plate, vibrant fresh colors, realistic`;

    const result = await tryHuggingFace(enrichedPrompt, token);

    if (!result) {
      return new Response(
        JSON.stringify({ error: 'Image generation is temporarily unavailable. Check HuggingFace token credits.' }),
        { status: 503, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
      );
    }

    return new Response(
      JSON.stringify({ imageUrl: result.imageUrl, model: result.model }),
      { status: 200, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ error: 'Image generation failed', message: err.message }),
      { status: 500, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
    );
  }
}

// Handle CORS preflight
export async function onRequestOptions() {
  return new Response(null, {
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}
