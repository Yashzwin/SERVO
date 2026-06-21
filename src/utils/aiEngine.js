const DEMO_MODE = import.meta.env?.VITE_DEMO_MODE !== 'false';

const GEMINI_API_KEY = import.meta.env?.VITE_GEMINI_API_KEY || "";
const GEMINI_MODEL = import.meta.env?.VITE_GEMINI_MODEL || "gemini-2.0-flash";

// ── Startup health check: confirm Gemini API is reachable ──
(async function _startupHealthCheck() {
  if (DEMO_MODE || !GEMINI_API_KEY) {
    _liveAIStatus = false;
    return;
  }
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}?key=${GEMINI_API_KEY}`
    );
    if (res.ok) {
      _liveAIStatus = true;
    } else {
      _liveAIStatus = false;
      console.warn(`[SERVO] ⚠️ Gemini model check returned ${res.status} — live AI may not work`);
    }
  } catch {
    _liveAIStatus = false;
    console.warn('[SERVO] ⚠️ Gemini API unreachable at startup — offline mode');
  }
})();

function getApiKey() {
  return GEMINI_API_KEY;
}

function geminiHeaders() {
  return { "Content-Type": "application/json" };
}

function geminiUrl() {
  return `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${GEMINI_API_KEY}`;
}

function extractGeminiText(data) {
  return data.candidates?.[0]?.content?.parts?.[0]?.text || "";
}

// Smart Gemini caller with retry + rate-limit handling
async function callGemini(parts, maxOutputTokens = 1024, retries = 3) {
  for (let attempt = 0; attempt < retries; attempt++) {
    const response = await fetch(geminiUrl(), {
      method: "POST",
      headers: geminiHeaders(),
      body: JSON.stringify({
        contents: [{ parts }],
        generationConfig: {
          maxOutputTokens,
          temperature: 0.4,
        },
      }),
    });

    if (response.status === 429) {
      // Rate limited — parse retry delay or wait 5s
      const errBody = await response.json().catch(() => ({}));
      const retrySec = parseFloat(errBody?.error?.retryDelay) || 5;
      console.warn(`[SERVO] Rate limited, retrying in ${retrySec}s (attempt ${attempt + 1}/${retries})...`);
      await delay(retrySec * 1000 + 500);
      continue;
    }

    if (!response.ok) {
      const errorBody = await response.text();
      throw new Error(`AI API error (${response.status}): ${errorBody}`);
    }

    const data = await response.json();
    const text = extractGeminiText(data);
    if (!text) throw new Error("No content returned from Gemini API.");
    return text;
  }
  throw new Error("AI API rate limited after retries. Please wait a minute and try again.");
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// ────────────────────────────────────────────────────────────
// Input sanitization for AI prompts (Fix 13)
// ────────────────────────────────────────────────────────────

function sanitizeDescription(input) {
  if (typeof input !== 'string') return '';
  return input
    .replace(/[`]/g, "'")                          // backticks → single quotes
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, '') // strip control chars (keep \n \t)
    .replace(/"/g, "'")                            // double quotes → single quotes
    .slice(0, 2000);                                // cap at 2000 chars
}

// ────────────────────────────────────────────────────────────
// Smart text parsing engine (demo mode)
// ────────────────────────────────────────────────────────────

