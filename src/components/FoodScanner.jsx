import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
 ScanLine, Leaf, Clock, Users, AlertTriangle,
 Lightbulb, Heart, ChevronRight, Trash2, CheckCircle, Bot,
 Utensils, Package, Salad, CircleDot, ShieldCheck, MapPin, Check, List, X, Image, Camera
} from 'lucide-react';
import { analyzeFoodWithAI } from '../utils/aiEngine';
import { createDonation, getDonations, getMyDonations, onDonationsChange, deleteDonation } from '../utils/donationStore';
import { getUserProfile } from '../utils/userProfile';
import { generateFoodImage } from '../utils/foodImageGenerator';
import TextReveal from './TextReveal';
import { addPost } from '../utils/appStore';
import toast from 'react-hot-toast';
import liquidMotion from '../utils/liquidMotion';

/* ------------------------------------------------------------------ */
/* Scoped CSS */
/* ------------------------------------------------------------------ */

const scopedCSS = `
 .scanner-section { padding: 100px 0; background: #ffffff; }
 .scanner-wrapper { max-width: 900px; margin: 0 auto; padding: 0 24px; }

 .scanner-tabs {
 display: flex;
 justify-content: center;
 gap: 12px;
 margin-bottom: 24px;
 }
 .scanner-tab {
 padding: 12px 28px;
 border-radius: 12px;
 font-size: 15px;
 font-weight: 600;
 cursor: pointer;
 border: 1px solid #e2e8f0;
 background: #ffffff;
 color: #64748b;
 transition: all 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
 display: flex;
 align-items: center;
 gap: 8px;
 font-family: var(--font-display);
 }
 .scanner-tab:hover { border-color: #F97316; color: #0f172a; }
 .scanner-tab.active {
 background: #F97316;
 color: #fff;
 border-color: #F97316;
 box-shadow: 0 4px 16px rgba(249,115,22,0.25);
 }

 .scanner-textarea {
 width: 100%;
 border: 2px solid #e2e8f0;
 border-radius: 14px;
 padding: 12px 18px;
 font-size: 14px;
 font-family: var(--font-display);
 color: #0f172a;
 background: #f8fafc;
 resize: none;
 overflow: hidden;
 transition: border-color 0.25s ease;
 line-height: 1.5;
 }
 .scanner-textarea:focus { outline: none; border-color: #F97316; background: #fff; }
 .scanner-textarea::placeholder { color: #94a3b8; }

 .analyze-btn-wrapper { text-align: center; margin-top: 24px; }
 .analyze-btn {
 background: #F97316;
 color: #fff;
 border: none;
 padding: 16px 40px;
 border-radius: 12px;
 font-size: 16px;
 font-weight: 600;
 cursor: pointer;
 transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
 display: inline-flex;
 align-items: center;
 gap: 10px;
 font-family: var(--font-display);
 }
 .analyze-btn:hover {
 transform: translateY(-2px);
 box-shadow: 0 8px 24px rgba(249,115,22,0.3);
 background: #EA580C;
 }
 .analyze-btn:disabled {
 opacity: 0.5;
 cursor: not-allowed;
 transform: none;
 box-shadow: none;
 }

 /* Scanning animation */
 .scanning-overlay {
 position: relative;
 min-height: 250px;
 border-radius: 16px;
 overflow: hidden;
 background: #f8fafc;
 border: 1px solid #F97316;
 }
 .scan-line-anim {
 position: absolute;
 top: 0;
 left: 0;
 right: 0;
 height: 3px;
 background: linear-gradient(90deg, transparent, #FB923C, #F97316, transparent);
 animation: scan-sweep 1.5s ease-in-out infinite;
 box-shadow: 0 0 16px rgba(249,115,22,0.4);
 }
 @keyframes scan-sweep {
 0% { top: 0; }
 100% { top: 100%; }
 }
 .scanning-text {
 position: absolute;
 inset: 0;
 display: flex;
 flex-direction: column;
 align-items: center;
 justify-content: center;
 gap: 16px;
 color: #0f172a;
 font-weight: 600;
 font-size: 18px;
 font-family: var(--font-display);
 }
 .scanning-dots { display: flex; gap: 6px; }
 .scanning-dot {
 width: 10px;
 height: 10px;
 border-radius: 50%;
 background: #F97316;
 animation: dot-bounce 1.2s ease-in-out infinite;
 }
 .scanning-dot:nth-child(2) { animation-delay: 0.15s; }
 .scanning-dot:nth-child(3) { animation-delay: 0.3s; }
 @keyframes dot-bounce {
 0%, 80%, 100% { transform: scale(0.6); opacity: 0.4; }
 40% { transform: scale(1); opacity: 1; }
 }

 /* Results panel */
 .results-panel {
 margin-top: 32px;
 background: #ffffff;
 border: 1px solid #e2e8f0;
 border-radius: 20px;
 padding: 32px;
 box-shadow: 0 4px 20px rgba(0,0,0,0.04), 0 1px 3px rgba(0,0,0,0.04);
 }
 .results-header {
 display: flex;
 align-items: center;
 justify-content: center;
 gap: 16px;
 margin-bottom: 28px;
 flex-wrap: wrap;
 }
 .results-icon {
 width: 64px;
 height: 64px;
 border-radius: 16px;
 background: rgba(249,115,22,0.08);
 display: flex;
 align-items: center;
 justify-content: center;
 color: #F97316;
 flex-shrink: 0;
 }
 .results-badge {
 background: rgba(249,115,22,0.1);
 color: #EA580C;
 border: 1px solid rgba(249,115,22,0.3);
 border-radius: 50px;
 padding: 6px 18px;
 font-size: 13px;
 font-weight: 700;
 display: inline-flex;
 align-items: center;
 gap: 6px;
 font-family: var(--font-display);
 }

 .results-grid {
 display: grid;
 grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
 gap: 16px;
 margin-bottom: 24px;
 }
 .result-card {
 background: #f8fafc;
 border: 1px solid #e2e8f0;
 border-radius: 14px;
 padding: 20px;
 text-align: center;
 }
 .result-card-label {
 font-size: 13px;
 color: #94a3b8;
 margin-bottom: 8px;
 display: flex;
 align-items: center;
 justify-content: center;
 gap: 6px;
 font-family: var(--font-display);
 }
 .result-card-value {
 font-size: 32px;
 font-weight: 700;
 margin-bottom: 4px;
 font-family: var(--font-display);
 letter-spacing: -0.02em;
 }
 .result-card-unit {
 font-size: 13px;
 color: #94a3b8;
 font-family: var(--font-display);
 }

 .progress-bar-bg {
 width: 100%;
 height: 6px;
 background: #e2e8f0;
 border-radius: 3px;
 margin-top: 10px;
 overflow: hidden;
 }
 .progress-bar-fill {
 height: 100%;
 border-radius: 3px;
 transition: width 1s ease;
 }

 .tip-card {
 background: rgba(234,179,8,0.06);
 border: 1px solid rgba(234,179,8,0.2);
 border-radius: 14px;
 padding: 20px;
 margin-bottom: 16px;
 display: flex;
 gap: 14px;
 align-items: flex-start;
 }
 .tip-icon { flex-shrink: 0; margin-top: 2px; color: #eab308; }
 .tip-text { font-size: 14px; color: #334155; line-height: 1.6; font-family: var(--font-display); }

 .ai-reason-card {
 background: rgba(249,115,22,0.04);
 border: 1px solid rgba(249,115,22,0.15);
 border-radius: 14px;
 padding: 20px;
 margin-bottom: 24px;
 display: flex;
 gap: 14px;
 align-items: flex-start;
 }
 .ai-reason-icon { flex-shrink: 0; margin-top: 2px; color: #F97316; }
 .ai-reason-text { font-size: 14px; color: #334155; line-height: 1.6; font-style: italic; font-family: var(--font-display); }

 .find-btn-wrapper { text-align: center; display: flex; gap: 12px; justify-content: center; flex-wrap: wrap; }

 /* My Donations */
 .my-donations-section { margin-top: 48px; }
 .donation-item {
 background: #ffffff;
 border: 1px solid #e2e8f0;
 border-radius: 14px;
 padding: 16px 20px;
 margin-bottom: 12px;
 display: flex;
 align-items: center;
 gap: 14px;
 transition: border-color 0.2s;
 }
 .donation-item:hover { border-color: #F97316; }
 .donation-status-badge {
 padding: 4px 12px;
 border-radius: 20px;
 font-size: 11px;
 font-weight: 700;
 text-transform: uppercase;
 letter-spacing: 0.05em;
 font-family: var(--font-display);
 white-space: nowrap;
 }

 @media (max-width: 600px) {
 .results-grid { grid-template-columns: repeat(2, 1fr); }
 .scanner-tabs { flex-direction: column; align-items: stretch; }
 }

 /* Food image preview */
 .food-image-preview {
   border-radius: 12px;
   overflow: hidden;
   margin-bottom: 20px;
   background: #f8fafc;
   border: 1px solid #e2e8f0;
   max-width: 320px;
   margin-left: auto;
   margin-right: auto;
 }
 .food-image-preview img {
   width: 100%;
   display: block;
   image-rendering: auto;
 }
 .food-image-preview-caption {
   padding: 8px 14px;
   font-size: 11px;
   color: #94a3b8;
   text-align: center;
   font-family: var(--font-display);
   display: flex;
   align-items: center;
   justify-content: center;
   gap: 6px;
 }
 .food-image-skeleton {
   width: 320px;
   aspect-ratio: 1;
   margin: 0 auto 20px;
   background: linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%);
   background-size: 200% 100%;
   animation: skeleton-shimmer 1.5s ease-in-out infinite;
   border-radius: 12px;
 }
 @keyframes skeleton-shimmer {
   0% { background-position: 200% 0; }
   100% { background-position: -200% 0; }
 }
`;

