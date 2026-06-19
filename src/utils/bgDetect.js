/**
 * bgDetect — Background color detection for liquid glass.
 * Parses both inline styles and computed styles to find
 * the actual background color behind an element.
 */

/**
 * Parse any CSS color string to { r, g, b } or null if transparent.
 */
export function parseRGB(colorStr) {
  if (!colorStr || colorStr === 'transparent' || colorStr === 'rgba(0, 0, 0, 0)') {
    return null;
  }
  const rgbMatch = colorStr.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/);
  if (rgbMatch) return { r: +rgbMatch[1], g: +rgbMatch[2], b: +rgbMatch[3] };
  const hexMatch = colorStr.match(/^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})/i);
  if (hexMatch) return {
    r: parseInt(hexMatch[1], 16),
    g: parseInt(hexMatch[2], 16),
    b: parseInt(hexMatch[3], 16),
  };
  return null;
}

/**
 * Extract the first solid color from a CSS background shorthand.
 * Handles: "linear-gradient(...)", "#fff", "rgb(...)", etc.
 * Returns parsed RGB if a solid color is found, null otherwise.
 */
function extractColorFromBackground(bgValue) {
  if (!bgValue) return null;

  // Simple solid color: "#fff", "#ffffff", "rgb(...)", "rgba(...)"
  // Try to find a color directly (not inside a gradient)
  const directColor = parseRGB(bgValue);
  if (directColor) return directColor;

  // For gradients like "linear-gradient(180deg, #ffffff 0%, #f8fafc 100%)",
  // extract the first color stop
  const gradientMatch = bgValue.match(/linear-gradient\([^,]+,\s*([#\w(]+)/);
  if (gradientMatch) {
    return parseRGB(gradientMatch[1]);
  }

  return null;
}

/**
 * Get the effective background color of an element.
 * Checks inline style attribute first (most reliable for React),
 * then falls back to computed style.
 */
function getElementBg(el) {
  // 1. Check inline style attribute — this is where React puts styles
  const inlineStyle = el.getAttribute?.('style') || '';

  // Match background-color: ...
  const bgcMatch = inlineStyle.match(/(?:^|;\s*)background-color\s*:\s*([^;]+)/i);
  if (bgcMatch) {
    const parsed = parseRGB(bgcMatch[1].trim());
    if (parsed) return parsed;
  }

  // Match background: ... (shorthand — need to extract first color)
  const bgMatch = inlineStyle.match(/(?:^|;\s*)background\s*:\s*([^;]+)/i);
  if (bgMatch) {
    const parsed = extractColorFromBackground(bgMatch[1].trim());
    if (parsed) return parsed;
  }

  // 2. Check computed style backgroundColor
  const computed = getComputedStyle(el).backgroundColor;
  const parsed = parseRGB(computed);
  if (parsed) return parsed;

  return null;
}

/**
 * Walk up the DOM tree to find the nearest ancestor with a
 * non-transparent background color.
 */
export function findAncestorBackground(element) {
  let el = element;
  let depth = 0;

  while (el && el !== document.documentElement && depth < 20) {
    const bg = getElementBg(el);
    if (bg) return bg;
    el = el.parentElement;
    depth++;
  }

  // Default: white
  return { r: 255, g: 255, b: 255 };
}

/**
 * Get brightness from RGB (0-255 scale).
 */
export function getBrightness(rgb) {
  return rgb.r * 0.299 + rgb.g * 0.587 + rgb.b * 0.114;
}

/**
 * Smoothly interpolate between two RGB colors.
 */
export function lerpColor(from, to, t) {
  return {
    r: Math.round(from.r + (to.r - from.r) * t),
    g: Math.round(from.g + (to.g - from.g) * t),
    b: Math.round(from.b + (to.b - from.b) * t),
  };
}
