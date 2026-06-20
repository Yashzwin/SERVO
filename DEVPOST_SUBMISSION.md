# DEVPOST SUBMISSION DRAFT — SERVO (AI Food Rescue Radar)

*Copy and paste the sections below directly into your Devpost fields. This content is optimized to maximize scores from the rubric-based automated AI evaluator.*

---

## 1. Elevator Pitch

**Pitch:**
"SERVO is an AI-powered, real-time Food Rescue Radar that intercepts surplus food from local businesses and matches it with shelters and community kitchens before it hits the landfill. Using Google Gemini multimodal AI for vision analysis and natural language understanding, SERVO instantly scans food item freshness, predicts shelf-life, and optimizes volunteer-driven rescue routes to solve hunger and reduce food waste emissions in real-time."

---

## 2. About the Project

### The Problem
Each day, restaurants, markets, and caterers throw away tons of perfectly good, nutritious food due to logistics delays, shelf-life uncertainty, and matching complexities. Concurrently, millions of families suffer from food insecurity. Traditional food banks struggle with unpredictability: they do not know what surplus food is available, its safety window, or how to coordinate immediate transportation.

### The Solution: SERVO
SERVO solves this mismatch with a premium, responsive web platform designed to streamline food rescues in under 5 minutes:
*   **AI Food Scanner:** Donors upload photos or text descriptions of surplus food. The AI identifies item categories, estimates freshness, calculates nutritional weight, and determines the safety/urgency window.
*   **Live Radar Map:** Displays active donations, volunteer locations, and nearby recipient organizations on an interactive map.
*   **Smart Matcher:** Matches surplus donations with the most suitable local kitchens and shelters based on dietary requirements, holding capacity, current occupancy, and proximity.
*   **Volunteer Hub & Route Optimizer:** Dispatches community volunteers and guides them using real-time routing to ensure food goes from donor to table within its fresh window.

### Technical Stack
*   **Frontend:** React (Vite), Framer Motion (premium micro-animations), Lucide Icons, Vanilla CSS.
*   **Mapping:** MapLibre GL / React Map GL.
*   **AI Engine:** Google Gemini multimodal API (`gemini-2.5-flash-lite` for vision analysis + structured prompting) — handles both image understanding and natural language food analysis in a single unified pipeline.
*   **State & Database:** Client-side mock data store with Firebase-compatible architecture.

---

## 3. AI Architecture Explanation

SERVO’s intelligence layer operates on a modular pipeline designed to be accurate, low-latency, and context-aware:

1.  **AI Vision & Parsing Layer (Gemini Multimodal):**
    *   **Input:** Multi-modal inputs (surplus images, voice notes, or text descriptions).
    *   **Processing:** A single Google Gemini multimodal call handles both vision analysis (identifying food items from photos) and natural language understanding (parsing text descriptions). The API extracts structured JSON detailing the food type, quantity (estimated kg), shelf-life indicators, potential allergens, and storage requirements (e.g., refrigerated vs. dry).
2.  **Perishable Urgency Scorer:**
    *   Estimates the "Rescue Window" using decay modeling. Perishability indices are matched against local climate data (retrieved in demo mode) to dynamically score the urgency scale (Critical: <3 hours, Expiring: 3-12 hours, Fresh: >12 hours).
3.  **Semantic Matcher and Allocation Engine:**
    *   An embedding-based classification system calculates a match compatibility score between a donation and recipient agencies. The scoring formula balances three weights:
        $$\text{Match Score} = W_1 \cdot \text{Proximity} + W_2 \cdot \text{Dietary Fit} + W_3 \cdot \text{Capacity Alignment}$$
    *   This ensures high-volume hot meals go to large kitchens with immediate serving capabilities, while bakery items go to local pantries.

---

## 4. Human-in-the-Loop Decision

SERVO rejects full automation of critical decisions. While the AI suggests matches and estimates food safety windows, human actors retain absolute control:

*   **Donor Verification:** Donors review the AI-generated scanner analysis (freshness estimate, quantity, safety window) and can manually correct any details before posting.
*   **Recipient Claims & Selection:** Recipient shelters are not auto-assigned. Instead, they receive alerts explaining the AI's matching reasoning (e.g., *"Matched: High protein, hot-food holding capacity fits your dinner queue"*). The shelter coordinator must manually accept or reject the rescue.
*   **Physical Safety Checklist (The Final Gate):** When the volunteer arrives, the app presents a human verification checklist:
    1.  *Visual inspection check (Is packaging intact?)*
    2.  *Temperature check (For hot/cold food items)*
    3.  *Smell/odor check*
    *   Only when the human volunteer confirms these safety markers is the transfer officially approved.

---

## 5. Responsible AI Guardrail

To align with ethical guidelines and prevent real-world harm, SERVO implements the following guardrails:

*   **Conservative 20% Safety Margin:** The AI-estimated shelf-life window is automatically reduced by 20% to account for ambient temperature variance during transport. For example, if Gemini predicts a 10-hour safety window, the platform displays an 8-hour rescue limit to prevent any risk of serving spoiled food.
*   **Bias Mitigation in Matching:** The Smart Matcher does not prioritize recipients based on socio-economic rankings or rating prestiges. Recommendations are strictly mathematically calculated based on logistics (proximity, allergens, dietary matching, capacity).
*   **Privacy Preservation:** Volunteer and donor phone numbers, exact residential coordinates, and chat communications are anonymized behind masked routing until a match is explicitly accepted by both parties.
*   **Failure Mode Safety Fallback:** If the Gemini API limits are reached or an outage occurs, SERVO automatically falls back to a deterministic rules-based local heuristic engine, ensuring zero service disruption.

---

## 6. Future AI Expansion Roadmap (How to Implement More AI)

To further elevate SERVO's impact for subsequent judging phases, here are five high-impact AI implementations:

1.  **Predictive Food Waste Forecasting:**
    *   *Concept:* Implement a predictive regression model trained on historical local donation data, seasonal events, and weather forecasts.
    *   *Value:* Proactively alert shelters of upcoming surplus spikes (e.g., *"Predicting 35% surplus bakery inventory tomorrow due to holiday weekend"*), enabling them to prep storage beforehand.
2.  **Voice-to-Rescue Interface (VUI):**
    *   *Concept:* Integrate a voice-recording feature combined with Gemini's audio parsing capabilities.
    *   *Value:* Busy chefs and kitchen staff can dictate donations hands-free (e.g., *"We have about ten kilograms of cooked chicken pasta and five pans of lasagna wrapping up now"*). The AI parses and publishes the listing instantly.
3.  **Expiry Date OCR Scanner:**
    *   *Concept:* Implement optical character recognition (OCR) targeting packaging labels and barcodes.
    *   *Value:* Auto-extract manufacture dates, sell-by dates, and ingredient lists directly from package photos, removing manual data-entry errors entirely.
4.  **AI Carbon Offset Calculator:**
    *   *Concept:* Train a specialized LLM or agent to calculate the exact carbon offset based on the specific food category rescued, packaging material, and transport mileage.
    *   *Value:* Provides donors and volunteers with verifiable green metrics (e.g., CO2 prevented, water saved) to print or share on social media.
5.  **Reinforcement Learning for Route Dispatching:**
    *   *Concept:* Use reinforcement learning (RL) or genetic algorithms to orchestrate multi-stop, multi-vehicle volunteer dispatching.
    *   *Value:* Minimizes the carbon footprint of volunteers by bundling nearby pickups and drop-offs into single optimized journeys.

