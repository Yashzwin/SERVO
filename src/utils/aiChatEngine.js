/**
 * SERVO AI Chat Engine
 * Multi-turn Gemini chat for food rescue Q&A.
 */

const DEMO_MODE = import.meta.env?.VITE_DEMO_MODE !== 'false';
const GEMINI_API_KEY = import.meta.env?.VITE_GEMINI_API_KEY || '';
const GEMINI_MODEL = import.meta.env?.VITE_GEMINI_MODEL || 'gemini-2.0-flash';

const CHAT_SYSTEM_PROMPT = `You are SERVO AI, a food rescue assistant. Keep answers SHORT and CLEAN — 1-3 sentences max unless asked for detail.

Format rules:
- Use **bold** for key terms
- Use bullet points (•) for lists
- When referencing app pages, include clickable links like: [Go to Scanner](/scanner), [Open Map](/map), [View Leaderboard](/leaderboard), [Volunteer](/volunteer), [Community](/community), [Impact](/impact), [Settings](/settings)
- No hashtags. No stars. No markdown code blocks.
- Be direct and helpful. No filler words.

App pages you can link to:
- [Go to Scanner](/scanner) — analyze food donations with AI
- [Open Map](/map) — see active donations and recipients nearby
- [Volunteer](/volunteer) — accept pickup requests
- [Impact](/impact) — view personal and community impact stats
- [Community](/community) — see posts from other rescuers
- [Leaderboard](/leaderboard) — community rankings
- [Settings](/settings) — manage profile

Topics: food safety, storage, pickups, app usage, environmental impact.
If unrelated: "I help with food rescue topics. Ask me about food safety, the app, or volunteering!"`;

// ── Demo mode keyword-matching responses ──

const DEMO_RESPONSES = [
  { keywords: /stor|keep|refrigerat|fridge|freeze|cool/i, responses: [
    "Keep **cooked food** below 40°F within 2 hours. Reheat to 165°F before serving.\n\n• **Produce** — crisper drawer, use in 2-3 days\n• **Bakery** — room temp, consume within 48h\n• **Dairy** — always below 40°F, discard if bloated",
    "USDA danger zone is **40–140°F** — don't leave food there over 2 hours.\n\nFor donations: use insulated containers and deliver cold items below 40°F."
  ]},
  { keywords: /safe|safety|bacteria|temperature|expire|spoil|danger/i, responses: [
    "Key safety rules:\n\n• **2-hour rule** — discard perishables left in danger zone\n• **FIFO** — use oldest food first\n• **Wash hands** 20 seconds before handling\n\nThe [Scanner](/scanner) checks safety automatically when you post.",
    "Hot food stays above **140°F**, cold below **40°F**. Cooked rice must be refrigerated within **1 hour**.\n\nMention storage temp and time when posting — our AI uses it for safety scores."
  ]},
  { keywords: /pickup|delivery|volunteer|transport|route/i, responses: [
    "How it works:\n\n1. Donor posts food → 2. AI matches recipients → 3. Volunteer picks up → 4. Delivered!\n\nCheck the [Map](/map) for nearby donations, or [Volunteer](/volunteer) to accept pickups.",
    "Donors post → AI matches → Volunteers deliver. Simple.\n\nHead to [Volunteer](/volunteer) to start accepting pickups."
  ]},
  { keywords: /how|use|app|post|donate|get started/i, responses: [
    "Quick start:\n\n1. Go to [Scanner](/scanner) and describe your food\n2. Tap **Analyze with AI** then **Post Donation**\n3. Track it on the [Map](/map)\n4. Check your [Impact](/impact) stats!",
    "Post a donation in [Scanner](/scanner) — just describe what you have. The AI handles analysis, matching, and tracking."
  ]},
  { keywords: /waste|reduce|impact|environment|co2|carbon|save|planet/i, responses: [
    "1/3 of global food is wasted. Each rescued meal saves **~0.6 kg CO2**.\n\nCheck your [Impact](/impact) dashboard to see your contribution.",
    "Every meal rescued matters. Track yours on the [Impact](/impact) page."
  ]},
  { keywords: /leaderboard|rank|point|score|compete|top/i, responses: [
    "Climb the [Leaderboard](/leaderboard) by posting donations and volunteering. Stats update in real-time.",
    "Your rescue stats are tracked live on the [Leaderboard](/leaderboard). Keep rescuing to rank higher!"
  ]},
];

const FALLBACK_RESPONSES = [
  "I help with food safety, storage, app usage, and volunteering. What do you need?",
  "Ask me about food safety, how to use the app, or environmental impact.",
  "Try asking about food safety, the [Scanner](/scanner), or [Volunteer](/volunteer) features.",
];

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function getDemoResponse(message) {
  const lower = message.toLowerCase();
  for (const entry of DEMO_RESPONSES) {
    if (entry.keywords.test(lower)) {
      return entry.responses[Math.floor(Math.random() * entry.responses.length)];
    }
  }
  return FALLBACK_RESPONSES[Math.floor(Math.random() * FALLBACK_RESPONSES.length)];
}

// ── Live mode: Multi-turn Gemini chat ──

async function callGeminiChat(contents, retries = 3) {
  for (let attempt = 0; attempt < retries; attempt++) {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents,
          systemInstruction: { parts: [{ text: CHAT_SYSTEM_PROMPT }] },
          generationConfig: {
            maxOutputTokens: 1024,
            temperature: 0.7,
          },
        }),
      }
    );

    if (response.status === 429) {
      const errBody = await response.json().catch(() => ({}));
      const retrySec = parseFloat(errBody?.error?.retryDelay) || 5;
      console.warn(`[SERVO Chat] Rate limited, retrying in ${retrySec}s (attempt ${attempt + 1}/${retries})...`);
      await delay(retrySec * 1000 + 500);
      continue;
    }

    if (!response.ok) {
      const errorBody = await response.text();
      throw new Error(`Chat API error (${response.status}): ${errorBody}`);
    }

    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
    if (!text) throw new Error('No content returned from Gemini API.');
    return text;
  }
  throw new Error('Chat API rate limited after retries. Please wait a moment and try again.');
}

// ── Public API ──

export async function sendChatMessage(messageHistory) {
  // messageHistory: [{ role: 'user'|'assistant', content: string }]

  // ── DEMO MODE ──
  if (DEMO_MODE) {
    await delay(800 + Math.random() * 600);
    const lastUserMsg = [...messageHistory].reverse().find(m => m.role === 'user');
    return getDemoResponse(lastUserMsg?.content || '');
  }

  // ── LIVE MODE ──
  if (!GEMINI_API_KEY) {
    return "No API key configured. Set **VITE_GEMINI_API_KEY** in your `.env` or enable DEMO_MODE.";
  }

  // Build multi-turn contents array for Gemini
  const contents = messageHistory.map(msg => ({
    role: msg.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: msg.content }],
  }));

  try {
    return await callGeminiChat(contents);
  } catch (err) {
    console.warn('[SERVO Chat] Gemini call failed:', err.message);
    // Fall back to demo response on error
    const lastUserMsg = [...messageHistory].reverse().find(m => m.role === 'user');
    return getDemoResponse(lastUserMsg?.content || '');
  }
}