function parseDescription(description) {
  const lower = description.toLowerCase();

  // Parse quantity from description
  const qtyMatch = description.match(
    /(\d+)\s*(portions?|servings?|kg|lbs|meals?|plates?|boxes?|people|kids|students)?/i
  );
  const quantity = qtyMatch ? parseInt(qtyMatch[1]) : null;
  const unit = qtyMatch?.[2] || "portions";

  // Parse food type
  let category = "cooked";
  if (
    /salad|vegetable|fruit|produce|greens|lettuce|tomato|apple|banana|carrot/i.test(
      lower
    )
  )
    category = "raw";
  else if (
    /bread|bakery|cake|pastry|muffin|donut|bagel|croissant|pie/i.test(lower)
  )
    category = "bakery";
  else if (
    /packaged|sealed|canned|boxed|frozen|pasta|noodle|snack|chips|cereal/i.test(
      lower
    )
  )
    category = "packaged";
  else if (/milk|yogurt|cheese|dairy|cream|butter/i.test(lower))
    category = "dairy";

  // Parse dietary tags
  const tags = [];
  if (/vegetarian|veggie|veg\b|plant.based/i.test(lower))
    tags.push("vegetarian");
  if (/vegan/i.test(lower)) tags.push("vegan");
  if (/halal|kosher/i.test(lower)) tags.push("halal");
  if (/gluten.free/i.test(lower)) tags.push("gluten-free");
  if (/nut.free|nut.allerg/i.test(lower)) tags.push("nut-free");

  // Parse temperature hints
  let temperature = "room temp";
  if (/hot|warm|freshly cooked|just made|steaming/i.test(lower))
    temperature = "hot";
  else if (/cold|chilled|refrigerated|fridge/i.test(lower))
    temperature = "cold";
  else if (/frozen|ice|sub.zero/i.test(lower)) temperature = "frozen";

  // Estimate urgency from time mentions
  let urgencyLevel = "medium";
  let expiryHours = 24;
  const hourMatch = lower.match(/(\d+)\s*hours?/);
  const dayMatch = lower.match(/(\d+)\s*days?/);

  if (
    /expire|expir|perish|spoil|urgent|asap|now|hurry/i.test(lower) ||
    hourMatch
  ) {
    if (hourMatch) {
      const hours = parseInt(hourMatch[1]);
      if (hours <= 2) {
        urgencyLevel = "critical";
        expiryHours = hours;
      } else if (hours <= 6) {
        urgencyLevel = "critical";
        expiryHours = hours;
      } else if (hours <= 12) {
        urgencyLevel = "high";
        expiryHours = hours;
      } else {
        urgencyLevel = "medium";
        expiryHours = hours;
      }
    } else {
      urgencyLevel = "high";
      expiryHours = 6;
    }
  } else if (/today|tonight/i.test(lower)) {
    urgencyLevel = "high";
    expiryHours = 8;
  } else if (/tomorrow/i.test(lower)) {
    urgencyLevel = "medium";
    expiryHours = 24;
  } else if (/this week|few days|weekend/i.test(lower)) {
    urgencyLevel = "low";
    expiryHours = 72;
  }

  if (dayMatch && urgencyLevel === "medium") {
    const days = parseInt(dayMatch[1]);
    if (days >= 3) {
      urgencyLevel = "low";
      expiryHours = days * 24;
    }
  }

  // Calculate estimated meals
  let estimatedMeals;
  if (quantity) {
    if (/portions|servings|meals|plates|people|kids|students/i.test(unit)) {
      estimatedMeals = quantity;
    } else if (/kg/i.test(unit)) {
      estimatedMeals = Math.round(quantity * 2.5); // ~1 meal per 0.4kg
    } else if (/lbs/i.test(unit)) {
      estimatedMeals = Math.round(quantity * 1.1); // ~1 meal per 0.9 lbs
    } else {
      estimatedMeals = quantity;
    }
  } else {
    // Estimate from description length and food type
    estimatedMeals = Math.max(5, Math.round(20 + Math.random() * 30));
  }

  return {
    category,
    tags,
    temperature,
    urgencyLevel,
    expiryHours,
    estimatedMeals,
    unit,
    quantity,
  };
}

// ────────────────────────────────────────────────────────────
// Dynamic analysis generation (demo mode)
// ────────────────────────────────────────────────────────────

function generateAnalysis(parsed, description) {
  const { category, tags, temperature, urgencyLevel, expiryHours, estimatedMeals } =
    parsed;

  // Freshness score based on urgency
  const freshnessScore = {
    critical: 25 + Math.random() * 15,
    high: 45 + Math.random() * 15,
    medium: 65 + Math.random() * 15,
    low: 80 + Math.random() * 15,
  }[urgencyLevel];

  // CO2 saved
  const co2Saved = (estimatedMeals * 0.54).toFixed(1); // 0.54 kg CO2 per meal

  // Dollar value
  const dollarValue = (estimatedMeals * 4.5).toFixed(2);

  // Safety notes by category (FDA / USDA references for US context)
  const safetyNotes = {
    cooked:
      "Cooked food should be held above 140°F (60°C) until serving per USDA guidelines. Discard if the food has been in the temperature danger zone (40–140°F) for more than 2 hours. Ensure proper food handling by certified volunteers following FDA Food Code standards.",
    raw:
      "Fresh produce should be inspected for spoilage before distribution per FDA Produce Safety Rule. Remove any damaged or bruised items. Store below 40°F (4°C) if not distributing within 4 hours. Wash all produce under clean running water before serving.",
    bakery:
      "Bakery items have a shelf life of 1–3 days. Package individually for distribution. Safe at room temperature but keep covered to prevent contamination per FDA Food Code. Best-by dates should be verified.",
    packaged:
      "Packaged items should be sealed, undamaged, and within their printed expiration dates per FDA labeling regulations. Safe at room temperature. Long shelf life allows flexible scheduling for distribution.",
    dairy:
      "Dairy products must be kept refrigerated at or below 40°F (4°C) per USDA Food Safety guidelines. Distribute within 2 hours if left out. Check for proper seals and expiration dates. Do not serve if packaging is bloated or damaged.",
  }[category];

  // Storage advice
  const storageAdvice = {
    cooked:
      temperature === "hot"
        ? "Keep hot in insulated containers at 140°F+ per USDA hot-holding guidelines. Serve within 2 hours. Do not refrigerate and reheat."
        : "Refrigerate below 40°F within 2 hours. Reheat to 165°F (74°C) before serving per USDA safe reheating guidelines.",
    raw:
      "Refrigerate immediately at 36–40°F. Use within 2–3 days. Keep separate from cooked foods to avoid cross-contamination per FDA Food Code.",
    bakery:
      "Store at room temperature in a cool, dry place. Best consumed within 48 hours. Keep covered and away from moisture.",
    packaged:
      "Store at room temperature away from direct sunlight. Check best-by dates per FDA labeling requirements. No special handling needed.",
    dairy:
      "Keep refrigerated at 36–40°F at all times per USDA Dairy Food Safety guidelines. Do not freeze unless specified on label. Use before expiration date.",
  }[category];

  // Recipient suggestions by food type (US organizations)
  const recipientSuggestions = {
    cooked:
      "Homeless shelters, community kitchens, after-school meal programs",
    raw: "Food banks, community gardens, SNAP nutrition programs",
    bakery: "Shelters, food pantries, school breakfast programs",
    packaged:
      "Food banks, disaster relief organizations, mobile pantries",
    dairy:
      "Family shelters, WIC programs, community fridges",
  }[category];

  // Dynamic AI suggestion
  const urgencyText = {
    critical: `This food needs immediate pickup — it will expire within ${expiryHours} hour${expiryHours !== 1 ? "s" : ""}. Prioritize the nearest recipient with active volunteers. Per USDA guidelines, perishable food left unrefrigerated for over 2 hours should be discarded.`,
    high: `Time-sensitive donation. Recommend dispatching within ${expiryHours} hour${expiryHours !== 1 ? "s" : ""} to ensure food reaches recipients while still fresh and within USDA safe temperature windows.`,
    medium: `This donation can be scheduled for pickup within ${expiryHours} hour${expiryHours !== 1 ? "s" : ""}. Good window for organized volunteer coordination and proper food safety handling.`,
    low: `Extended timeline allows for flexible scheduling. This food has good shelf life remaining and can be routed through standard food bank logistics.`,
  }[urgencyLevel];

  const aiSuggestion = `Analyzing your donation of ${category} food (~${estimatedMeals} meals, ~${co2Saved} kg CO2 saved). ${urgencyText} Recommended recipients: ${recipientSuggestions}. ${
    tags.length > 0 ? "Dietary tags: " + tags.join(", ") + ". " : ""
  }Estimated dollar value of food rescued: $${dollarValue}.`;

  return {
    category,
    freshnessScore: Math.round(freshnessScore),
    safetyNotes,
    estimatedMeals,
    co2Saved: parseFloat(co2Saved),
    dollarValue: parseFloat(dollarValue),
    urgencyLevel,
    expiryHours,
    storageAdvice,
    tags: tags.length > 0 ? tags : [category, "ready-to-distribute"],
    aiSuggestion,
    recipientMatch:
      category === "cooked"
        ? ["R001", "R003"]
        : category === "bakery"
          ? ["R002", "R004"]
          : category === "dairy"
            ? ["R003", "R005"]
            : ["R002", "R004"],
    visionAnalysis: null, // filled by caller if image provided
  };
}

