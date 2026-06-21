<div align="center">

# 🍊 SERVO — AI-Powered Food Rescue Platform

### *"Connecting surplus food to those in need, powered by AI"*

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![Gemini AI](https://img.shields.io/badge/Gemini-2.5-4285F4?logo=google&logoColor=white)
![HuggingFace](https://img.shields.io/badge/HuggingFace-FLUX-FFD21E?logo=huggingface&logoColor=black)
![Firebase](https://img.shields.io/badge/Firebase-Firestore-FFCA28?logo=firebase&logoColor=black)
![MapLibre](https://img.shields.io/badge/MapLibre-GL-326CE5?logo=mapbox&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green)

**Built for USAII Global AI Hackathon 2026**

</div>

---

## 🚨 The Problem

Food waste is one of the most solvable crises of our time — yet it keeps getting worse.

| Stat | Value |
|------|-------|
| 🗑️ Food wasted in the US annually | **40%** — 80 million tons |
| 😔 Americans facing food insecurity | **44 million** people |
| 💸 Economic value of wasted food | **$408 billion** per year |
| 🌍 Contribution to greenhouse gas emissions | **8–10%** of global total |

**Current solutions are broken:**
- **Manual and slow** — Food banks rely on phone calls and spreadsheets
- **Fragmented** — Donors, volunteers, and recipients operate in silos
- **No intelligence** — No AI to predict demand, match supply, or optimize routes
- **No real-time coordination** — Perishable food expires before it reaches anyone

> **SERVO bridges the gap** with AI-powered food analysis, smart matching, and real-time volunteer coordination — turning food waste into food rescue.

---

## 💡 Solution Overview

SERVO connects three personas across the full food rescue lifecycle:

```
  DONOR                 AI LAYER               RECIPIENT              VOLUNTEER
    │                      │                       │                      │
    ├── Posts surplus ──→ AI Analyzes food ──→ AI Matches ──→           │
    │                      │   ↕                  │                      │
    │                      │ Generates images     │ ← Claims donation   │
    │                      │ Smart insights       │                      │
    │                      │                      │                AI suggests
    │                      │                      │                optimal routes
    │                      │                      │                      │
    │                      │                  Delivers ◄── Volunteers
    │                      │                  + Completes
    ▼                      ▼                       ▼                      ▼
  Donate ─────────→ Analyze ─────────→ Match ─────────→ Claim ──────→ Deliver ──→ Track
```

**Three User Personas:**

| Persona | Role | Key Actions |
|---------|------|-------------|
| 🍽️ **Donor** | Restaurant, caterer, or individual with surplus food | Describe food → AI analyzes → Post donation |
| 🤲 **Recipient** | Food bank, shelter, or individual in need | Browse map → Claim donation → Pickup or receive delivery |
| 🚗 **Volunteer** | Community member willing to deliver | Accept pickup requests → Navigate routes → Complete delivery |

**AI handles the intelligence; humans make the final decisions.**

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                            SERVO Architecture                               │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌──────────────┐    ┌──────────────────────────────────────────────────┐   │
│  │  User Input  │───▶│              React 19 Frontend                   │   │
│  │  (Browser)   │    │  Vite 8 · Framer Motion · MapLibre · Recharts   │   │
│  └──────────────┘    └────────────────────┬─────────────────────────────┘   │
│                                           │                                 │
│                          ┌────────────────┼────────────────┐                │
│                          ▼                ▼                ▼                │
│               ┌──────────────┐  ┌──────────────┐  ┌──────────────┐         │
│               │  Gemini 2.5  │  │ HuggingFace  │  │   Firebase   │         │
│               │  Flash API   │  │ FLUX / SDXL  │  │  Firestore   │         │
│               │              │  │              │  │              │         │
│               │ • Food       │  │ • Food       │  │ • Real-time  │         │
│               │   analysis   │  │   image gen  │  │   sync       │         │
│               │ • Vision     │  │ • Community  │  │ • Cross-     │         │
│               │ • Matching   │  │   post art   │  │   device     │         │
│               │ • Insights   │  │              │  │   sharing    │         │
│               │ • Chat       │  │              │  │              │         │
│               │ • Routing    │  │              │  │              │         │
│               └──────────────┘  └──────────────┘  └──────────────┘         │
│                          │                │                │                │
│                          └────────────────┼────────────────┘                │
│                                           ▼                                 │
│                               ┌──────────────────┐                         │
│                               │   localStorage   │                         │
│                               │  (Primary Store)  │                         │
│                               │  Instant reads    │                         │
│                               │  User-scoped      │                         │
│                               └──────────────────┘                         │
│                                                                             │
│               ┌──────────────────────────────────┐                         │
│               │     Express Backend (Port 8787)  │                         │
│               │  • HuggingFace image gen proxy   │                         │
│               │  • Gemini backend fallback       │                         │
│               │  • Workspace image serving       │                         │
│               └──────────────────────────────────┘                         │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

**Data Flow:**
- **localStorage** is the primary data store — instant reads, never silently fails
- **Firebase Firestore** provides secondary sync — fire-and-forget for cross-device sharing
- **Express backend** proxies HuggingFace image generation (avoids CORS, handles long timeouts)
- **Vite dev server** proxies `/api` routes to the backend seamlessly

---

## 🤖 AI Features (8 Integrated Capabilities)

### 1. 🍽️ AI Food Analysis
> *Powered by Gemini 2.5 Flash*

Describe any food item in natural language and get instant analysis:
- **Category classification** — Cooked, Raw, Bakery, Packaged, Dairy
- **Urgency assessment** — Critical / High / Medium / Low based on shelf life
- **Safety notes** — Advisory warnings with storage and handling guidance
- **CO2 impact** — Estimated carbon emissions prevented by rescuing this food
- **Dietary tags** — Vegetarian, vegan, halal, gluten-free, nut-free detection
- **Temperature hints** — Hot, cold, frozen, or room temperature parsing

```
Input:  "30 portions of chicken biryani, hot and fresh, prepared 1 hour ago"
Output: Category: Cooked Meal | Urgency: High | Shelf Life: 6h | CO2: 45kg
        Tags: [halal] | Temp: hot | Safety: "Serve within 4 hours of preparation"
```

### 2. 📸 AI Vision
> *Powered by Gemini Vision*

Detect and identify food items from uploaded photographs:
- Object detection and food classification
- Portion estimation from visual analysis
- Quality assessment from photo evidence
- Works with any camera — mobile or desktop

### 3. 🎯 Smart Matching
> *Weighted algorithm + Gemini reasoning*

Recipients are matched to donations using a multi-factor scoring system:

| Factor | Weight | Description |
|--------|--------|-------------|
| 📍 Distance | **35%** | Proximity between donor and recipient |
| 📦 Capacity | **25%** | Recipient's ability to handle the donation size |
| ⏰ Urgency | **25%** | Time-sensitivity of the food |
| 🏷️ Category | **15%** | Dietary and food type compatibility |

Gemini provides **explainable reasoning** for each match: *"This match was suggested because the food bank is 2.3 km away, can handle 30 portions, and the food expires in 4 hours."*

### 4. 💬 AI Chat Assistant
> *Multi-turn conversation for food rescue guidance*

A floating chat assistant available on every page that helps with:
- Food safety questions and best practices
- Donation workflow guidance
- Platform navigation ("Take me to the map")
- Volunteer coordination tips
- Real-time answers powered by Gemini with SERVO's safety-first system prompt

### 5. 🎨 AI Image Generation
> *Powered by HuggingFace FLUX / Stable Diffusion XL*

Generate realistic food preview images for donations that don't have photos:
- Text-to-image from food descriptions
- High-quality, appetizing previews
- Cached per donation to avoid regeneration
- Proxied through Express backend to handle 30–60s generation times

### 6. 📊 AI Smart Insights
> *Real-time bottleneck analysis and demand prediction*

The Impact Dashboard uses Gemini to analyze donation data and surface:
- **Bottleneck detection** — *"Most donations expire before pickup on Fridays"*
- **Demand prediction** — *"Soup donations in this area see 3x claims in winter"*
- **Route optimization suggestions** — *"Consolidating 3 nearby pickups saves 45 minutes"*
- **Trend analysis** — Weekly rescue patterns and growth metrics

### 7. ✍️ AI Post Titles
> *Compelling title generation for community posts*

In the Community Feed, users can generate catchy post titles from their rescue stories:
- Transforms plain descriptions into engaging headlines
- Contextual to food rescue (not generic AI titles)
- One-click generation with manual override

### 8. 🗺️ AI Volunteer Routing
> *Optimized multi-stop delivery routes*

Volunteers see AI-optimized routing for multi-stop deliveries:
- OSRM-powered route calculation
- Two-leg routes: volunteer → donor → recipient
- Real-time drive time estimates
- Drive-time vs. shelf-life validation to prevent unsafe claims

---

## 🤝 Human-in-the-Loop Design

SERVO's core principle: **AI informs, humans decide.** Every critical action requires human judgment.

| Stage | AI Role | Human Role |
|-------|---------|------------|
| 🍽️ **Food Safety** | Provides advisory notes, citations, safety flags | **Verifies food is safe** before posting |
| 📝 **Donation Posting** | Analyzes food, generates category/urgency/CO2 | **Confirms and posts** the donation |
| 🤝 **Claim Flow** | Calculates drive-time, flags shelf-life risks | **Chooses** to claim or pass |
| 🚗 **Volunteer Acceptance** | Shows nearby requests, suggests optimal routes | **Decides** which pickups to accept |
| ✅ **Delivery Completion** | — | **Pure human action** — confirms delivery on-site |

> *"Not every surplus meal should be donated, but every surplus meal should get the safest possible decision."*

---

## 🛡️ Responsible AI Guardrails

SERVO implements comprehensive guardrails to ensure AI is used safely and ethically:

| Guardrail | Implementation |
|-----------|---------------|
| 🔒 **AI never declares food safe** | Advisory notes only, always with USDA/FDA citations |
| ⏱️ **20% safety margin** | Shelf-life estimates include buffer time built into every calculation |
| 🚗 **Drive-time validation** | Compares estimated drive time against remaining shelf life — blocks unsafe claims |
| 💡 **Explainable matching** | "Why this match?" shows full reasoning for every AI recommendation |
| ✏️ **User override** | Users can override any AI suggestion at any point — no forced paths |
| ⚖️ **No demographic bias** | Matching based on logistics only: distance, capacity, urgency, category |
| 🧹 **Input sanitization** | Prevents prompt injection — strips control chars, backticks, limits to 2000 chars |

**Additional Safety Measures:**
- Low-confidence analyses are flagged with uncertainty scores
- AI does NOT share personal information without explicit consent
- Human coordinator review is recommended for risky or uncertain cases
- Fallback paths are suggested when no safe match is available before freshness window closes

---

## 🧰 Tech Stack

| Technology | Purpose | Version |
|-----------|---------|---------|
| [React](https://react.dev/) | Frontend UI framework | 19.2 |
| [Vite](https://vite.dev/) | Build tool & dev server | 8.0 |
| [React Router](https://reactrouter.com/) | Client-side routing | 7.17 |
| [Gemini 2.5 Flash](https://ai.google.dev/) | AI text analysis, vision, chat, routing | 2.0 Flash |
| [HuggingFace FLUX](https://huggingface.co/) | AI image generation | FLUX / SDXL |
| [Firebase Firestore](https://firebase.google.com/) | Real-time database & cross-device sync | 12.14 |
| [MapLibre GL](https://maplibre.org/) | Interactive maps with custom styling | 5.24 |
| [react-map-gl](https://visgl.github.io/react-map-gl/) | React bindings for MapLibre | 8.1 |
| [OSRM](http://project-osrm.org/) | Open-source routing engine for directions | — |
| [Framer Motion](https://www.framer.com/motion/) | Page transitions & animations | 12.40 |
| [Recharts](https://recharts.org/) | Data visualization & charts | 3.8 |
| [React Hot Toast](https://react-hot-toast.com/) | Toast notifications | 2.6 |
| [Lucide React](https://lucide.dev/) | Icon library | 1.18 |
| [Express](https://expressjs.com/) | Backend API server | 5.2 |
| [Three.js](https://threejs.org/) | 3D particle effects | 0.184 |
| [date-fns](https://date-fns.org/) | Date formatting & manipulation | 4.4 |

---

## 🧪 Complete Testing Guide

### Setup

```bash
# 1. Clone the repository
git clone https://github.com/your-org/food-waste-rescue-radar.git
cd food-waste-rescue-radar

# 2. Copy environment template and add your API keys
cp .env.example .env
# Edit .env and add:
#   VITE_GEMINI_API_KEY=your_gemini_key_here
#   VITE_HF_API_TOKEN=your_huggingface_token_here

# 3. Install dependencies
npm install

# 4. Start both frontend and backend
npm run dev
# Frontend: http://localhost:5173
# Backend:  http://localhost:8787

# 5. Open the app
open http://localhost:5173
```

---

### Test Flow 1: Post a Donation (Donor Persona)

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Click **"Start Rescuing"** or navigate to `/scanner` | Onboarding modal appears |
| 2 | Drop a pin on the map, enter phone number, skip name | Profile created, pin validated (must be on land) |
| 3 | Type: *"30 portions of chicken biryani, hot and fresh"* | Text appears in input field |
| 4 | Click **"Analyze with AI"** | Loading spinner → AI analysis appears |
| 5 | Verify analysis card shows | Category, urgency, shelf life, CO2 saved, safety notes |
| 6 | Optionally upload a photo or click **"AI Generate"** | Photo preview or AI-generated image appears |
| 7 | Click **"Post Donation"** | Toast success notification |
| 8 | Scroll to **"My Donations"** section | Donation appears with ✅ "available" badge |

---

### Test Flow 2: Claim a Donation (Self-Pickup)

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Go to **Settings → Logout** | Returned to onboarding |
| 2 | Onboard with a **DIFFERENT phone number** | New profile created |
| 3 | Navigate to `/map` | Map loads with color-coded markers (🔴 critical, 🟠 expiring, 🟢 fresh) |
| 4 | Click **"Claim This Donation"** on any available marker | Claim wizard opens (4 steps) |
| 5 | **Step 1:** Choose **"Self Pickup"** | Advances to step 2 |
| 6 | **Step 2:** Select portions (try partial claim — fewer than available) | Portion slider updates |
| 7 | **Step 3:** Enter drive time (try 10 minutes) | Drive-time validation runs |
| 8 | **Step 4:** Review summary and confirm | Navigates to `/active-pickup` |
| 9 | Verify route map loads | Two-leg route visible with donor pin |
| 10 | Click **"Complete Pickup"** | Navigates to home, stats updated on leaderboard |

---

### Test Flow 3: Volunteer Delivery

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Log out and onboard with a **THIRD phone number** | New volunteer profile |
| 2 | Navigate to `/volunteer` | Volunteer hub loads with nearby requests |
| 3 | Click **"Accept Pickup"** on a `volunteer_requested` donation | Confirmation prompt |
| 4 | Verify navigation to `/active-delivery` | Two-leg route: you → donor → recipient |
| 5 | Click **"Complete Delivery"** | Stats updated, navigated to home |
| 6 | Check leaderboard | Rescue count incremented |

---

### Test Flow 4: Community Feed

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Navigate to `/community` | Feed loads with seeded rescue stories |
| 2 | Click **"AI Title"** on a new post | AI generates a compelling title |
| 3 | Write a rescue story, add meals count and CO2 saved | Form fields populated |
| 4 | Click **"Post Rescue"** | Post appears at the top of the feed |
| 5 | Click ❤️ on a post | Like count increments |
| 6 | Add a comment on a post | Comment appears below the post |

---

### Test Flow 5: AI Features

| Feature | How to Test | Expected Result |
|---------|-------------|-----------------|
| 🍽️ AI Analysis | `/scanner` → type "burger" or "rasgulla" | AI analyzes and categorizes correctly |
| 💬 AI Chat | Click chat bubble (bottom-right) → ask *"How do I donate food safely?"* | Multi-turn response with safety guidance |
| 🎯 Smart Match | `/match` → fill the form → submit | AI-powered ranked matches with reasoning |
| 📊 AI Insights | `/impact` → view dashboard | AI-generated bottleneck analysis appears |
| 🏆 Leaderboard | `/leaderboard` | Rankings with badge tiers (🥇🥈🥉 + custom) |

---

### Test Flow 6: Map & Filters

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Navigate to `/map` | Map loads centered on your pinned location |
| 2 | Observe color-coded markers | 🔴 critical (< 3h), 🟠 expiring (3–12h), 🟢 fresh (> 12h) |
| 3 | Click filter chips: All, Meals, Produce, Bakery, Packaged | Markers filter by category |
| 4 | Click a marker | Popup shows food image, details, expiry countdown |
| 5 | Verify mock donations | Realistic expiry times (3h, 5h, 6h, 24h, 72h) |
| 6 | Check images | Mock donations display AI-generated food images |

---

### Test Flow 7: Settings & Profile

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Navigate to `/settings` | Current profile displayed |
| 2 | Edit name and phone | Fields update |
| 3 | Drop a new pin on the map | Land validation works ✅ |
| 4 | Try dropping pin in the ocean | Error message: "Please place the pin on land" 🌊 |
| 5 | Click **Save** | Toast confirmation, changes persist on refresh |

---

## 📁 Project Structure

```
src/
├── components/              # Reusable UI components
│   ├── FoodScanner.jsx      # AI food analysis + donation posting
│   ├── LiveRadarMap.jsx     # Interactive map with claim flow
│   ├── SmartMatcher.jsx     # AI-powered recipient matching
│   ├── CommunityFeed.jsx    # Social feed with posts/comments
│   ├── Leaderboard.jsx      # Gamified rankings
│   ├── ImpactDashboard.jsx  # Impact stats + charts
│   ├── AiChatAssistant.jsx  # Global floating AI chat
│   ├── HeroSection.jsx      # Landing page hero
│   ├── WelcomeModal.jsx     # Onboarding wizard
│   ├── ResponsibleAI.jsx    # Responsible AI showcase section
│   ├── Navbar.jsx           # Navigation bar
│   ├── Footer.jsx           # Footer
│   ├── ErrorBoundary.jsx    # React error boundary
│   ├── LoadingFallback.jsx  # Suspense fallback
│   ├── RequireAuth.jsx      # Auth guard (onboarding check)
│   ├── GlassCard.jsx        # Glassmorphism card component
│   ├── TextReveal.jsx       # Animated text reveal
│   ├── AnimatedCounter.jsx  # Counter animation
│   ├── MorphBlob.jsx        # Animated blob background
│   ├── ParticleBurst.jsx    # Particle effects
│   ├── NameModal.jsx        # Name entry modal
│   └── ScrollVideoSection.jsx # Scroll-driven video section
│
├── pages/                   # Route-level pages
│   ├── Volunteer.jsx        # Volunteer delivery hub
│   ├── ActivePickup.jsx     # Self-pickup tracking with map
│   ├── ActiveDelivery.jsx   # Volunteer delivery tracking
│   ├── Settings.jsx         # User profile settings
│   ├── About.jsx            # About page
│   ├── AiEthics.jsx         # AI ethics & principles page
│   ├── NotFound.jsx         # 404 page
│   └── Docs.jsx             # Documentation page
│
├── utils/                   # Core business logic
│   ├── aiEngine.js          # Gemini AI integration (analysis, vision, matching, insights, routing)
│   ├── aiChatEngine.js      # AI chat conversation engine
│   ├── donationStore.js     # Donation CRUD + localStorage + Firestore sync
│   ├── appStore.js          # Global stats store
│   ├── foodImageGenerator.js # HuggingFace image generation client
│   ├── userProfile.js       # User profile management
│   ├── geo.js               # Geolocation utilities & proximity filtering
│   ├── storage.js           # localStorage helpers (user-scoped)
│   ├── deviceId.js          # Device fingerprinting
│   ├── onboarding.js        # Onboarding trigger management
│   ├── firebase.js          # Firebase initialization
│   └── liquidMotion.js      # Custom animation utilities
│
├── data/                    # Static & mock data
│   ├── mockDonations.js     # Seeded mock donation data
│   ├── mockRecipients.js    # Mock recipient organizations
│   └── impactStats.js       # Global stats, weekly data, category breakdowns
│
backend/
├── server.js                # Express server (port 8787)
└── routes/
    └── imageGen.js          # HuggingFace image generation API endpoint
```

---

## ⚠️ Known Limitations

| Limitation | Details | Production Fix |
|-----------|---------|----------------|
| 📊 **Client-side stats (can be gamed)** | Rescue/kilogram/post counts are incremented client-side and synced via Firestore. A user could manipulate localStorage to inflate stats. | Server-side atomic counters with authentication |
| 🔑 **API keys in .env** | Gemini and HuggingFace keys stored in `.env` (gitignored) | Proxy all AI calls through backend to prevent client-side exposure |
| 🔐 **No real authentication** | Phone-based identity without SMS verification | Add Firebase Auth or OTP verification |
| 🗂️ **Mock data** | Seeded mock donations demonstrate platform capabilities | Real multi-device testing requires Firebase deployment |
| 📱 **No PWA support** | Not installable as a Progressive Web App | Add service worker and manifest |
| 🔄 **Offline mode** | Requires network for AI features | Add offline queue with background sync |

---

## 🙏 Built With

| Technology | Link |
|-----------|------|
| React 19 | [react.dev](https://react.dev/) |
| Vite 8 | [vite.dev](https://vite.dev/) |
| Google Gemini 2.5 Flash | [ai.google.dev](https://ai.google.dev/) |
| HuggingFace | [huggingface.co](https://huggingface.co/) |
| Firebase Firestore | [firebase.google.com](https://firebase.google.com/) |
| MapLibre GL JS | [maplibre.org](https://maplibre.org/) |
| OSRM | [project-osrm.org](http://project-osrm.org/) |
| Framer Motion | [framer.com/motion](https://www.framer.com/motion/) |
| Recharts | [recharts.org](https://recharts.org/) |
| React Hot Toast | [react-hot-toast.com](https://react-hot-toast.com/) |
| Lucide Icons | [lucide.dev](https://lucide.dev/) |
| Express | [expressjs.com](https://expressjs.com/) |
| Three.js | [threejs.org](https://threejs.org/) |

---

## 👥 Team

### 🍊 SERVO

*Built for USAII Global AI Hackathon 2026*

> *"Not every surplus meal should be donated, but every surplus meal should get the safest possible decision."*

---

<div align="center">

**🍽️ Every meal rescued is a meal someone needed.**

**Star ⭐ this repo if SERVO inspired you.**

</div>