/* ------------------------------------------------------------------ */
/* Food type icon map */
/* ------------------------------------------------------------------ */

function getFoodIcon(category) {
 switch (category) {
 case 'cooked': return <Utensils size={32} />;
 case 'raw': return <Salad size={32} />;
 case 'packaged': return <Package size={32} />;
 case 'bakery': return <CircleDot size={32} />;
 case 'dairy': return <Leaf size={32} />;
 default: return <Utensils size={32} />;
 }
}

/* ------------------------------------------------------------------ */
/* Urgency badge */
/* ------------------------------------------------------------------ */

function UrgencyBadge({ urgencyLevel }) {
 const config = {
 critical: { bg: 'rgba(239,68,68,0.2)', color: '#ef4444', border: '#ef4444', label: 'CRITICAL' },
 high: { bg: 'rgba(249,115,22,0.2)', color: '#f97316', border: '#f97316', label: 'HIGH' },
 medium: { bg: 'rgba(234,179,8,0.2)', color: '#eab308', border: '#eab308', label: 'MEDIUM' },
 low: { bg: 'rgba(34,197,94,0.12)', color: '#16a34a', border: '#86efac', label: 'LOW' },
 };
 const c = config[urgencyLevel] || config.medium;
 return (
 <span style={{
 background: c.bg, color: c.color, border: `1px solid ${c.border}`,
 borderRadius: 20, padding: '4px 14px', fontSize: 13, fontWeight: 700,
 display: 'inline-flex', alignItems: 'center', gap: 6,
 }}>
 <span style={{ width: 8, height: 8, borderRadius: '50%', background: c.color, display: 'inline-block' }} />
 {c.label}
 </span>
 );
}