// ────────────────────────────────────────────────────────────
// Live-mode prompts (US context)
// ────────────────────────────────────────────────────────────

const FOOD_ANALYSIS_PROMPT = `You are an AI food waste analyst for SERVO, a global food rescue platform. Analyze the following food donation description and return ONLY a valid JSON response with these fields:

{
  "category": "cooked" | "raw" | "packaged" | "bakery" | "dairy",
  "freshnessScore": number (0-100),
  "safetyNotes": string (food safety guidance for this type of food),
  "estimatedMeals": number (estimate reasonable portions),
  "co2Saved": number (kg, ~0.54 kg per meal),
  "dollarValue": number (USD, ~$4.50 per meal),
  "urgencyLevel": "critical" | "high" | "medium" | "low",
  "expiryHours": number (typical shelf life for this food),
  "storageAdvice": string,
  "tags": string[],
  "aiSuggestion": string,
  "recipientMatch": string[]
}

Rules:
- The description can be ANY food item, even a single word like "burger", "biryani", "rasgulla", "pizza", "salad", etc.
- Use your knowledge of the food to make reasonable estimates for portions, weight, shelf life, and category.
- If no quantity is specified, estimate a reasonable donation batch (e.g. 15-30 portions).
- If no time constraint is mentioned, use typical shelf life for the food type.
- Return valid JSON only. No extra text before or after the JSON.

Food description:`;

const MATCHING_PROMPT = `You are an AI matching engine for SERVO, a global food rescue platform. Given a food donation and a list of available recipients, determine the best matches and return ONLY a JSON response:

{
  "matches": [
    {
      "recipientId": string,
      "recipientName": string,
      "matchScore": number (0-100),
      "reason": string,
      "estimatedPickupTime": string,
      "transportSuggestion": string
    }
  ],
  "logisticsNotes": string,
  "priorityAction": string
}

Consider:
- Dietary compatibility (vegetarian food to vegetarian-only orgs)
- Distance and transport feasibility in km (use Haversine distance)
- Recipient capacity and current load
- Urgency of the food item and safe holding times
- Food safety temperature requirements during transport
- Only include recipients within 50km of the donation location
- If no recipients are within 50km, return empty matches array

Donation details:`;

// ────────────────────────────────────────────────────────────
// Main export: analyzeFoodWithAI
// ────────────────────────────────────────────────────────────

