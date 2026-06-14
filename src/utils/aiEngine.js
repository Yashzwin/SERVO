const DEMO_MODE = true;

const AI_API_URL = "https://api.anthropic.com/v1/messages";
const AI_MODEL = "claude-sonnet-4-6";

function getApiKey() {
  return import.meta.env?.VITE_ANTHROPIC_API_KEY || "";
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

const FOOD_ANALYSIS_PROMPT = `You are an AI food waste analyst for SERVO, an Indian food rescue platform. Analyze the following food donation and return a JSON response with these fields:

{
  "category": "cooked" | "raw" | "packaged" | "beverage",
  "freshnessScore": number (0-100),
  "safetyNotes": string,
  "servingSuggestions": string[],
  "recipientMatch": string[],
  "urgencyLevel": "critical" | "high" | "medium" | "low",
  "estimatedMeals": number,
  "storageAdvice": string,
  "tags": string[],
  "aiSuggestion": string
}

Context: The food is being donated in Delhi, India. Consider Indian dietary preferences (vegetarian/non-vegetarian), cultural factors, and local food safety guidelines.

Food description:`;

const MATCHING_PROMPT = `You are an AI matching engine for SERVO, a food rescue platform in Delhi, India. Given a food donation and a list of available recipients, determine the best matches and return a JSON response:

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
- Distance and transport feasibility
- Recipient capacity and current load
- Urgency of the food item
- Time sensitivity

Donation details:`;

const MOCK_FOOD_ANALYSIS = {
  category: "cooked",
  freshnessScore: 72,
  safetyNotes:
    "Food appears to be freshly prepared. Ensure temperature is maintained above 60°C until distribution. Consume within 4 hours of preparation.",
  servingSuggestions: [
    "Serve immediately in disposable plates",
    "Pair with water and basic cutlery",
    "Can be portioned into individual meal boxes for delivery",
  ],
  recipientMatch: ["R002", "R003", "R004"],
  urgencyLevel: "critical",
  estimatedMeals: 45,
  storageAdvice:
    "Keep in insulated containers. Do not refrigerate and reheat. Best served hot within 2 hours.",
  tags: [
    "hot-meals",
    "vegetarian",
    "ready-to-serve",
    "urgent",
    "thali",
  ],
  aiSuggestion:
    "This is freshly prepared vegetarian food with high urgency. Recommend immediate dispatch to the nearest recipient. Robin Hood Army has active volunteers in the area who can begin distribution within 30 minutes. ISKCON Food Relief is also a strong match as they regularly serve vegetarian meals.",
};

const MOCK_MATCHING = {
  matches: [
    {
      recipientId: "R002",
      recipientName: "Robin Hood Army Delhi",
      matchScore: 95,
      reason:
        "Volunteer network with unlimited capacity and active volunteers in Central Delhi. Strong track record of rapid distribution for cooked meals.",
      estimatedPickupTime: "30-45 minutes",
      transportSuggestion:
        "Motorcycle volunteers for fast pickup. Multiple volunteers can coordinate for larger batches.",
    },
    {
      recipientId: "R003",
      recipientName: "ISKCON Food Relief",
      matchScore: 88,
      reason:
        "Large-scale meal service with 500 meals/day capacity. Located within reasonable distance. Accepts vegetarian cooked food.",
      estimatedPickupTime: "45-60 minutes",
      transportSuggestion:
        "Van or auto-rickshaw recommended for safe transport of hot food containers.",
    },
    {
      recipientId: "R004",
      recipientName: "Government Night Shelter",
      matchScore: 72,
      reason:
        "Serves 150 meals/day near AIIMS. Good match for cooked meals but has lower capacity and accepts only cooked and packaged food.",
      estimatedPickupTime: "60-90 minutes",
      transportSuggestion:
        "Auto-rickshaw or small van. Coordinate with shelter staff for timing.",
    },
  ],
  logisticsNotes:
    "All three recipients are within 15km. Priority should be given to the nearest recipient with the highest match score. Food should be transported in insulated containers to maintain temperature.",
  priorityAction:
    "Contact Robin Hood Army Delhi immediately for the fastest response. Their volunteer network can begin distribution within 30 minutes of pickup.",
};

export async function analyzeFoodWithAI(description) {
  if (DEMO_MODE) {
    await delay(1500);

    const wordCount = description.split(/\s+/).length;
    const hasVeg = /vegetarian|veg|paneer|dal|rice|sabzi/i.test(description);
    const hasNonVeg =
      /chicken|mutton|fish|egg|biryani.*chicken|meat/i.test(description);
    const hasPackaged =
      /packaged|sealed|bread|loaves|packets|namkeen/i.test(description);

    let category = "cooked";
    let tags = [];
    if (hasPackaged) {
      category = "packaged";
      tags = ["packaged", "sealed", "long-shelf-life"];
    } else if (hasVeg && !hasNonVeg) {
      tags = ["vegetarian", "hot-meals", "ready-to-serve"];
    } else if (hasNonVeg) {
      tags = ["non-vegetarian", "hot-meals", "ready-to-serve"];
    }

    return {
      ...MOCK_FOOD_ANALYSIS,
      category,
      tags,
      estimatedMeals: Math.max(10, Math.floor(wordCount * 1.5 + Math.random() * 20)),
    };
  }

  const apiKey = getApiKey();
  if (!apiKey) {
    throw new Error(
      "API key not found. Set VITE_ANTHROPIC_API_KEY in your .env file or enable DEMO_MODE."
    );
  }

  const response = await fetch(AI_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: AI_MODEL,
      max_tokens: 1024,
      messages: [
        {
          role: "user",
          content: `${FOOD_ANALYSIS_PROMPT}\n\n${description}`,
        },
      ],
    }),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(
      `AI API error (${response.status}): ${errorBody}`
    );
  }

  const data = await response.json();
  const textContent = data.content?.[0]?.text;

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