/* ------------------------------------------------------------------ */
/* Shelf life helpers */
/* ------------------------------------------------------------------ */

function getShelfLifeColor(hours) {
 if (hours > 24) return '#22c55e';
 if (hours > 6) return '#eab308';
 return '#ef4444';
}

function getShelfLifePercent(hours) {
 return Math.min(100, (hours / 72) * 100);
}

/* ------------------------------------------------------------------ */
/* Status badge for My Donations */
/* ------------------------------------------------------------------ */

function StatusBadge({ status }) {
 const cfg = {
 available: { bg: 'rgba(34,197,94,0.1)', color: '#16a34a', border: '#86efac', label: 'Available' },
 claimed: { bg: 'rgba(249,115,22,0.1)', color: '#EA580C', border: '#fb923c', label: 'Claimed' },
 volunteer_requested: { bg: 'rgba(239,68,68,0.1)', color: '#dc2626', border: '#fca5a5', label: 'Needs Volunteer' },
 volunteer_accepted: { bg: 'rgba(59,130,246,0.1)', color: '#2563eb', border: '#93c5fd', label: 'Volunteer Assigned' },
 delivered: { bg: 'rgba(59,130,246,0.1)', color: '#2563eb', border: '#93c5fd', label: 'Delivered' },
 };
 const c = cfg[status] || cfg.available;
 return (
 <span className="donation-status-badge" style={{ background: c.bg, color: c.color, border: `1px solid ${c.border}` }}>
 {status === 'delivered' && <Check size={10} style={{ marginRight: 3, verticalAlign: -1 }} />}
 {c.label}
 </span>
 );
}

/* ------------------------------------------------------------------ */
/* Main Component */
/* ------------------------------------------------------------------ */