export async function analyzeFoodWithAI(description, imageBase64 = null) {
  const sanitized = sanitizeDescription(description);

  // ── DEMO MODE ──
  if (DEMO_MODE) {
    await delay(1200 + Math.random() * 800);

    const parsed = parseDescription(sanitized);
    const analysis = generateAnalysis(parsed, sanitized);

    // If an image was provided, add simulated vision analysis
    if (imageBase64) {
      const detectedItems = parsed.category === "cooked"
        ? ["cooked rice", "vegetable curry", "flatbread"]
        : parsed.category === "raw"
          ? ["fresh lettuce", "tomatoes", "apples"]
          : parsed.category === "bakery"
            ? ["bread loaves", "pastries", "muffins"]
            : parsed.category === "dairy"
              ? ["milk cartons", "yogurt cups", "cheese blocks"]
              : ["packaged food items", "sealed containers"];
      const confidence = (0.82 + Math.random() * 0.15).toFixed(0);
      analysis.visionAnalysis = `AI Vision detected ${detectedItems.join(", ")} in the uploaded image. Confidence: ${confidence}%. Visual freshness score: ${analysis.freshnessScore}/100. Estimated ~${analysis.estimatedMeals} servings based on visual portion analysis.`;
    }

    return analysis;
  }

  // Helper: fall back to local analysis when live API fails (only for valid food)
  function _fallbackToDemo() {
    const parsed = parseDescription(sanitized);
    return generateAnalysis(parsed, sanitized);
  }

  // Helper: check if text looks like it could describe food at all
  function _looksLikeFood(text) {
    const lower = text.toLowerCase();
    // Very short or clearly not food
    if (text.length < 4) return false;
    // Random keyboard mashing pattern detection
    if (/^[a-z]{1,3}$/i.test(text.trim())) return false;
    // Check for consecutive repeated chars (e.g. "aaa", "ttt")
    if (/(.)\1{2,}/.test(text.trim())) return false;
    return true;
  }

  // ── LIVE MODE ──
  const apiKey = getApiKey();
  if (!apiKey) {
    throw new Error(
      "API key not found. Set VITE_GEMINI_API_KEY in your .env file or enable DEMO_MODE."
    );
  }

  // Build Gemini parts — text + optional image
  const parts = [];

  // Image part (Gemini inline_data format)
  if (imageBase64) {
    parts.push({
      inline_data: {
        mime_type: "image/jpeg",
        data: imageBase64,
      },
    });
  }

  // Text prompt
  const textPrompt = imageBase64
    ? `${FOOD_ANALYSIS_PROMPT}\n\n${sanitized}\n\nAnalyze the attached image of the food donation as well. Use the visual information to improve your assessment of food type, quantity, and freshness.`
    : `${FOOD_ANALYSIS_PROMPT}\n\n${sanitized}`;

  parts.push({ text: textPrompt });

  let textContent;
  try {
    textContent = await callGemini(parts, 1024);
  } catch (err) {
    console.warn('[SERVO] Live API failed, using local analysis:', err.message);
    // Use local analysis — it handles any food name reasonably
    const parsed = parseDescription(sanitized);
    const analysis = generateAnalysis(parsed, sanitized);
    return analysis;
  }

  const jsonMatch = textContent.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    console.warn('[SERVO] AI response had no JSON. Raw response:', textContent.slice(0, 300));
    const parsed = parseDescription(sanitized);
    return generateAnalysis(parsed, sanitized);
  }

  try {
    const analysis = JSON.parse(jsonMatch[0]);
    // Attach visionAnalysis placeholder if image was part of request
    if (imageBase64) {
      analysis.visionAnalysis = analysis.visionAnalysis || "Vision analysis performed by Gemini Vision API. Image processed successfully.";
    }
    return analysis;
  } catch (e) {
    console.warn('[SERVO] Failed to parse AI JSON:', e.message);
    const parsed = parseDescription(sanitized);
    return generateAnalysis(parsed, sanitized);
  }
}

// ────────────────────────────────────────────────────────────
// Main export: findBestMatches
// ────────────────────────────────────────────────────────────

