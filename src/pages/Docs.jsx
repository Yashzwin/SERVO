import { useState, useMemo, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookOpen, ScanLine, Map, Users, BarChart3,
  ShieldCheck, ChevronRight, ChevronDown,
  MessageCircle, Zap, Search, Settings,
  Wrench, X, ArrowLeft
} from 'lucide-react';
import { Link } from 'react-router-dom';

/* ── Helpers ── */
function Bold({ text }) {
  if (!text) return null;
  return text.split('**').map((part, i) =>
    i % 2 === 1 ? <strong key={i} style={{ color: '#0f172a', fontWeight: 600 }}>{part}</strong> : part
  );
}

function Code({ text }) {
  if (!text) return null;
  const parts = text.split(/(`[^`]+`)/g);
  return parts.map((part, i) => {
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code key={i} style={{
          padding: '1px 6px', borderRadius: 4, fontSize: 12,
          background: '#f1f5f9', color: '#e11d48', fontFamily: 'monospace',
        }}>
          {part.slice(1, -1)}
        </code>
      );
    }
    return <Bold key={i} text={part} />;
  });
}

/* ── All docs data ── */
const SECTIONS = [
  {
    id: 'getting-started',
    title: 'Getting Started',
    icon: <BookOpen size={18} />,
    color: '#F97316',
    subsections: [
      {
        id: 'what-is-servo',
        title: 'What is SERVO?',
        content: 'SERVO is an AI-powered food rescue platform that connects food donors with recipients in need. It uses artificial intelligence to analyze food donations, match them with the best recipients, and track the environmental impact of rescued food.\n\n**Core Mission:** Reduce food waste by making it easy for anyone to donate surplus food to shelters, food banks, and community organizations.\n\n**How it works:**\n- You describe your food in the AI Scanner\n- AI analyzes category, safety, urgency, and meal count\n- AI matches the donation to nearby recipients based on distance, capacity, and food type\n- Volunteers pick up and deliver the food\n- Your impact is tracked in real-time on the dashboard',
      },
      {
        id: 'quick-start',
        title: 'Quick Start Guide',
        content: '**Step 1: Set up your profile**\nWhen you first visit SERVO, a welcome modal asks for your name, phone, and location. This creates your profile and enables personalized features.\n\n**Step 2: Post a food donation**\nNavigate to the Scanner page. Describe your food in the text box — type, quantity, storage conditions. Click Analyze with AI and the system will analyze your donation.\n\n**Step 3: Review the analysis**\nThe AI returns a detailed breakdown: food category, freshness score, estimated meals, CO2 saved, urgency level, storage advice, and safety notes.\n\n**Step 4: Post the donation**\nClick Post Donation to make it visible on the Live Radar Map. Recipients and volunteers can now see and claim your donation.\n\n**Step 5: Track your impact**\nVisit the Impact Dashboard to see your personal stats: rescues, kg saved, CO2 prevented, and meals fed.',
      },
      {
        id: 'account-setup',
        title: 'Account & Profile',
        content: 'SERVO uses a phone-based identity system. Your profile is tied to your phone number, so your stats, donations, and leaderboard position follow you across devices.\n\n**Profile fields:**\n- **Name** — displayed on the leaderboard and used for volunteer assignments\n- **Phone** — your unique identifier across the platform\n- **Location** — used for nearby matching and map display\n\n**How to update:**\nGo to Settings to update your profile information. Changes sync immediately across all features.\n\n**Privacy:**\nYour phone number is stored securely. Other users see your name but never your phone number.',
      },
    ],
  },
  {
    id: 'ai-scanner',
    title: 'AI Food Scanner',
    icon: <ScanLine size={18} />,
    color: '#F97316',
    subsections: [
      {
        id: 'scanner-overview',
        title: 'Overview',
        content: 'The AI Food Scanner is SERVO\'s core feature. It uses artificial intelligence to analyze your food donations in real-time, providing safety assessments, meal estimates, and matching recommendations.\n\n**What the AI analyzes:**\n- **Food category** — cooked, raw, bakery, packaged, or dairy\n- **Freshness score** — 0 to 100 based on storage conditions and time\n- **Shelf life** — estimated hours remaining before the food expires\n- **Urgency level** — critical, high, medium, or low\n- **Safety notes** — food safety guidelines specific to this food type\n- **Storage advice** — how to keep the food safe until pickup\n- **Meal estimate** — how many people can be fed\n- **CO2 saved** — environmental impact in kilograms\n- **Dollar value** — economic value of the rescued food\n- **AI suggestion** — personalized recommendation for this donation\n- **Recipient match** — which organizations should receive this food',
      },
      {
        id: 'scanner-how-to',
        title: 'How to Use',
        content: '**Writing a good description:**\nThe AI works best when you provide specific details. Include:\n- **Food type** — biryani, mixed vegetables, bread loaves\n- **Quantity** — 50 portions, 10 kg, 20 boxes\n- **Temperature** — hot, refrigerated, room temperature\n- **Time** — cooked 2 hours ago, pickup needed in 4 hours\n- **Dietary info** — vegetarian, halal, gluten-free\n\n**Examples of good descriptions:**\n- 50 portions of hot biryani, cooked 1 hour ago, stored in insulated containers\n- 20 kg of fresh mixed vegetables from market surplus, refrigerated\n- 30 bread loaves and 15 pastries from bakery, packaged in boxes, room temperature\n\n**What happens after you click Analyze:**\n1. Your description is sent to the AI\n2. The AI parses food type, quantity, temperature, and timing\n3. A detailed analysis is generated with safety scores and recommendations\n4. An AI-generated image preview of the food appears\n5. You review everything and click Post Donation to make it live',
      },
      {
        id: 'scanner-results',
        title: 'Understanding Results',
        content: '**Freshness Score (0-100):**\n- 80-100: Very fresh, long shelf life remaining\n- 60-79: Good condition, moderate shelf life\n- 40-59: Acceptable, should be picked up soon\n- 20-39: Urgent, limited time remaining\n- 0-19: Critical, immediate pickup required\n\n**Urgency Levels:**\n- **Critical** — expires within 2 hours, needs immediate dispatch\n- **High** — expires within 6-12 hours, priority matching\n- **Medium** — expires within 24 hours, standard matching\n- **Low** — expires in 24-72 hours, flexible scheduling\n\n**Safety Notes:**\nThe AI provides food safety guidelines relevant to your food type. For example, cooked food must be held above 140F, while dairy must stay below 40F.\n\n**Storage Advice:**\nCategory-specific instructions for keeping food safe until pickup. Includes temperature requirements, container types, and handling procedures.',
      },
      {
        id: 'scanner-image-gen',
        title: 'AI Image Generation',
        content: 'After the AI analysis completes, SERVO automatically generates a photo preview of the food.\n\n**How it works:**\n1. Your food description is converted to an image prompt\n2. The AI generates a realistic food photograph\n3. The image appears in the results panel with a fade-in animation\n\n**If image generation fails:**\nA styled placeholder appears instead. This is non-blocking — the rest of the analysis works normally.',
      },
    ],
  },
  {
    id: 'ai-chat',
    title: 'AI Chat Assistant',
    icon: <MessageCircle size={18} />,
    color: '#8B5CF6',
    subsections: [
      {
        id: 'chat-overview',
        title: 'Overview',
        content: 'The AI Chat Assistant provides instant answers about food safety, storage, the SERVO app, and volunteering. It remembers your conversation context.\n\n**How to open:**\nClick the sparkle icon next to Settings in the Navbar. A panel slides in from the right side of the screen.\n\n**What it can do:**\n- Answer food safety questions\n- Give storage advice for any food type\n- Explain how SERVO features work\n- Provide environmental impact information\n- Give direct links to app pages (Scanner, Map, Volunteer, etc.)\n- Remember the context of your conversation\n\n**Quick actions:**\nWhen the chat is empty, four quick action buttons appear: Food Safety, How to Post, View Map, Volunteer. Click any to get an instant answer.',
      },
      {
        id: 'chat-formatting',
        title: 'Message Formatting',
        content: 'The chat assistant renders messages with rich formatting:\n\n**Bold text:** Key terms appear in bold for emphasis\n**Bullet points:** Lists use clean bullet markers\n**Page links:** The AI can link directly to app pages\n**Clickable links:** Links are orange and underlined\n\n**Page links the AI can provide:**\n- **[Go to Scanner](/scanner)** — analyze food donations with AI\n- **[Open Map](/map)** — see active donations and recipients nearby\n- **[Volunteer](/volunteer)** — accept pickup requests\n- **[Impact](/impact)** — view personal and community impact stats\n- **[Community](/community)** — see posts from other rescuers\n- **[Leaderboard](/leaderboard)** — community rankings\n- **[Settings](/settings)** — manage profile',
      },
      {
        id: 'chat-conversation',
        title: 'Conversation Context',
        content: 'The chat maintains full conversation history. Each message you send includes all previous messages, so the AI understands context.\n\n**Example conversation:**\n- You: How do I store cooked rice?\n- AI: Cooked rice must be refrigerated within **1 hour** (not 2 like other foods). Store below 40F.\n- You: How long does it last?\n- AI: Cooked rice lasts **3-4 days** in the fridge. Reheat to 165F before serving.\n\n**Tips:**\n- Ask follow-up questions — the AI remembers context\n- Be specific about food types for better answers\n- The AI can link to relevant app pages\n- Press Escape or click the overlay to close the panel',
      },
    ],
  },
  {
    id: 'smart-matching',
    title: 'Smart AI Matching',
    icon: <Zap size={18} />,
    color: '#22C55E',
    subsections: [
      {
        id: 'matching-overview',
        title: 'Overview',
        content: 'SERVO\'s Smart Matching engine uses AI to pair food donations with the best possible recipients. It considers multiple factors to ensure food reaches the right organization efficiently.\n\n**The matching process:**\n1. You post a donation with location and food details\n2. The AI collects all active recipients within 50km\n3. Each recipient is scored 0-100 based on weighted factors\n4. Top 3 matches are presented with pickup times and transport suggestions\n5. Urgent donations get priority routing\n\n**Why AI matching matters:**\nWithout AI, donors would manually search for recipients, potentially missing better matches. The AI considers distance, capacity, food compatibility, and urgency simultaneously.',
      },
      {
        id: 'matching-factors',
        title: 'Matching Factors',
        content: '**Distance Score (35% weight):**\nCalculated using accurate great-circle distance. Closer recipients rank significantly higher.\n\n**Capacity Score (25% weight):**\nHow well the recipient can handle the donation volume. Organizations with larger capacity score higher.\n\n**Urgency Compatibility (25% weight):**\nMatches the donation urgency level with the recipient urgency level. Critical donations to high-urgency recipients get bonus points.\n\n**Category Bonus (15% weight):**\nSome recipients specialize in certain food types. Shelters prefer cooked food, food banks prefer packaged goods.\n\n**Final scoring:**\nAll factors are combined using weighted averages, then multiplied by an urgency multiplier. Only recipients within 50km are considered.',
      },
      {
        id: 'matching-results',
        title: 'Understanding Match Results',
        content: '**Match Score (0-100):**\nThe overall quality of this match. Higher is better. Scores above 80 are excellent matches.\n\n**Reason:**\nA human-readable explanation of why this recipient was matched. Includes distance, capacity, and specialization details.\n\n**Estimated Pickup Time:**\nBased on distance, food urgency, and transport requirements.\n\n**Transport Suggestion:**\nVehicle recommendation based on distance and quantity:\n- Under 3km, 20 or fewer portions: Volunteer car with insulated bags\n- Under 10km: Volunteer vehicle with insulated containers\n- Over 10km or 50+ portions: SUV, cargo van, or box truck\n\n**Priority Action:**\nThe single most important next step — usually contacting the top-ranked recipient.',
      },
    ],
  },
  {
    id: 'live-map',
    title: 'Live Radar Map',
    icon: <Map size={18} />,
    color: '#F97316',
    subsections: [
      {
        id: 'map-overview',
        title: 'Overview',
        content: 'The Live Radar Map shows all active food donations and recipients in real-time.\n\n**What you can see:**\n- Available donations (green markers)\n- Claimed donations (orange markers)\n- Recipient organizations (blue markers)\n- Donation details on click\n\n**Map features:**\n- Real-time updates\n- Custom markers with food category icons\n- Clustering for dense areas\n- Distance calculation from your location',
      },
      {
        id: 'map-claiming',
        title: 'Claiming Donations',
        content: '**How to claim:**\n1. Open the Map page\n2. Click on any green (available) donation marker\n3. Review the details: food type, quantity, urgency, expiry time\n4. Click Claim — your profile name is used automatically\n5. The donation status changes to Claimed in real-time\n\n**Self-claiming prevention:**\nYou cannot claim your own donations. The system detects this and shows an error.\n\n**After claiming:**\n- The donation appears in your My Donations list\n- The donor is notified\n- You can coordinate pickup via the contact information\n- Mark as Delivered once the food reaches the recipient',
      },
      {
        id: 'map-my-donations',
        title: 'My Donations',
        content: 'Your personal donation history is tracked on the Scanner page.\n\n**Status badges:**\n- **Available** (green) — posted and waiting for a claim\n- **Claimed** (orange) — someone has claimed it, awaiting pickup\n- **Volunteer Requested** (red) — needs a volunteer to pick up\n- **Volunteer Assigned** (blue) — volunteer is on the way\n- **Delivered** (blue with checkmark) — successfully delivered\n\n**Actions:**\n- View on Map — see your donation location\n- Delete — remove available donations that have not been claimed\n- Your stats update automatically after each rescue',
      },
    ],
  },
  {
    id: 'food-safety',
    title: 'Food Safety AI',
    icon: <ShieldCheck size={18} />,
    color: '#EAB308',
    subsections: [
      {
        id: 'safety-overview',
        title: 'Overview',
        content: 'SERVO\'s Food Safety AI references food safety guidelines to assess the safety of food donations. It considers temperature, time, food type, and storage conditions.\n\n**Why food safety matters:**\nImproperly handled food can cause foodborne illness. The AI ensures donations meet safety standards before they reach recipients, protecting both donors and the people who receive the food.\n\n**Safety standards referenced:**\n- FDA Food Code — temperature requirements, handling procedures\n- USDA Food Safety Guidelines — storage, transport, reheating\n- USDA FoodKeeper — shelf life data for different food types',
      },
      {
        id: 'safety-rules',
        title: 'Key Safety Rules',
        content: '**The 2-Hour Rule:**\nPerishable food left in the temperature danger zone (40-140F / 4-60C) for more than 2 hours should be discarded. This is the most critical food safety rule.\n\n**The 1-Hour Rice Rule:**\nCooked rice must be refrigerated within 1 hour (not 2). Rice contains bacteria spores that can survive cooking and produce toxins if left at room temperature.\n\n**Temperature Requirements:**\n- Hot food: must stay above 140F (60C)\n- Cold food: must stay below 40F (4C)\n- Reheating: must reach 165F (74C) before serving\n\n**Dairy Cold Chain:**\nDairy products must stay below 40F at all times. Discard if packaging is bloated, shows off-odors, or has passed the use-by date.\n\n**Packaged Goods:**\nMust be sealed, undamaged, and within printed expiration dates. Check for dents, swelling, or damaged packaging.\n\n**Fresh Produce:**\nInspect for spoilage, bruising, or mold. Wash under clean running water before distribution. Remove any damaged items.',
      },
      {
        id: 'safety-scoring',
        title: 'Safety Scoring',
        content: 'The AI assigns a freshness score from 0 to 100 based on multiple factors:\n\n**Score ranges:**\n- **80-100:** Excellent condition, long shelf life. Safe for all recipients.\n- **60-79:** Good condition. Standard distribution timeline.\n- **40-59:** Acceptable. Should be picked up within 12 hours.\n- **20-39:** Concerning. Priority matching, pickup within 6 hours.\n- **0-19:** Critical. Immediate pickup required or discard.\n\n**Factors affecting the score:**\n- Time since cooking/preparation\n- Storage temperature\n- Food category (dairy scores lower faster than packaged goods)\n- Urgency hints in the description\n- Environmental conditions (hot weather reduces scores)\n\n**What the score means for donors:**\nA low score does not mean your food is bad — it means it needs to reach recipients faster. The AI adjusts matching priority based on the score.',
      },
    ],
  },
  {
    id: 'impact',
    title: 'Impact Dashboard',
    icon: <BarChart3 size={18} />,
    color: '#3B82F6',
    subsections: [
      {
        id: 'impact-overview',
        title: 'Overview',
        content: 'The Impact Dashboard tracks your personal and community food rescue impact with real-time charts and statistics.\n\n**What is tracked:**\n- **Rescues** — total number of donations posted and claimed\n- **Kg Saved** — total weight of food rescued from waste\n- **CO2 Prevented** — environmental impact in kilograms\n- **Meals Fed** — estimated number of people served\n\n**Data sources:**\nAll stats are stored securely and update in real-time as donations are posted, claimed, and delivered.',
      },
      {
        id: 'impact-metrics',
        title: 'Understanding Metrics',
        content: '**Rescues:**\nEach successful donation counts as one rescue. This includes both donations you have posted and claims you have accepted as a volunteer.\n\n**Kg Saved:**\nThe total weight of food rescued. Calculated from the portion count and average weight per portion. For example, 50 portions of biryani at 0.4kg each = 20kg saved.\n\n**CO2 Prevented:**\nBased on environmental estimates. SERVO uses approximately 0.6kg CO2 per meal rescued.\n\n**Meals Fed:**\nEstimated number of people who can be fed from your rescued food. Calculated from the portion count and serving size estimates.\n\n**Dollar Value:**\nEconomic value of rescued food at approximately $4.50 per meal. This represents the retail value of food that would otherwise be wasted.',
      },
    ],
  },
  {
    id: 'volunteering',
    title: 'Volunteering',
    icon: <Users size={18} />,
    color: '#EC4899',
    subsections: [
      {
        id: 'volunteer-overview',
        title: 'Overview',
        content: 'SERVO\'s volunteering system connects food donors with volunteer drivers who can pick up and deliver donations. Volunteers earn rescue points and climb the leaderboard.\n\n**How to volunteer:**\n1. Go to the Volunteer page\n2. See available pickup requests near you\n3. Accept a request — the AI suggests the best route\n4. Pick up the food from the donor\n5. Deliver to the matched recipient\n6. Mark as delivered — your stats update automatically\n\n**Volunteer requirements:**\n- A vehicle (car, van, or truck)\n- Ability to maintain food temperature during transport\n- Insulated bags or containers for hot/cold food\n- Available time within the estimated pickup window',
      },
      {
        id: 'volunteer-routing',
        title: 'AI Route Suggestions',
        content: 'The AI calculates optimal pickup routes based on:\n\n**Distance optimization:**\nRoutes are calculated for accurate distance. The AI considers both the donor-to-volunteer and volunteer-to-recipient distances.\n\n**Vehicle matching:**\n- Under 3km, 20 or fewer portions: Volunteer car with insulated bags\n- Under 10km: Volunteer vehicle with insulated containers\n- Over 10km or 50+ portions: SUV, cargo van, or box truck\n\n**Transport requirements:**\nThe AI specifies whether food needs hot-holding (above 140F) or cold-holding (below 40F) during transport, and recommends appropriate containers.',
      },
      {
        id: 'volunteer-leaderboard',
        title: 'Leaderboard & Points',
        content: 'The Leaderboard tracks community rankings based on food rescue activity.\n\n**How points work:**\n- Post a donation: rescue points earned\n- Volunteer pickup accepted: bonus points\n- Successful delivery: completion points\n- Community engagement: additional points\n\n**Leaderboard sections:**\n- **Community Rankings** — real-time rankings of all SERVO users\n- **Hall of Fame** — legendary rescuers who have made the biggest impact\n\n**Your position:**\nYour profile name and stats appear on the leaderboard once you set up your profile. Stats update in real-time as you rescue food.\n\n**Competing:**\nThe leaderboard creates friendly competition. Every food rescue counts toward your score. Keep rescuing to climb higher!',
      },
    ],
  },
  {
    id: 'responsible-ai',
    title: 'Responsible AI',
    icon: <ShieldCheck size={18} />,
    color: '#22C55E',
    subsections: [
      {
        id: 'rai-overview',
        title: 'Our Approach',
        content: 'SERVO uses artificial intelligence to assist food rescue — not to make decisions for people. Every AI recommendation can be reviewed, overridden, or ignored by users.\n\n**Core principles:**\n- **AI assists, humans decide** — every food rescue is verified by a real person\n- **Transparency** — every match shows its reasoning so you understand why it was suggested\n- **Privacy first** — your personal data is never shared without your explicit consent\n- **Safety margins** — shelf life estimates include a 20% buffer to account for real-world conditions',
      },
      {
        id: 'rai-safety',
        title: 'Food Safety',
        content: '**What AI does:**\n- Analyzes your food description and provides a freshness score\n- Flags food safety guidelines based on the food type and storage conditions\n- Identifies urgency level and recommends pickup timelines\n\n**What AI does NOT do:**\n- AI does NOT declare food safe for consumption — a human verifies every donation\n- AI does NOT replace food safety inspections or regulations\n- AI provides estimates based on your description, not physical testing\n\n**Verification process:**\n1. Donor describes food and storage conditions\n2. AI provides safety analysis and guidelines\n3. Donor confirms the food is safe to donate\n4. Recipient or volunteer inspects the food upon pickup\n5. Final verification before distribution to end consumers\n\n**Low-confidence results:**\nWhen the AI is uncertain about food safety, it flags the result with lower confidence scores. These require extra verification before the donation proceeds.',
      },
      {
        id: 'rai-transparency',
        title: 'Transparency & Overrides',
        content: '**Why match reasoning matters:**\nEvery AI match shows exactly why a recipient was suggested — distance, capacity, food compatibility, and urgency. You can review this reasoning and decide if the match makes sense for your donation.\n\n**User overrides:**\n- You can choose any recipient, not just the top AI recommendation\n- You can override storage and handling suggestions based on your actual conditions\n- You can adjust urgency levels if you have better information\n- One click to override any recommendation\n\n**How the matching algorithm works:**\nThe AI scores each potential recipient on four weighted factors:\n- **Distance (35%)** — closer is better for food freshness\n- **Capacity (25%)** — can the recipient handle this volume?\n- **Urgency compatibility (25%)** — does the recipient match the food urgency?\n- **Category bonus (15%)** — does the recipient specialize in this food type?\n\n**Why 20% safety margin:**\nShelf life estimates include a 20% safety buffer. If the AI estimates 12 hours of shelf life, the actual shelf life is likely longer — but the conservative estimate ensures food reaches recipients while still safe.',
      },
      {
        id: 'rai-privacy',
        title: 'Privacy & Data',
        content: '**What data SERVO collects:**\n- **Profile:** Name, phone number, and approximate location\n- **Donations:** Food descriptions, quantities, and donation history\n- **Activity:** Pickup and delivery records for impact tracking\n\n**What SERVO does NOT do:**\n- Does NOT share your phone number with other users\n- Does NOT track your precise location (only approximate area for matching)\n- Does NOT sell or share data with third parties\n- Does NOT use your data for advertising\n\n**Your data, your control:**\n- Update or delete your profile anytime in Settings\n- Remove individual donations from your history\n- Your stats are tied to your profile, not your device\n- Browser data stays on your device — nothing is sent to external servers',
      },
    ],
  },
  {
    id: 'errors',
    title: 'Help & Troubleshooting',
    icon: <Wrench size={18} />,
    color: '#EF4444',
    subsections: [
      {
        id: 'error-white-screen',
        title: 'App Shows White Screen',
        content: '**What happened:** Something went wrong while loading the app.\n\n**Try these steps:**\n1. Refresh the page\n2. Clear your browser cache\n3. Try a different browser\n4. Check your internet connection\n\n**Still not working?**\nThe issue is likely on our end. Try again in a few minutes.',
      },
      {
        id: 'error-ai-failed',
        title: 'AI Analysis Not Working',
        content: '**What happened:** The AI could not analyze your food description.\n\n**Try these steps:**\n1. Try again in a minute — the AI may be temporarily busy\n2. Make sure you are connected to the internet\n3. Try a shorter, simpler food description\n4. Refresh the page and try again\n\n**Common reasons:**\n- Too many people using the AI at the same time\n- Poor internet connection\n- The description was too long or unclear\n\n**Tip:** Keep your description simple and specific. For example: "50 portions of hot biryani, cooked 1 hour ago" works better than a long paragraph.',
      },
      {
        id: 'error-image-gen',
        title: 'Food Image Not Showing',
        content: '**What happened:** The AI image generation did not complete.\n\n**This is okay!** A placeholder image appears instead. Your donation analysis and all other features work normally — the image is just for preview.\n\n**Try these steps:**\n1. Wait a few seconds — images sometimes take time to generate\n2. Refresh the page and try again\n3. The image may not be available if many people are using the app',
      },
      {
        id: 'error-chat-not-working',
        title: 'Chat Assistant Not Responding',
        content: '**What happened:** The chat assistant could not generate a response.\n\n**Try these steps:**\n1. Check your internet connection\n2. Wait a minute and try again\n3. Try a shorter, simpler question\n4. Use the quick action buttons instead of typing\n\n**Common reasons:**\n- The AI service is temporarily overloaded\n- Poor internet connection\n- The question was too complex\n\n**Tip:** The chat works best with specific food safety or app-related questions.',
      },
      {
        id: 'error-matching-no-results',
        title: 'No Matching Recipients Found',
        content: '**What happened:** The AI could not find recipients near your donation.\n\n**Why this happens:**\n- No recipient organizations are registered in your area yet\n- Your location may not be set correctly\n\n**What you can do:**\n1. Check your location in Settings — make sure it is accurate\n2. Try posting with a broader food category\n3. Share the donation on the Community page to reach more people\n4. Contact local food banks or shelters and invite them to join SERVO\n5. Volunteer to pick up and deliver food yourself',
      },
      {
        id: 'error-stats-not-updating',
        title: 'Stats Not Updating',
        content: '**What happened:** Your rescue statistics are not changing.\n\n**Try these steps:**\n1. Check your internet connection\n2. Refresh the page\n3. Make sure you completed the full donation flow (Post Donation, then Claim/Deliver)\n\n**How stats work:**\nStats update automatically when donations are posted, claimed, and delivered. If your internet connection drops temporarily, stats will sync when you reconnect.',
      },
      {
        id: 'error-donation-not-visible',
        title: 'Donation Not Showing on Map',
        content: '**What happened:** Your donation does not appear on the Live Radar Map.\n\n**Try these steps:**\n1. Check My Donations on the Scanner page — is the donation listed there?\n2. Refresh the Map page\n3. Ensure your location is set in Settings\n4. Check if the donation status is Available\n\n**Common reasons:**\n- Location not set: donations without a location do not appear on the map\n- Browser cache: hard refresh with Ctrl+Shift+R (or Cmd+Shift+R on Mac)\n- The donation may have already been claimed',
      },
      {
        id: 'error-leaderboard-empty',
        title: 'Leaderboard Showing No Data',
        content: '**What happened:** The leaderboard appears empty.\n\n**Why this happens:**\nNo users have posted donations yet, so there is nothing to rank.\n\n**What to do:**\n1. Set up your profile (name + phone)\n2. Post at least one donation\n3. Share SERVO with friends and food organizations in your area\n\n**Note:** The Hall of Fame section shows example data for demonstration. Your real stats will appear once you start using the app.',
      },
      {
        id: 'error-profile-not-saving',
        title: 'Profile Not Saving',
        content: '**What happened:** Your profile changes are not being saved.\n\n**Try these steps:**\n1. Check your internet connection\n2. Make sure all required fields are filled (name and phone)\n3. Try a different browser\n4. Clear browser cache and cookies\n\n**If it saves but does not persist:**\nYour browser may be clearing stored data. Check if you are in private/incognito mode, which does not save data.',
      },
    ],
  },
];

/* ── Search index ── */
function buildSearchIndex() {
  var items = [];
  SECTIONS.forEach(function(section) {
    section.subsections.forEach(function(sub) {
      items.push({
        sectionId: section.id, subsectionId: sub.id,
        title: sub.title, sectionTitle: section.title,
        content: sub.content, color: section.color,
        plainText: (sub.content + ' ' + sub.title + ' ' + section.title)
          .replace(/\*\*/g, '').replace(/"/g, '').toLowerCase(),
      });
    });
  });
  return items;
}
var SEARCH_INDEX = buildSearchIndex();

/* ── Main Component ── */
export default function Docs() {
  const [activeSection, setActiveSection] = useState('getting-started');
  const [activeSub, setActiveSub] = useState('what-is-servo');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const contentRef = useRef(null);

  const currentSection = useMemo(() => SECTIONS.find(s => s.id === activeSection), [activeSection]);
  const currentSub = useMemo(() => currentSection?.subsections.find(s => s.id === activeSub), [currentSection, activeSub]);

  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    var q = searchQuery.toLowerCase();
    return SEARCH_INDEX.filter(item => item.plainText.indexOf(q) !== -1).slice(0, 10);
  }, [searchQuery]);

  const isSearching = searchQuery.trim().length > 0;

  function goToSub(sectionId, subsectionId) {
    setActiveSection(sectionId);
    setActiveSub(subsectionId);
    setSearchQuery(''); setSearchFocused(false); setMobileNavOpen(false);
    if (contentRef.current) contentRef.current.scrollTop = 0;
  }

  function handleSectionClick(sectionId) {
    setActiveSection(sectionId);
    var sec = SECTIONS.find(s => s.id === sectionId);
    if (sec?.subsections[0]) setActiveSub(sec.subsections[0].id);
    if (contentRef.current) contentRef.current.scrollTop = 0;
  }

  function highlightMatch(text, query) {
    if (!query.trim()) return text;
    var regex = new RegExp('(' + query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'gi');
    return text.split(regex).map((part, i) =>
      regex.test(part)
        ? <mark key={i} style={{ background: '#FEF3C7', color: '#92400E', borderRadius: 2, padding: '0 2px' }}>{part}</mark>
        : part
    );
  }

  function renderContent(text, query) {
    if (!text) return null;
    var lines = text.split('\n');
    var sc = currentSection?.color || '#F97316';
    return lines.map((line, li) => {
      if (!line.trim()) return <div key={li} style={{ height: 8 }} />;
      if (/^\s*[-]\s+/.test(line)) {
        var cleaned = line.replace(/^\s*[-]\s+/, '');
        return (<div key={li} style={{ display: 'flex', gap: 8, marginBottom: 6, paddingLeft: 4 }}>
          <span style={{ color: sc, flexShrink: 0, marginTop: 1, fontSize: 10 }}>{'●'}</span>
          <span style={{ lineHeight: 1.7 }}>{query ? highlightMatch(cleaned, query) : <Code text={cleaned} />}</span>
        </div>);
      }
      if (/^\*\*[^*]+\*\*$/.test(line.trim())) {
        return (<div key={li} style={{ fontWeight: 700, fontSize: 15, color: '#0f172a', marginTop: 12, marginBottom: 6 }}>
          {query ? highlightMatch(line.replace(/\*\*/g, ''), query) : <Bold text={line} />}
        </div>);
      }
      if (/^\d+\.\s/.test(line.trim())) {
        var num = line.match(/^(\d+)\./);
        return (<div key={li} style={{ display: 'flex', gap: 8, marginBottom: 6, paddingLeft: 4 }}>
          <span style={{ color: sc, flexShrink: 0, fontWeight: 700, fontSize: 13, minWidth: 18 }}>{num ? num[1] : ''}.</span>
          <span style={{ lineHeight: 1.7 }}>{query ? highlightMatch(line.replace(/^\d+\.\s+/, ''), query) : <Code text={line.replace(/^\d+\.\s+/, '')} />}</span>
        </div>);
      }
      return (<div key={li} style={{ marginBottom: 6, lineHeight: 1.7, color: '#334155' }}>
        {query ? highlightMatch(line, query) : <Code text={line} />}
      </div>);
    });
  }

  var prevNext = useMemo(() => {
    var prev = null, next = null, found = false;
    for (var si = 0; si < SECTIONS.length; si++) {
      for (var sji = 0; sji < SECTIONS[si].subsections.length; sji++) {
        if (found) { next = { section: SECTIONS[si], sub: SECTIONS[si].subsections[sji] }; break; }
        if (SECTIONS[si].subsections[sji].id === activeSub) found = true;
      }
      if (found && next) break;
    }
    found = false;
    for (var si2 = SECTIONS.length - 1; si2 >= 0; si2--) {
      for (var sji2 = SECTIONS[si2].subsections.length - 1; sji2 >= 0; sji2--) {
        if (found) { prev = { section: SECTIONS[si2], sub: SECTIONS[si2].subsections[sji2] }; break; }
        if (SECTIONS[si2].subsections[sji2].id === activeSub) found = true;
      }
      if (found && prev) break;
    }
    return { prev, next };
  }, [activeSub]);

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#ffffff', fontFamily: 'var(--font-display)' }}>
      {/* ── Sidebar ── */}
      <aside className="docs-sidebar" style={{ width: 260, flexShrink: 0, borderRight: '1px solid #f1f5f9', display: 'flex', flexDirection: 'column', position: 'sticky', top: 0, height: '100vh', background: '#fafbfc' }}>
        {/* Back button above documentation */}
        <div style={{ padding: '100px 16px 0' }}>
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#94a3b8', textDecoration: 'none', fontFamily: 'var(--font-display)', marginBottom: 12, transition: 'color 0.2s' }}
            onMouseEnter={(e) => { e.currentTarget.style.color = '#F97316'; }}
            onMouseLeave={(e) => { e.currentTarget.style.color = '#94a3b8'; }}
          >
            <ArrowLeft size={14} />
            Back to SERVO
          </Link>
        </div>

        {/* Documentation header + search */}
        <div style={{ padding: '0 16px 12px', borderBottom: '1px solid #f1f5f9' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <BookOpen size={20} color="#F97316" />
            <span style={{ fontSize: 16, fontWeight: 700, color: '#0f172a' }}>Documentation</span>
          </div>
          <div style={{ position: 'relative' }}>
            <Search size={15} color="#94a3b8" style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)' }} />
            <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} onFocus={() => setSearchFocused(true)} onBlur={() => setTimeout(() => setSearchFocused(false), 200)} placeholder="Search docs..." style={{ width: '100%', padding: '8px 30px 8px 32px', borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 13, background: '#ffffff', outline: 'none', fontFamily: 'var(--font-display)', color: '#0f172a' }} />
            {searchQuery && <button onClick={() => setSearchQuery('')} style={{ position: 'absolute', right: 6, top: '50%', transform: 'translateY(-50%)', border: 'none', background: 'none', cursor: 'pointer', padding: 2, color: '#94a3b8', display: 'flex' }}><X size={14} /></button>}
          </div>
        </div>

        {/* Search results overlay */}
        <AnimatePresence>
          {isSearching && searchFocused && searchResults.length > 0 && (
            <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.15 }}
              style={{ position: 'absolute', top: 168, left: 16, right: 16, background: '#fff', border: '1px solid #e2e8f0', borderRadius: 10, boxShadow: '0 8px 24px rgba(0,0,0,0.1)', zIndex: 10, overflow: 'hidden', maxHeight: 320, overflowY: 'auto' }}>
              {searchResults.map((r, i) => (
                <button key={i} onClick={() => goToSub(r.sectionId, r.subsectionId)} style={{ display: 'block', width: '100%', textAlign: 'left', padding: '10px 14px', border: 'none', borderBottom: '1px solid #f8fafc', background: 'none', cursor: 'pointer', fontFamily: 'var(--font-display)' }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = '#f8fafc'; }} onMouseLeave={(e) => { e.currentTarget.style.background = 'none'; }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: r.color }}>{r.sectionTitle}</div>
                  <div style={{ fontSize: 12, color: '#475569', marginTop: 2 }}>{highlightMatch(r.title, searchQuery)}</div>
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Navigation */}
        <nav style={{ flex: 1, overflowY: 'auto', padding: '8px 0' }}>
          {SECTIONS.map((section) => {
            var isActive = activeSection === section.id;
            return (
              <div key={section.id}>
                <motion.button whileTap={{ scale: 0.98 }} onClick={() => handleSectionClick(section.id)}
                  style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%', padding: '8px 16px', border: 'none', background: isActive ? (section.color + '0a') : 'none', cursor: 'pointer', fontFamily: 'var(--font-display)', fontSize: 13, fontWeight: isActive ? 700 : 500, color: isActive ? section.color : '#475569', transition: 'all 0.2s', textAlign: 'left' }}
                  onMouseEnter={(e) => { if (!isActive) e.currentTarget.style.background = '#f1f5f9'; }} onMouseLeave={(e) => { if (!isActive) e.currentTarget.style.background = 'none'; }}>
                  {section.icon}
                  <span style={{ flex: 1 }}>{section.title}</span>
                  <motion.span animate={{ rotate: isActive ? 90 : 0 }} transition={{ duration: 0.2 }} style={{ display: 'flex' }}>
                    <ChevronRight size={14} />
                  </motion.span>
                </motion.button>

                <AnimatePresence>
                  {isActive && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2, ease: 'easeInOut' }} style={{ overflow: 'hidden' }}>
                      {section.subsections.map((sub) => {
                        var isSubActive = activeSub === sub.id;
                        return (
                          <motion.button key={sub.id} whileTap={{ scale: 0.97 }} onClick={() => { setActiveSub(sub.id); setMobileNavOpen(false); if (contentRef.current) contentRef.current.scrollTop = 0; }}
                            style={{ display: 'block', width: '100%', textAlign: 'left', padding: '6px 16px 6px 44px', border: 'none', background: isSubActive ? (section.color + '0a') : 'none', cursor: 'pointer', fontFamily: 'var(--font-display)', fontSize: 12.5, fontWeight: isSubActive ? 600 : 400, color: isSubActive ? section.color : '#64748b', borderLeft: isSubActive ? ('2px solid ' + section.color) : '2px solid transparent', transition: 'all 0.15s' }}
                            onMouseEnter={(e) => { if (!isSubActive) e.currentTarget.style.color = '#0f172a'; }} onMouseLeave={(e) => { if (!isSubActive) e.currentTarget.style.color = '#64748b'; }}>
                            {sub.title}
                          </motion.button>
                        );
                      })}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </nav>
      </aside>

      {/* ── Mobile nav toggle ── */}
      <motion.button whileTap={{ scale: 0.9 }} onClick={() => setMobileNavOpen(!mobileNavOpen)} className="docs-mobile-toggle"
        style={{ position: 'fixed', bottom: 20, left: 20, zIndex: 1002, width: 44, height: 44, borderRadius: 12, border: 'none', background: '#F97316', color: '#fff', cursor: 'pointer', display: 'none', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(249,115,22,0.3)' }}>
        {mobileNavOpen ? <X size={20} /> : <BookOpen size={20} />}
      </motion.button>

      {/* ── Mobile nav overlay ── */}
      <AnimatePresence>
        {mobileNavOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="docs-mobile-overlay" onClick={() => setMobileNavOpen(false)}
            style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.3)', zIndex: 999, display: 'none' }} />
        )}
      </AnimatePresence>

      {/* ── Main content ── */}
      <main ref={contentRef} style={{ flex: 1, minWidth: 0, height: '100vh', overflowY: 'auto', paddingTop: 72, scrollBehavior: 'smooth' }}>
        <AnimatePresence mode="wait">
          <motion.div key={isSearching ? 'search' : activeSub} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25, ease: 'easeOut' }}
            style={{ maxWidth: 720, margin: '0 auto', padding: '24px 32px 80px' }}>
            {isSearching ? (
              <>
                <div style={{ fontSize: 14, color: '#64748b', marginBottom: 20 }}>{searchResults.length} result{searchResults.length !== 1 ? 's' : ''} for {searchQuery}</div>
                {searchResults.length === 0 && <div style={{ textAlign: 'center', padding: '60px 20px' }}><Search size={40} color="#e2e8f0" style={{ marginBottom: 12 }} /><div style={{ fontSize: 15, color: '#94a3b8' }}>No results found. Try a different search term.</div></div>}
                {searchResults.map((r, i) => (
                  <motion.button key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }} onClick={() => goToSub(r.sectionId, r.subsectionId)}
                    style={{ display: 'block', width: '100%', textAlign: 'left', padding: '16px 20px', marginBottom: 8, borderRadius: 12, border: '1px solid #e2e8f0', background: '#fff', cursor: 'pointer', fontFamily: 'var(--font-display)', transition: 'all 0.15s' }}
                    onMouseEnter={(e) => { e.currentTarget.style.borderColor = r.color; e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.06)'; }} onMouseLeave={(e) => { e.currentTarget.style.borderColor = '#e2e8f0'; e.currentTarget.style.boxShadow = 'none'; }}>
                    <div style={{ fontSize: 11, fontWeight: 600, color: r.color, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>{r.sectionTitle}</div>
                    <div style={{ fontSize: 15, fontWeight: 600, color: '#0f172a' }}>{highlightMatch(r.title, searchQuery)}</div>
                  </motion.button>
                ))}
              </>
            ) : currentSub ? (
              <>
                <div style={{ fontSize: 12, color: '#94a3b8', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ color: currentSection?.color }}>{currentSection?.title}</span>
                  <ChevronRight size={12} />
                  <span style={{ color: '#475569' }}>{currentSub.title}</span>
                </div>
                <h1 style={{ fontSize: 28, fontWeight: 800, color: '#0f172a', margin: '0 0 8px', fontFamily: 'var(--font-display)', letterSpacing: '-0.02em' }}>{currentSub.title}</h1>
                <div style={{ width: 40, height: 3, borderRadius: 2, background: currentSection?.color, marginBottom: 28 }} />
                <div style={{ fontSize: 14.5, color: '#334155' }}>{renderContent(currentSub.content, '')}</div>

                {/* Prev / Next */}
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 48, paddingTop: 24, borderTop: '1px solid #f1f5f9', gap: 12 }}>
                  {prevNext.prev ? (
                    <motion.button whileTap={{ scale: 0.97 }} onClick={() => goToSub(prevNext.prev.section.id, prevNext.prev.sub.id)}
                      style={{ padding: '10px 16px', borderRadius: 10, border: '1px solid #e2e8f0', background: '#fff', cursor: 'pointer', fontFamily: 'var(--font-display)', fontSize: 13, color: '#64748b', textAlign: 'left', flex: 1, transition: 'border-color 0.15s' }}
                      onMouseEnter={(e) => { e.currentTarget.style.borderColor = prevNext.prev.section.color; }} onMouseLeave={(e) => { e.currentTarget.style.borderColor = '#e2e8f0'; }}>
                      <div style={{ fontSize: 11, color: '#94a3b8', marginBottom: 2 }}>Previous</div>
                      <div style={{ fontWeight: 600, color: '#0f172a' }}>{prevNext.prev.sub.title}</div>
                    </motion.button>
                  ) : <div />}
                  {prevNext.next ? (
                    <motion.button whileTap={{ scale: 0.97 }} onClick={() => goToSub(prevNext.next.section.id, prevNext.next.sub.id)}
                      style={{ padding: '10px 16px', borderRadius: 10, border: '1px solid #e2e8f0', background: '#fff', cursor: 'pointer', fontFamily: 'var(--font-display)', fontSize: 13, color: '#64748b', textAlign: 'right', flex: 1, transition: 'border-color 0.15s' }}
                      onMouseEnter={(e) => { e.currentTarget.style.borderColor = prevNext.next.section.color; }} onMouseLeave={(e) => { e.currentTarget.style.borderColor = '#e2e8f0'; }}>
                      <div style={{ fontSize: 11, color: '#94a3b8', marginBottom: 2 }}>Next</div>
                      <div style={{ fontWeight: 600, color: '#0f172a' }}>{prevNext.next.sub.title}</div>
                    </motion.button>
                  ) : <div />}
                </div>
              </>
            ) : null}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* ── Responsive ── */}
      <style>{`@media (max-width: 768px) {
        .docs-sidebar { position: fixed !important; left: ${mobileNavOpen ? '0' : '-280px'}; top: 0 !important; width: 280px !important; z-index: 1000; transition: left 0.3s cubic-bezier(.4,0,.2,1); }
        .docs-mobile-toggle { display: flex !important; }
        .docs-mobile-overlay { display: block !important; }
      }`}</style>
    </div>
  );
}