export default function FoodScanner() {
  const navigate = useNavigate();

  const [activeTab] = useState('text');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [posting, setPosting] = useState(false);
  const cancelledRef = useRef(false);

  // AI Food Image Generation
  const [generatedImageUrl, setGeneratedImageUrl] = useState(null);
  const [imageLoading, setImageLoading] = useState(false);

  // Donor's own image upload
  const [donorImageUrl, setDonorImageUrl] = useState(null);
  const fileInputRef = useRef(null);

  // Contact fields for donor — always use profile as source of truth
  const [contactName, setContactName] = useState(() => {
    const profile = getUserProfile();
    return profile?.name || '';
  });
  const [contactPhone, setContactPhone] = useState(() => {
    const profile = getUserProfile();
    return profile?.phone || '';
  });

 // My Donations — only donations from this user's phone
 const [myDonations, setMyDonations] = useState(() => getMyDonations());

 useEffect(() => {
 return onDonationsChange(() => setMyDonations(getMyDonations()));
 }, []);

 // Generate food image when analysis result appears
 useEffect(() => {
   if (result && description.trim()) {
     let cancelled = false;
     const generateImage = async () => {
       setImageLoading(true);
       try {
         const { imageUrl } = await generateFoodImage(description.trim());
         if (!cancelled) setGeneratedImageUrl(imageUrl);
       } catch (err) {
         console.warn('[SERVO Image] Generation failed:', err.message);
       } finally {
         if (!cancelled) setImageLoading(false);
       }
     };
     generateImage();
     return () => { cancelled = true; };
   }
 }, [result]);

 // Cleanup blob URLs on unmount
 useEffect(() => {
   return () => {
     if (generatedImageUrl && generatedImageUrl.startsWith('blob:')) {
       URL.revokeObjectURL(generatedImageUrl);
     }
   };
 }, [generatedImageUrl]);

 /* Validate input — just check it's not empty garbage */
 const isValidFoodInput = (text) => {
 if (!text || text.trim().length < 3) return false;
 // Let the AI decide if it's food — don't use a hardcoded list
 return true;
 };

 /* Analyze */
 const handleAnalyze = async () => {
 const textToAnalyze = description.trim();
 if (!textToAnalyze) return;
 if (!isValidFoodInput(textToAnalyze)) {
 setError('Please describe a food item with details (e.g. "50 portions of hot biryani, pickup needed in 4 hours").');
 return;
 }
 setLoading(true);
 setResult(null);
 setError(null);
 cancelledRef.current = false;
 try {
 const analysisResult = await analyzeFoodWithAI(textToAnalyze);
 // If user cancelled while scanning, discard the result
 if (cancelledRef.current) return;
 setResult(analysisResult);
 } catch (err) {
 if (cancelledRef.current) return;
 console.error('AI analysis failed:', err);
 setError(err.message || 'AI analysis failed. Please try again.');
 } finally {
 if (!cancelledRef.current) setLoading(false);
 }
 };

 /* Cancel scanning or dismiss results */
 const handleCancel = () => {
 cancelledRef.current = true;
 setLoading(false);
 setResult(null);
 setError(null);
 setDescription('');
 setContactName('');
 setContactPhone('');
 if (generatedImageUrl?.startsWith('blob:')) URL.revokeObjectURL(generatedImageUrl);
 setGeneratedImageUrl(null);
 setImageLoading(false);
 setDonorImageUrl(null);
 if (fileInputRef.current) fileInputRef.current.value = '';
 };

 /* Donor image upload */
 function handleDonorImageUpload(e) {
   const file = e.target.files?.[0];
   if (!file) return;
   if (!file.type.startsWith('image/')) { toast.error('Please select an image file'); return; }
   if (file.size > 5 * 1024 * 1024) { toast.error('Image must be under 5MB'); return; }
   const reader = new FileReader();
   reader.onload = (event) => setDonorImageUrl(event.target.result);
   reader.readAsDataURL(file);
 }

 function handleRemoveDonorImage() {
   setDonorImageUrl(null);
   if (fileInputRef.current) fileInputRef.current.value = '';
 }

 /* Post donation to store */
 const handlePostDonation = async () => {
 if (!result) return;
 // Capture everything BEFORE clearing state
 const snapshotResult = { ...result };
 const snapshotDesc = description.trim();
 const snapshotName = contactName.trim();
 const snapshotPhone = contactPhone.trim();
 const snapshotImageUrl = donorImageUrl || generatedImageUrl || null;
 // Clear the panel IMMEDIATELY so it disappears on click
 setDescription('');
 setResult(null);
 setContactName('');
 setContactPhone('');
 if (generatedImageUrl?.startsWith('blob:')) URL.revokeObjectURL(generatedImageUrl);
 setGeneratedImageUrl(null);
 setImageLoading(false);
 setDonorImageUrl(null);
 if (fileInputRef.current) fileInputRef.current.value = '';
 setPosting(true);
 try {
 const profile = getUserProfile();
 const donationKg = snapshotResult.estimatedWeightKg || Math.round((snapshotResult.estimatedMeals || 10) * 0.4);
 await createDonation({
 foodType: snapshotResult.foodType || snapshotDesc.slice(0, 60),
 category: snapshotResult.category || 'cooked',
 portions: snapshotResult.estimatedMeals || 10,
 kg: donationKg,
 description: snapshotDesc,
 contactName: snapshotName || 'Food Donor',
 contactPhone: snapshotPhone,
 urgency: snapshotResult.urgencyLevel || 'medium',
 shelfLife: snapshotResult.shelfLifeHours || 12,
 co2Saved: (snapshotResult.estimatedMeals || 10) * 0.6,
 lat: profile?.lat ?? null,
 lng: profile?.lng ?? null,
 donorLat: profile?.lat ?? null,
 donorLng: profile?.lng ?? null,
 imageUrl: snapshotImageUrl,
 });
 await addPost(donationKg);
 toast.success('Donation posted! It\'s now visible on the map.');
 } catch (err) {
 console.error('Failed to post donation:', err);
 toast.error('Failed to post donation. Please try again.');
 } finally {
 setPosting(false);
 }
 };

 const hasInput = !!description.trim();
 const expiryHours = result?.expiryHours || result?.shelfLifeHours || (result?.urgencyLevel === 'critical' ? 4 : result?.urgencyLevel === 'high' ? 12 : result?.urgencyLevel === 'medium' ? 24 : 48);

 // Filter to user's own donations (starting with UD-)
 const userDonations = myDonations.filter((d) => d.id.startsWith('UD-'));
 const activeCount = userDonations.filter((d) => d.status === 'available').length;
 const claimedCount = userDonations.filter((d) => d.status === 'claimed').length;
 const deliveredCount = userDonations.filter((d) => d.status === 'delivered').length;

 return (
 <>
 <style>{scopedCSS}</style>

 <section id="scanner" className="scanner-section liquid-glass liquid-glass--animated">
 <div className="scanner-wrapper">
 {/* Header */}
 <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
 <motion.div initial={{ opacity: 0, rotate: -10 }} animate={{ opacity: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 120, damping: 12, delay: 0.1 }}>
 <Bot size={28} color="#F97316" />
 </motion.div>
 <TextReveal text="AI Food Scanner" as="h2" className="section-title" stagger={0.04} delay={0.15} />
 </div>
 <p className="section-subtitle">Describe your food donation and let AI analyze it.</p>

 {/* Text Input */}
 <AnimatePresence mode="wait">
 {activeTab === 'text' && (
 <motion.div key="text-tab" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ type: 'spring', stiffness: 200, damping: 25 }}>
 {loading ? (
 <div className="scanning-overlay">
 <div className="scan-line-anim" />
 <div className="scanning-text">
 <ScanLine size={40} style={{ color: 'var(--primary-light)' }} />
 <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
 <Bot size={22} style={{ color: 'var(--primary-light)' }} />
 Analyzing food description...
 </div>
 <div className="scanning-dots">
 <div className="scanning-dot" />
 <div className="scanning-dot" />
 <div className="scanning-dot" />
 </div>
 <div style={{ fontSize: 13, color: 'var(--text-muted)', fontWeight: 400 }}>AI is processing your description</div>
 <motion.button
 onClick={handleCancel}
 whileHover={{ scale: 1.03 }}
 whileTap={{ scale: 0.97 }}
 style={{
 marginTop: 8, padding: '10px 28px', borderRadius: 10,
 border: '1.5px solid #e2e8f0', background: '#fff',
 color: '#64748b', fontSize: 14, fontWeight: 600, cursor: 'pointer',
 display: 'flex', alignItems: 'center', gap: 6,
 fontFamily: 'var(--font-display)',
 boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
 }}
 >
 <X size={16} /> Cancel
 </motion.button>
 </div>
 </div>
 ) : !result && !error ? (
 <textarea className="scanner-textarea" placeholder={'Describe the food (type, quantity, how it was stored...)\nExample: 50 portions of biryani cooked today, stored in containers at 15°C'} value={description} onChange={(e) => setDescription(e.target.value)} rows={2} />
 ) : null}
 </motion.div>
 )}
 </AnimatePresence>

 {/* Analyze Button — only show when input exists AND no results yet */}
 {!loading && hasInput && !result && (
 <div className="analyze-btn-wrapper">
 <motion.button className="analyze-btn" onClick={handleAnalyze} whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} transition={liquidMotion.button}>
 <ScanLine size={20} /> Analyze with AI
 </motion.button>
 </div>
 )}

 {/* Error Display */}
 <AnimatePresence>
 {error && !loading && (
 <motion.div className="results-panel" initial={{ opacity: 0, x: 80 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 80 }} transition={{ type: 'spring', stiffness: 120, damping: 18 }} style={{ borderColor: '#ef4444' }}>
 <div className="results-header">
 <div className="results-icon" style={{ background: 'rgba(239,68,68,0.12)', color: '#ef4444' }}>
 <AlertTriangle size={28} />
 </div>
 <div>
 <h3 style={{ margin: '0 0 6px', fontSize: 22, fontWeight: 800, color: '#ef4444' }}>Analysis Error</h3>
 <span style={{ background: 'rgba(239,68,68,0.2)', color: '#ef4444', border: '1px solid #ef4444', borderRadius: 50, padding: '6px 18px', fontSize: 13, fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
 <AlertTriangle size={14} /> Failed
 </span>
 </div>
 </div>
 <div style={{ textAlign: 'center', color: 'var(--text-secondary)', fontSize: 15, marginTop: 12 }}>{error}</div>
 <div style={{ textAlign: 'center', marginTop: 16 }}>
 <button onClick={() => setError(null)} style={{ background: 'transparent', border: '1px solid var(--border)', color: 'var(--text-muted)', padding: '8px 20px', borderRadius: 10, cursor: 'pointer', fontSize: 13, fontWeight: 600 }}>Dismiss</button>
 </div>
 </motion.div>
 )}
 </AnimatePresence>

 {/* Results Panel */}
 <AnimatePresence>
 {result && !loading && (
 <motion.div className="results-panel" initial={{ opacity: 0, x: 80 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 80 }} transition={{ type: 'spring', stiffness: 120, damping: 18 }}>
 {/* Results Header */}
 <div className="results-header">
 <div className="results-icon">{getFoodIcon(result.category)}</div>
 <div>
 <h3 style={{ margin: '0 0 6px', fontSize: 22, fontWeight: 800, color: 'var(--text-primary)' }}>AI Analysis Complete</h3>
 <span className="results-badge"><CheckCircle size={14} /> Verified Analysis</span>
 </div>
 </div>

 {/* Results Grid */}
 <div className="results-grid">
 <motion.div className="result-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ type: 'spring', stiffness: 150, damping: 20, delay: 0.1 }}>
 <div className="result-card-label"><Clock size={16} /> Shelf Life</div>
 <div className="result-card-value" style={{ color: getShelfLifeColor(expiryHours) }}>{expiryHours}</div>
 <div className="result-card-unit">hours remaining</div>
 <div className="progress-bar-bg"><div className="progress-bar-fill" style={{ width: `${getShelfLifePercent(expiryHours)}%`, background: getShelfLifeColor(expiryHours) }} /></div>
 </motion.div>

 <motion.div className="result-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ type: 'spring', stiffness: 150, damping: 20, delay: 0.2 }}>
 <div className="result-card-label"><Users size={16} /> Meals Estimate</div>
 <div className="result-card-value" style={{ color: 'var(--primary-light)' }}>{result.estimatedMeals}</div>
 <div className="result-card-unit">people fed</div>
 </motion.div>

 <motion.div className="result-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ type: 'spring', stiffness: 150, damping: 20, delay: 0.3 }}>
 <div className="result-card-label"><Leaf size={16} /> CO2 Saved</div>
 <div className="result-card-value" style={{ color: '#22c55e' }}>{(result.estimatedMeals * 0.6).toFixed(1)}</div>
 <div className="result-card-unit">kg prevented</div>
 </motion.div>

 <motion.div className="result-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ type: 'spring', stiffness: 150, damping: 20, delay: 0.4 }}>
 <div className="result-card-label"><AlertTriangle size={16} /> Urgency</div>
 <div style={{ marginTop: 8 }}><UrgencyBadge urgencyLevel={result.urgencyLevel} /></div>
 </motion.div>
 </div>

 {/* Storage Tip */}
 <motion.div className="tip-card" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ type: 'spring', stiffness: 150, damping: 20, delay: 0.5 }}>
 <div className="tip-icon"><Lightbulb size={24} /></div>
 <div>
 <div style={{ fontWeight: 700, fontSize: 14, color: '#eab308', marginBottom: 4 }}>Storage Tip</div>
 <div className="tip-text">{result.storageAdvice}</div>
 </div>
 </motion.div>

 {/* AI Reason */}
 <motion.div className="ai-reason-card" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ type: 'spring', stiffness: 150, damping: 20, delay: 0.6 }}>
 <div className="ai-reason-icon"><Heart size={24} /></div>
 <div>
 <div style={{ fontWeight: 700, fontSize: 14, color: '#F97316', marginBottom: 4 }}>AI Recommendation</div>
 <div className="ai-reason-text">"{result.aiSuggestion}"</div>
 </div>
 </motion.div>

 {/* Food Image Preview — donor photo or AI image */}
 {(imageLoading || generatedImageUrl || donorImageUrl) && (
 <motion.div className="food-image-preview" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ type: 'spring', stiffness: 150, damping: 20, delay: 0.7 }} style={{ position: 'relative' }}>
 {imageLoading && !donorImageUrl ? (
 <div className="food-image-skeleton" />
 ) : (donorImageUrl || generatedImageUrl) ? (
 <>
 <motion.img
 src={donorImageUrl || generatedImageUrl}
 alt={donorImageUrl ? 'Your uploaded photo' : `AI-generated preview: ${description}`}
 initial={{ opacity: 0, scale: 0.95 }}
 animate={{ opacity: 1, scale: 1 }}
 transition={{ duration: 0.5 }}
 />
 {/* Remove button */}
 <button
   onClick={() => { if (donorImageUrl) handleRemoveDonorImage(); else { if (generatedImageUrl?.startsWith('blob:')) URL.revokeObjectURL(generatedImageUrl); setGeneratedImageUrl(null); } }}
   style={{ position: 'absolute', top: 8, right: 8, width: 28, height: 28, borderRadius: '50%', background: 'rgba(0,0,0,0.5)', border: 'none', color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2 }}
 >
   <X size={14} />
 </button>
 <div className="food-image-preview-caption">
 {donorImageUrl ? <><Camera size={12} /> Your photo</> : <><Image size={12} /> AI food preview</>}
 </div>
 </>
 ) : null}
 {/* Replace with own photo button */}
 {!imageLoading && (
 <button
   onClick={() => fileInputRef.current?.click()}
   style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, width: '100%', padding: '8px 0', marginTop: 8, borderRadius: 8, border: '1.5px dashed #e2e8f0', background: 'rgba(249,115,22,0.03)', color: '#F97316', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-display)' }}
 >
   <Camera size={14} /> {donorImageUrl ? 'Replace with another photo' : 'Replace with your photo'}
 </button>
 )}
 <input
   ref={fileInputRef}
   type="file"
   accept="image/*"
   capture="environment"
   onChange={handleDonorImageUpload}
   style={{ display: 'none' }}
 />
 </motion.div>
 )}

 {/* Safety Notes */}
 {result.safetyNotes && (
 <motion.div className="ai-reason-card" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ type: 'spring', stiffness: 150, damping: 20, delay: 0.8 }} style={{ border: '1px solid rgba(234,179,8,0.3)', background: 'rgba(234,179,8,0.05)' }}>
 <div className="ai-reason-icon" style={{ color: '#eab308' }}><ShieldCheck size={24} /></div>
 <div>
 <div style={{ fontWeight: 700, fontSize: 14, color: '#eab308', marginBottom: 4 }}>Safety Notes</div>
 <div className="ai-reason-text">{result.safetyNotes}</div>
 </div>
 </motion.div>
 )}

 {/* Contact Details */}
 <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 24 }}>
 <div>
 <label style={{ fontSize: 13, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 4, fontFamily: 'var(--font-display)' }}>
 Your Name
 </label>
 <input
 type="text"
 value={contactName}
 onChange={(e) => setContactName(e.target.value)}
 placeholder="Name (shown to recipient)"
 style={{
 width: '100%', padding: '10px 14px', borderRadius: 10,
 border: '1.5px solid #e2e8f0', fontSize: 14, fontFamily: 'var(--font-display)',
 outline: 'none', transition: 'border-color 0.2s',
 }}
 />
 </div>
 <div>
 <label style={{ fontSize: 13, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 4, fontFamily: 'var(--font-display)' }}>
 Phone Number
 </label>
 <input
 type="tel"
 value={contactPhone}
 onChange={(e) => setContactPhone(e.target.value)}
 placeholder="+1 234 567 8901"
 style={{
 width: '100%', padding: '10px 14px', borderRadius: 10,
 border: '1.5px solid #e2e8f0', fontSize: 14, fontFamily: 'var(--font-display)',
 outline: 'none', transition: 'border-color 0.2s',
 }}
 />
 </div>
 </motion.div>

 {/* Action Buttons */}
 <div className="find-btn-wrapper">
 <motion.button className="analyze-btn" onClick={handlePostDonation} disabled={posting} whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} transition={liquidMotion.button} style={{ background: 'linear-gradient(135deg, #22c55e, #16a34a)' }}>
 <MapPin size={20} /> Post Donation <ChevronRight size={18} />
 </motion.button>
 <motion.button className="analyze-btn" onClick={() => navigate('/map')} whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} transition={liquidMotion.button} style={{ background: '#f8fafc', color: '#0f172a', border: '1.5px solid #e2e8f0' }}>
 <List size={20} /> View on Map <ChevronRight size={18} />
 </motion.button>
 <motion.button className="analyze-btn" onClick={handleCancel} whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} transition={liquidMotion.button} style={{ background: '#fff', color: '#ef4444', border: '1.5px solid #fecaca' }}>
 <X size={20} /> Cancel
 </motion.button>
 </div>
 </motion.div>
 )}
 </AnimatePresence>

 {/* ── My Donations ── */}
 <div className="my-donations-section">
 <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
 <div>
 <h3 style={{ fontSize: '1.3rem', fontWeight: 700, color: '#0f172a', margin: 0, fontFamily: 'var(--font-display)' }}>My Donations</h3>
 <p style={{ fontSize: '0.85rem', color: '#94a3b8', margin: '4px 0 0', fontFamily: 'var(--font-display)' }}>
 {userDonations.length === 0 ? 'No donations yet' : `${activeCount} active · ${claimedCount} claimed · ${deliveredCount} delivered`}
 </p>
 </div>
 {userDonations.length > 0 && (
 <button onClick={() => navigate('/map')} style={{ padding: '8px 16px', fontSize: '0.8rem', fontWeight: 600, borderRadius: 8, border: '1px solid #e2e8f0', background: '#fff', color: '#F97316', cursor: 'pointer', fontFamily: 'var(--font-display)', display: 'flex', alignItems: 'center', gap: 6 }}>
 <MapPin size={14} /> View on Map
 </button>
 )}
 </div>

 {userDonations.length === 0 ? (
 <div style={{ textAlign: 'center', padding: '40px 20px', background: '#f8fafc', borderRadius: 16, border: '1px dashed #e2e8f0' }}>
 <Utensils size={40} color="#cbd5e1" style={{ marginBottom: 12 }} />
 <p style={{ color: '#94a3b8', fontSize: '0.95rem', fontFamily: 'var(--font-display)' }}>No donations yet. Describe food above and post it!</p>
 </div>
 ) : (
 userDonations.map((d, i) => (
 <motion.div key={d.id} className="donation-item" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
 <div style={{ width: 42, height: 42, borderRadius: 10, background: d.status === 'delivered' ? 'rgba(59,130,246,0.08)' : d.status === 'claimed' ? 'rgba(249,115,22,0.08)' : 'rgba(34,197,94,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
 {d.status === 'delivered' ? <CheckCircle size={20} color="#2563eb" /> : d.status === 'claimed' ? <Users size={20} color="#EA580C" /> : <Utensils size={20} color="#16a34a" />}
 </div>
 <div style={{ flex: 1, minWidth: 0 }}>
 <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2 }}>
 <span style={{ fontSize: '0.9rem', fontWeight: 600, color: '#0f172a', fontFamily: 'var(--font-display)' }}>{d.foodType}</span>
 <StatusBadge status={d.status} />
 </div>
 <div style={{ fontSize: '0.8rem', color: '#94a3b8', fontFamily: 'var(--font-display)' }}>
 {d.portions} portions · {d.kg} kg · {d.urgency}
 {d.claimedBy && d.status === 'claimed' && ` · Claimed by ${d.claimedBy.name}`}
 </div>
 </div>
 {d.status === 'available' && (
 <button onClick={() => { deleteDonation(d.id); toast.success('Donation removed'); }} style={{ padding: 6, borderRadius: 6, border: 'none', background: 'rgba(239,68,68,0.08)', color: '#ef4444', cursor: 'pointer', flexShrink: 0 }} title="Remove">
 <Trash2 size={16} />
 </button>
 )}
 </motion.div>
 ))
 )}
 </div>
 </div>
 </section>
 </>
 );
}