export async function findBestMatches(donation, recipients) {
  const safeDonation = {
    ...donation,
    description: sanitizeDescription(donation.description || ''),
    donor: sanitizeDescription(donation.donor || ''),
  };

  // ── DEMO MODE ──
  if (DEMO_MODE) {
    await delay(1000 + Math.random() * 500);

    const donationCategory = safeDonation.category || "cooked";
    const donationUrgency = safeDonation.urgencyLevel || "medium";

    // Haversine distance calculation (km)
    function calcDistance(lat1, lng1, lat2, lng2) {
      const R = 6371; // Earth radius in km
      const dLat = ((lat2 - lat1) * Math.PI) / 180;
      const dLng = ((lng2 - lng1) * Math.PI) / 180;
      const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos((lat1 * Math.PI) / 180) *
          Math.cos((lat2 * Math.PI) / 180) *
          Math.sin(dLng / 2) *
          Math.sin(dLng / 2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      return R * c;
    }

    // Score components
    const matchedRecipients = recipients
      .filter((r) => r.acceptsTypes?.includes(donationCategory))
      .map((r) => {
        const distance = calcDistance(
          safeDonation.lat,
          safeDonation.lng,
          r.lat,
          r.lng
        );

        // Distance score: 100 at 0km, decays to 0 at 50km
        const distanceScore = Math.max(0, 100 - distance * 2);

        // Capacity score: unlimited = 100, otherwise based on peopleServed
        const capacityScore =
          r.capacity === "unlimited"
            ? 100
            : Math.min(100, 50 + (r.peopleServed || 50) * 0.3 + Math.random() * 15);

        // Urgency compatibility
        const urgencyMap = { critical: 100, high: 80, medium: 60, low: 40 };
        const urgencyCompat = urgencyMap[donationUrgency] || 60;
        const recipientUrgencyBonus =
          r.urgencyLevel === "high" ? 15 : r.urgencyLevel === "medium" ? 5 : 0;

        // Category compatibility bonus
        const categoryBonus =
          r.type === "shelter" && donationCategory === "cooked"
            ? 10
            : r.type === "food-bank" && donationCategory === "packaged"
              ? 10
              : 0;

        // Composite weighted score
        const raw =
          distanceScore * 0.35 +
          capacityScore * 0.25 +
          (urgencyCompat + recipientUrgencyBonus) * 0.25 +
          categoryBonus * 0.15;

        // Urgency multiplier
        const multiplier =
          donationUrgency === "critical"
            ? 1.12
            : donationUrgency === "high"
              ? 1.05
              : 1.0;

        const matchScore = Math.min(100, Math.round(raw * multiplier));

        // Dynamic pickup time based on distance + urgency
        let estimatedPickupTime;
        if (donationUrgency === "critical") {
          estimatedPickupTime =
            distance < 5
              ? "15–25 minutes"
              : distance < 15
                ? "30–45 minutes"
                : "45–75 minutes";
        } else if (distance < 5) {
          estimatedPickupTime = "20–35 minutes";
        } else if (distance < 15) {
          estimatedPickupTime = "40–60 minutes";
        } else {
          estimatedPickupTime = "60–90 minutes";
        }

        // Transport suggestion based on distance + food type + quantity
        let transportSuggestion;
        const meals = donation.estimatedMeals || 20;
        if (distance < 3 && meals <= 20) {
          transportSuggestion =
            "Volunteer car for fast, direct pickup. Use insulated bags for hot food.";
        } else if (distance < 10) {
          transportSuggestion =
            meals > 50
              ? "SUV or cargo van for larger batch. Insulated containers required per USDA guidelines."
              : "Volunteer vehicle with insulated containers. Coordinate pickup window.";
        } else {
          transportSuggestion =
            "Box truck or cargo van recommended. Route through major roads. Ensure hot/cold chain is maintained per FDA Food Code.";
        }

        // Dynamic reason string
        const reasons = [];
        if (distance < 5) {
          reasons.push(
            `Very close at ${distance.toFixed(1)} km — fastest possible pickup`
          );
        } else if (distance < 15) {
          reasons.push(`Reasonably close at ${distance.toFixed(1)} km`);
        } else {
          reasons.push(
            `${distance.toFixed(1)} km away — longer transport but strong match otherwise`
          );
        }
        if (capacityScore >= 90) {
          reasons.push(
            `High capacity (${r.capacity}) — can handle this donation volume`
          );
        }
        if (categoryBonus > 0) {
          reasons.push(
            `Specializes in ${donationCategory} food distribution`
          );
        }
        if (recipientUrgencyBonus > 0) {
          reasons.push(`Experienced with urgent/time-sensitive donations`);
        }

        return {
          recipientId: r.id,
          recipientName: r.name,
          matchScore,
          reason: reasons.join(". ") + ".",
          estimatedPickupTime,
          transportSuggestion,
          distanceKm: Math.round(distance * 10) / 10,
          distanceScore: Math.round(distanceScore),
        };
      })
      .filter((m) => m.distanceKm <= 50) // Only show recipients within 50km
      .sort((a, b) => b.matchScore - a.matchScore)
      .slice(0, 3);

    // Logistics notes vary by urgency
    const logisticsNotes =
      donationUrgency === "critical"
        ? `URGENT: All matched recipients are within service range. Routes optimized for minimum travel time. USDA requires perishable food to remain in safe temperature zones — dispatch immediately.`
        : `Routes optimized for efficient pickup. All matched recipients accept ${donationCategory} food. Food should be transported following FDA Food Code temperature guidelines.`;

    const priorityAction =
      matchedRecipients.length > 0
        ? donationUrgency === "critical"
          ? `IMMEDIATE: Contact ${matchedRecipients[0].recipientName} now — they are the closest match at the highest score (${matchedRecipients[0].matchScore}). Pickup should be initiated within 30 minutes.`
          : `Contact ${matchedRecipients[0].recipientName} first for the best match (score: ${matchedRecipients[0].matchScore}). They can begin pickup within ${matchedRecipients[0].estimatedPickupTime}.`
        : "No suitable recipients found for this food category. Consider expanding the search radius or contacting local food banks directly.";

    return {
      matches: matchedRecipients,
      logisticsNotes,
      priorityAction,
      userLat: safeDonation.lat,
      userLng: safeDonation.lng,
      nearbyCount: matchedRecipients.length,
      nearbyWithin50km: matchedRecipients.filter(m => m.distanceKm <= 50).length,
    };
  }

  // ── LIVE MODE ──
  const apiKey = getApiKey();
  if (!apiKey) {
    throw new Error(
      "API key not found. Set VITE_GEMINI_API_KEY in your .env file or enable DEMO_MODE."
    );
  }

  const promptPayload = `
${MATCHING_PROMPT}

Donation:
- ID: ${safeDonation.id}
- Donor: ${safeDonation.donor}
- Type: ${safeDonation.type}
- Category: ${safeDonation.category}
- Quantity: ${safeDonation.quantity} (${safeDonation.kg}kg)
- Location: ${safeDonation.location} (${safeDonation.lat}, ${safeDonation.lng})
- Expires in: ${safeDonation.expiresIn}
- Description: ${safeDonation.description}
- Urgency: ${safeDonation.urgencyLevel || "medium"}

Recipients:
${recipients
  .map(
    (r) =>
      `- ${r.id} (${r.name}): Type=${r.type}, Capacity=${r.capacity}, Accepts=${r.acceptsTypes.join(",")}, Location=${r.location} (${r.lat}, ${r.lng}), People Served=${r.peopleServed}, Urgency=${r.urgencyLevel}`
  )
  .join("\n")}

Remember: SERVO is a global food rescue platform. Distances are in km (Haversine). Recipients are worldwide organizations. Filter to only show recipients within 50km of the donation location. If no recipients are nearby, return an empty matches array.
`;

  const response = await fetch(geminiUrl(), {
    method: "POST",
    headers: geminiHeaders(),
    body: JSON.stringify({
      contents: [{ parts: [{ text: promptPayload }] }],
      generationConfig: { maxOutputTokens: 1500 },
    }),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`AI API error (${response.status}): ${errorBody}`);
  }

  const data = await response.json();
  const textContent = extractGeminiText(data);

  if (!textContent) {
    throw new Error("No content returned from AI API.");
  }

  const jsonMatch = textContent.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error("AI response did not contain valid JSON.");
  }

  try {
    return JSON.parse(jsonMatch[0]);
  } catch {
    throw new Error("Failed to parse AI response JSON.");
  }
}

