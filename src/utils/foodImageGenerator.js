/**
 * SERVO Food Image Generator
 * Calls our backend server which uses HuggingFace only.
 */

/**
 * Generate a food image via the backend server.
 * @param {string} foodDescription - e.g. "50 portions of rajma chawal"
 * @returns {Promise<{ imageUrl: string, model: string }>} — always returns a URL from the backend, or throws on failure.
 */
export async function generateFoodImage(foodDescription) {
  console.log(`[SERVO Image] Requesting image for: "${foodDescription}"`);

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 120000);

  const response = await fetch('/api/image-gen', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt: foodDescription }),
    signal: controller.signal,
  });
  clearTimeout(timeout);

  if (!response.ok) {
    const err = await response.json().catch(() => ({ error: 'Image generation failed' }));
    throw new Error(err.error || `HTTP ${response.status}`);
  }

  const data = await response.json();

  if (!data.imageUrl) {
    throw new Error('No image URL returned');
  }

  console.log(`[SERVO Image] Generated via ${data.model}: ${data.imageUrl}`);
  return { imageUrl: data.imageUrl, model: data.model };
}