export async function findBestMatches(donation, recipients) {
  if (DEMO_MODE) {
    await delay(2000);

    const donationCategory = donation.category || "cooked";
    const matchedRecipients = recipients
      .filter((r) => r.acceptsTypes.includes(donationCategory))
      .map((r) => {
        const distance = Math.sqrt(
          Math.pow((donation.lat - r.lat) * 111, 2) +
            Math.pow((donation.lng - r.lng) * 111 * Math.cos((donation.lat * Math.PI) / 180), 2)
        );
        const distanceScore = Math.max(0, 100 - distance * 2);
        const capacityScore =
          r.capacity === "unlimited" ? 100 : Math.min(100, 70 + Math.random() * 30);

        return {
          recipientId: r.id,
          recipientName: r.name,
          matchScore: Math.round(
            (distanceScore * 0.4 + capacityScore * 0.3 + 70 * 0.3) *
              (donation.expiryStatus === "critical" ? 1.1 : 1)
          ),
          reason: `Best match based on distance (${distance.toFixed(1)}km), capacity, and dietary compatibility with ${donationCategory} food.`,
          estimatedPickupTime:
            distance < 5
              ? "20-30 minutes"
              : distance < 15
                ? "45-60 minutes"
                : "60-90 minutes",
          transportSuggestion:
            distance < 5
              ? "Motorcycle volunteer for fastest response"
              : distance < 15
                ? "Auto-rickshaw or small van"
                : "Van with insulated containers",
        };
      })
      .sort((a, b) => b.matchScore - a.matchScore)
      .slice(0, 3);

    return {
      matches: matchedRecipients,
      logisticsNotes:
        "Routes optimized for minimum travel time. All recipients accept this food category.",
      priorityAction:
        matchedRecipients.length > 0
          ? `Contact ${matchedRecipients[0].recipientName} first for the fastest response.`
          : "No suitable recipients found. Consider expanding search radius.",
    };
  }

  const apiKey = getApiKey();
  if (!apiKey) {
    throw new Error(
      "API key not found. Set VITE_ANTHROPIC_API_KEY in your .env file or enable DEMO_MODE."
    );
  }

  const promptPayload = `
${MATCHING_PROMPT}

Donation:
- ID: ${donation.id}
- Donor: ${donation.donor}
- Type: ${donation.type}
- Category: ${donation.category}
- Quantity: ${donation.quantity} (${donation.kg}kg)
- Location: ${donation.location} (${donation.lat}, ${donation.lng})
- Expires in: ${donation.expiresIn}
- Description: ${donation.description}

Recipients:
${recipients
  .map(
    (r) =>
      `- ${r.id} (${r.name}): Type=${r.type}, Capacity=${r.capacity}, Accepts=${r.acceptsTypes.join(",")}, Location=${r.location} (${r.lat}, ${r.lng}), People Served=${r.peopleServed}, Urgency=${r.urgencyLevel}`
  )
  .join("\n")}
`;

  const response = await fetch(AI_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: AI_MODEL,
      max_tokens: 1500,
      messages: [
        {
          role: "user",
          content: promptPayload,
        },
      ],
    }),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(
      `AI API error (${response.status}): ${errorBody}`
    );
  }

  const data = await response.json();
  const textContent = data.content?.[0]?.text;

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