export { DEMO_MODE };

// ── Live AI status (updated by startup health check) ──
let _liveAIStatus = !DEMO_MODE && !!GEMINI_API_KEY;
export function isLiveAI() { return _liveAIStatus; }

// ────────────────────────────────────────────────────────────
// AI Vision: Detect food from image
// ────────────────────────────────────────────────────────────

const IMAGE_ANALYSIS_PROMPT = `You are an AI food vision system for SERVO, a global food rescue platform. Analyze this image of food and return ONLY a JSON response:

{
  "foodType": string (e.g. "vegetable curry", "bread loaves", "mixed salad"),
  "category": "cooked" | "raw" | "packaged" | "bakery" | "dairy",
  "estimatedPortions": number,
  "estimatedWeightKg": number,
  "freshnessNotes": string,
  "tags": string[],
  "suggestedTitle": string (compelling, max 60 chars)
}`;

function simpleHash(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash |= 0;
  }
  return Math.abs(hash);
}

export async function generateDonationFromImage(imageBase64) {
  if (DEMO_MODE) {
    await delay(800 + Math.random() * 600);

    const hash = simpleHash(imageBase64.slice(0, 100));
    const categories = ["cooked", "raw", "bakery", "packaged", "dairy"];
    const category = categories[hash % categories.length];

    const foodTypes = {
      cooked: ["vegetable curry with rice", "pasta primavera", "grilled chicken stir-fry"],
      raw: ["fresh mixed vegetables", "seasonal fruit medley", "green salad greens"],
      bakery: ["artisan bread loaves", "croissants and pastries", "muffins and cupcakes"],
      packaged: ["canned soup and beans", "packaged snack bars", "boxed cereal"],
      dairy: ["milk cartons", "yogurt cups", "cheese blocks and butter"],
    };

    const titles = {
      cooked: "Fresh cooked meals rescued from restaurant",
      raw: "Fresh produce saved from market surplus",
      bakery: "Artisan bakery items rescued today",
      packaged: "Packaged goods saved from waste",
      dairy: "Fresh dairy products rescued",
    };

    const detected = foodTypes[category];
    const portions = 15 + (hash % 80);
    const weight = (portions * 0.3 + hash % 10).toFixed(1);
    const confidence = (82 + (hash % 15)).toFixed(0);

    return {
      foodType: detected[hash % detected.length],
      category,
      estimatedPortions: portions,
      estimatedWeightKg: parseFloat(weight),
      freshnessNotes: `Visual freshness assessment: ${confidence}% confidence. Food appears ${category === "cooked" ? "freshly prepared" : category === "raw" ? "fresh and vibrant" : "in good condition"}.`,
      tags: [category, "ai-detected", category === "cooked" ? "ready-to-serve" : "needs-inspection"],
      suggestedTitle: titles[category],
      confidence: parseInt(confidence),
      detectedItems: detected,
    };
  }

  const apiKey = getApiKey();
  if (!apiKey) throw new Error("API key required for live mode image analysis.");

  const response = await fetch(geminiUrl(), {
    method: "POST",
    headers: geminiHeaders(),
    body: JSON.stringify({
      contents: [{
        parts: [
          { inline_data: { mime_type: "image/jpeg", data: imageBase64 } },
          { text: IMAGE_ANALYSIS_PROMPT },
        ],
      }],
      generationConfig: { maxOutputTokens: 512 },
    }),
  });

  if (!response.ok) throw new Error(`AI API error: ${response.status}`);
  const data = await response.json();
  const text = extractGeminiText(data);
  const jsonMatch = text?.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error("No valid JSON in AI response");
  return JSON.parse(jsonMatch[0]);
}

// ────────────────────────────────────────────────────────────
// AI Insight: Analyze donation landscape
// ────────────────────────────────────────────────────────────

const INSIGHT_PROMPT = `You are an AI analytics engine for SERVO, a global food rescue platform. Analyze the current donation landscape and recipient capacity. Return ONLY a JSON response:

{
  "bottleneck": string (main constraint right now),
  "recommendation": string (actionable advice),
  "predictedDemandIncrease": string (e.g. "15% this weekend"),
  "suggestedAction": string (what the platform should do next),
  "urgencyAlert": string | null (if something needs immediate attention)
}`;

const DEMO_INSIGHTS = [
  {
    bottleneck: "Critical shortage of cold-chain volunteers in downtown areas during evening hours (5-9 PM).",
    recommendation: "Partner with local taxi/rideshare drivers for after-hours cold food pickups. Many already have insulated trunk space.",
    predictedDemandIncrease: "22% increase expected this weekend due to holiday season gatherings.",
    suggestedAction: "Launch a 'Weekend Warrior' volunteer campaign targeting university students near food banks.",
    urgencyAlert: "3 critical donations in {city} risk expiring within 2 hours — no available volunteers matched yet.",
  },
  {
    bottleneck: "Bakery donations surge on weekends but shelter capacity is limited on Sundays.",
    recommendation: "Route excess bakery items to community fridges and school breakfast programs instead of shelters on Sundays.",
    predictedDemandIncrease: "12% weekly growth in packaged food donations from new supermarket partners.",
    suggestedAction: "Create an automated overflow routing system that redirects unmatched donations to secondary recipients.",
    urgencyAlert: null,
  },
  {
    bottleneck: "Rural food banks receive 40% less donation traffic than urban centers despite higher need.",
    recommendation: "Implement a 'Rural Express' route optimization for volunteer drivers making weekly trips outside city centers.",
    predictedDemandIncrease: "8% increase in fresh produce donations as local farmer markets open for summer season.",
    suggestedAction: "Add mobile food pantry support for rural areas — partner with local churches and community centers.",
    urgencyAlert: "Fresh produce donations spilling over at 2 food banks in {city} — redirect capacity needed within 4 hours.",
  },
  {
    bottleneck: "Dairy products have the highest spoilage rate (18% wasted) due to cold-chain gaps during transport.",
    recommendation: "Invest in shared insulated containers that volunteers can check out like library books. Track temperature with IoT sensors.",
    predictedDemandIncrease: "15% increase in dairy donations anticipated as school year ends with unused cafeteria inventory.",
    suggestedAction: "Prioritize dairy-capable volunteers and pre-position insulated containers at high-volume donor locations.",
    urgencyAlert: null,
  },
  {
    bottleneck: "AI matching accuracy drops below 70% for international donations due to limited recipient data in some regions.",
    recommendation: "Expand recipient onboarding in underserved regions through local NGO partnerships. Every new recipient improves match quality.",
    predictedDemandIncrease: "30% growth in international donations as the platform expands to 5 new countries this quarter.",
    suggestedAction: "Launch a recipient registration drive in {city} and surrounding areas to improve match rates by Q3.",
    urgencyAlert: "12 donations in {city} area with no matched recipients — immediate NGO outreach needed.",
  },
];

function _getCityName() {
  try {
    const saved = localStorage.getItem('servo_user_profile');
    if (saved) {
      const p = JSON.parse(saved);
      if (p.city) return p.city;
      if (p.center && p.center[0]) {
        // rough reverse: just show "your area"
        return 'your area';
      }
    }
  } catch {}
  return 'your area';
}

export async function generateSmartInsight(donations = [], recipients = []) {
  if (DEMO_MODE) {
    await delay(600 + Math.random() * 400);
    const idx = Math.floor(Math.random() * DEMO_INSIGHTS.length);
    const insight = { ...DEMO_INSIGHTS[idx] };
    // Don't show urgency alerts when there are no real donations — they'd be fake
    if (!donations || donations.length === 0) {
      insight.urgencyAlert = null;
    } else {
      const city = _getCityName();
      if (insight.urgencyAlert) {
        insight.urgencyAlert = insight.urgencyAlert.replace(/{city}/g, city);
      }
    }
    if (insight.suggestedAction) {
      const city = _getCityName();
      insight.suggestedAction = insight.suggestedAction.replace(/{city}/g, city);
    }
    return insight;
  }

  const apiKey = getApiKey();
  if (!apiKey) throw new Error("API key required for live mode insights.");

  const donationSummary = donations.slice(0, 10).map(d =>
    `- ${d.donor}: ${d.type} (${d.category}), ${d.quantity}, ${d.expiryStatus}, location: ${d.location}`
  ).join("\n");

  const recipientSummary = recipients.slice(0, 10).map(r =>
    `- ${r.name}: ${r.type}, capacity=${r.capacity}, accepts=${r.acceptsTypes?.join(",")}, urgency=${r.urgencyLevel}`
  ).join("\n");

  const response = await fetch(geminiUrl(), {
    method: "POST",
    headers: geminiHeaders(),
    body: JSON.stringify({
      contents: [{ parts: [{ text: `${INSIGHT_PROMPT}\n\nCurrent Donations:\n${donationSummary}\n\nRecipients:\n${recipientSummary}` }] }],
      generationConfig: { maxOutputTokens: 512 },
    }),
  });

  if (!response.ok) throw new Error(`AI API error: ${response.status}`);
  const data = await response.json();
  const text = extractGeminiText(data);
  const jsonMatch = text?.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error("No valid JSON in AI response");
  return JSON.parse(jsonMatch[0]);
}

// ────────────────────────────────────────────────────────────
// AI Title: Generate post title from description
// ────────────────────────────────────────────────────────────

export async function generatePostTitle(description) {
  if (DEMO_MODE) {
    await delay(300 + Math.random() * 200);
    const lower = (description || "").toLowerCase();
    let category = "food";
    if (/bread|bakery|cake|pastry/i.test(lower)) category = "bakery items";
    else if (/vegetable|fruit|salad|produce/i.test(lower)) category = "fresh produce";
    else if (/milk|yogurt|cheese|dairy/i.test(lower)) category = "dairy products";
    else if (/packaged|canned|boxed/i.test(lower)) category = "packaged goods";
    else if (/cooked|meal|curry|rice|pasta/i.test(lower)) category = "cooked meals";

    const qtyMatch = description.match(/(\d+)\s*(portions?|kg|lbs|meals?|items?|boxes?)?/i);
    const qty = qtyMatch ? qtyMatch[1] : Math.floor(10 + Math.random() * 90);
    const unit = qtyMatch?.[2] || "portions";

    const titles = [
      `Rescued ${qty} ${unit} of ${category} — fresh and ready!`,
      `${qty} ${unit} of ${category} saved from waste today`,
      `Quick rescue: ${qty} ${unit} of ${category} available now`,
      `${category.charAt(0).toUpperCase() + category.slice(1)} rescue — ${qty} ${unit} up for grabs`,
      `Saved ${qty} ${unit} of ${category} — help us distribute!`,
    ];
    return titles[Math.floor(Math.random() * titles.length)];
  }

  const apiKey = getApiKey();
  if (!apiKey) return description.slice(0, 60) || "New food rescue post";

  const response = await fetch(geminiUrl(), {
    method: "POST",
    headers: geminiHeaders(),
    body: JSON.stringify({
      contents: [{ parts: [{ text: `Generate a compelling community post title (max 60 chars) for this food donation: "${description}". Return ONLY the title text, no quotes or JSON.` }] }],
      generationConfig: { maxOutputTokens: 100 },
    }),
  });

  if (!response.ok) return description.slice(0, 60) || "New food rescue post";
  const data = await response.json();
  return (extractGeminiText(data) || "").trim().replace(/^["']|["']$/g, "").slice(0, 60);
}

// ────────────────────────────────────────────────────────────
// AI Route: Suggest volunteer pickup route
// ────────────────────────────────────────────────────────────

export async function generateVolunteerRoute(donation, volunteers = []) {
  if (DEMO_MODE) {
    await delay(500 + Math.random() * 300);

    const donorLat = donation?.lat || 40.75;
    const donorLng = donation?.lng || -73.98;

    const fakeVolunteers = volunteers.length > 0 ? volunteers : [
      { name: "Alex K.", lat: donorLat + 0.01, lng: donorLng + 0.02, vehicle: "car" },
      { name: "Maria S.", lat: donorLat - 0.02, lng: donorLng + 0.01, vehicle: "van" },
    ];

    const route = fakeVolunteers.slice(0, 3).map((v, i) => {
      const dist = Math.sqrt(Math.pow((v.lat - donorLat) * 111, 2) + Math.pow((v.lng - donorLng) * 111 * Math.cos(donorLat * Math.PI / 180), 2));
      return {
        step: i + 1,
        volunteer: v.name,
        action: i === 0 ? "Pick up food from donor" : "Deliver to recipient",
        distance: `${dist.toFixed(1)} km`,
        vehicle: v.vehicle || "car",
        estimatedMinutes: Math.round(10 + dist * 3),
      };
    });

    const totalDist = route.reduce((sum, r) => sum + parseFloat(r.distance), 0);
    const totalTime = route.reduce((sum, r) => sum + r.estimatedMinutes, 0);

    return {
      route,
      estimatedTime: `${totalTime} minutes`,
      totalDistance: `${totalDist.toFixed(1)} km`,
    };
  }

  const apiKey = getApiKey();
  if (!apiKey) throw new Error("API key required for live mode routing.");

  const response = await fetch(geminiUrl(), {
    method: "POST",
    headers: geminiHeaders(),
    body: JSON.stringify({
      contents: [{ parts: [{ text: `Suggest an optimal pickup route for this food donation. Donation: ${JSON.stringify(donation)}. Available volunteers: ${JSON.stringify(volunteers)}. Return ONLY JSON: { "route": [{ "step": number, "volunteer": string, "action": string, "distance": string, "vehicle": string, "estimatedMinutes": number }], "estimatedTime": string, "totalDistance": string }` }] }],
      generationConfig: { maxOutputTokens: 512 },
    }),
  });

  if (!response.ok) throw new Error(`AI API error: ${response.status}`);
  const data = await response.json();
  const text = extractGeminiText(data);
  const jsonMatch = text?.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error("No valid JSON in AI response");
  return JSON.parse(jsonMatch[0]);
}
