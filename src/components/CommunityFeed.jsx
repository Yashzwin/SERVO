import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, MessageCircle, Send, Plus, X, Utensils, MapPin, Clock, Image, Bot } from 'lucide-react';
import toast from 'react-hot-toast';
import { generatePostTitle } from '../utils/aiEngine';
import { getUserData, setUserData } from '../utils/storage';
import liquidMotion from '../utils/liquidMotion';
import { addPost as addPostToStore } from '../utils/appStore';
import TextReveal from './TextReveal';
import GlassCard from './GlassCard';
import { db } from '../utils/firebase';
import { getDeviceId } from '../utils/deviceId';
import {
  collection, addDoc, onSnapshot, query, orderBy,
  updateDoc, doc, increment, arrayUnion,
} from 'firebase/firestore';

const DEFAULT_POSTS = [
  {
    id: 1,
    name: 'Sarah M.',
    city: 'New York',
    time: '12 min ago',
    text: 'Rescued 45 portions of dal makhani and rice from a restaurant closing early. The chef was so grateful and packed everything with care.',
    meals: 45,
    co2: 12.6,
    likes: 24,
    initial: 'S',
    color: '#F97316',
    comments: [
      { id: 'c1', name: 'Mike R.', text: 'Amazing work Sarah! That restaurant is always generous.', time: '8 min ago', initial: 'M', color: '#3b82f6' },
      { id: 'c2', name: 'Aisha K.', text: 'I was there helping pack! Such a great experience.', time: '5 min ago', initial: 'A', color: '#8b5cf6' },
      { id: 'c3', name: 'Chef Rahul', text: 'Happy to help. Come by anytime we have surplus!', time: '2 min ago', initial: 'C', color: '#22c55e' },
    ],
  },
  {
    id: 2,
    name: 'LA Food Rescue',
    city: 'Los Angeles',
    time: '28 min ago',
    text: 'Picked up 25kg of fresh vegetables from a local market surplus. Tomatoes, bell peppers, lettuce — all in perfect condition!',
    meals: 50,
    co2: 17.5,
    likes: 18,
    initial: 'L',
    color: '#3b82f6',
    comments: [
      { id: 'c4', name: 'Dana W.', text: 'These went straight to the community kitchen on 5th.', time: '20 min ago', initial: 'D', color: '#F97316' },
      { id: 'c5', name: 'Carlos M.', text: 'The market should do this more often!', time: '15 min ago', initial: 'C', color: '#22c55e' },
    ],
  },
  {
    id: 3,
    name: 'Robin Hood Army',
    city: 'Chicago',
    time: '45 min ago',
    text: 'Wedding banquet ended — 120 portions of pasta, salad, and dessert saved. The family specifically asked us to come!',
    meals: 120,
    co2: 33.6,
    likes: 67,
    initial: 'R',
    color: '#8b5cf6',
    comments: [
      { id: 'c6', name: 'Priya S.', text: '120 meals!! This is incredible. Wedding rescues are the best.', time: '40 min ago', initial: 'P', color: '#F97316' },
      { id: 'c7', name: 'James L.', text: 'Dessert too? That\'s a treat for the shelter kids.', time: '35 min ago', initial: 'J', color: '#3b82f6' },
      { id: 'c8', name: 'RHA Chicago', text: 'We need 2 more volunteers for next Saturday\'s event!', time: '30 min ago', initial: 'R', color: '#8b5cf6' },
    ],
  },
  {
    id: 4,
    name: 'Priya M.',
    city: 'Houston',
    time: '1 hr ago',
    text: 'Donated 60 bread loaves from the hotel breakfast buffet — still fresh and warm. The front desk staff helped us carry everything.',
    meals: 30,
    co2: 10.5,
    likes: 9,
    initial: 'P',
    color: '#22c55e',
    comments: [
      { id: 'c9', name: 'Nina F.', text: 'Bread is always the first to go at the shelter. Thank you!', time: '55 min ago', initial: 'N', color: '#eab308' },
    ],
  },
  {
    id: 5,
    name: 'David K.',
    city: 'Austin',
    time: '1.5 hrs ago',
    text: 'Catering company had 80 leftover boxes from a corporate event. Pizzas, sandwiches, and fruit platters — all temperature-controlled.',
    meals: 80,
    co2: 22.4,
    likes: 34,
    initial: 'D',
    color: '#eab308',
    comments: [
      { id: 'c10', name: 'Austin Rescue', text: 'We dispatched 3 drivers for this one. All delivered within 30 min!', time: '1 hr ago', initial: 'A', color: '#F97316' },
      { id: 'c11', name: 'Lisa T.', text: 'Corporate events should always do this. Great initiative!', time: '58 min ago', initial: 'L', color: '#22c55e' },
    ],
  },
  {
    id: 6,
    name: 'Maria G.',
    city: 'Miami',
    time: '2 hrs ago',
    text: 'Bakery closing sale — 95 pastries, croissants, and muffins rescued. None of it went to the bin!',
    meals: 48,
    co2: 8.3,
    likes: 41,
    initial: 'M',
    color: '#ec4899',
    comments: [
      { id: 'c12', name: 'Sweet Relief', text: 'Pastries are gold for our morning service. You\'re a hero!', time: '1.5 hrs ago', initial: 'S', color: '#8b5cf6' },
    ],
  },
  {
    id: 7,
    name: 'Team SERVO',
    city: 'Denver',
    time: '3 hrs ago',
    text: 'Farmers market end-of-day pickup: 40kg of mixed produce. Carrots, potatoes, onions, and fresh herbs. All distributed to 3 food banks.',
    meals: 95,
    co2: 14.2,
    likes: 52,
    initial: 'T',
    color: '#14b8a6',
    comments: [
      { id: 'c13', name: 'Green Fields', text: 'We love partnering with SERVO. Zero waste is the goal!', time: '2.5 hrs ago', initial: 'G', color: '#22c55e' },
      { id: 'c14', name: 'Denver Central', text: 'The herbs were a hit! People were so happy.', time: '2 hrs ago', initial: 'D', color: '#F97316' },
      { id: 'c15', name: 'Volunteer Jen', text: 'I helped sort everything. Such a rewarding morning.', time: '1.8 hrs ago', initial: 'J', color: '#3b82f6' },
    ],
  },
  {
    id: 8,
    name: 'Alex T.',
    city: 'Seattle',
    time: '4 hrs ago',
    text: 'Restaurant week leftovers from 5 different spots on the same block. Coordinated a mini food drive — 200 portions in one evening!',
    meals: 200,
    co2: 56.0,
    likes: 89,
    initial: 'A',
    color: '#6366f1',
    comments: [
      { id: 'c16', name: 'Block Captain', text: 'This is how neighborhoods should work. One call, everyone chips in.', time: '3.5 hrs ago', initial: 'B', color: '#F97316' },
      { id: 'c17', name: 'SERVO HQ', text: 'Featured rescue of the week! Amazing coordination.', time: '3 hrs ago', initial: 'S', color: '#eab308' },
    ],
  },
];

const AVATAR_COLORS = ['#F97316', '#3b82f6', '#8b5cf6', '#22c55e', '#eab308', '#ec4899', '#14b8a6', '#6366f1'];

const postsRef = collection(db, 'posts');
let _postsSeeded = false;

/* Comment section — only visible when toggled open via the comment icon */
function CommentSection({ comments, postId, onAddComment, isOpen }) {
  const [text, setText] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  function handleSubmit(e) {
    e.preventDefault();
    if (!text.trim()) return;
    onAddComment(postId, text.trim());
    setText('');
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
          style={{ overflow: 'hidden' }}
        >
          <div style={{ marginTop: 12, borderTop: '1px solid var(--border)', paddingTop: 12 }}>
            {/* Comment list */}
            {comments.map((comment) => (
              <div
                key={comment.id}
                style={{
                  display: 'flex',
                  gap: 10,
                  marginBottom: 10,
                  paddingLeft: 12,
                  borderLeft: '2px solid var(--border)',
                }}
              >
                <div style={{
                  width: 28,
                  height: 28,
                  borderRadius: 8,
                  background: `${comment.color}15`,
                  border: `1px solid ${comment.color}25`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 11,
                  fontWeight: 700,
                  color: comment.color,
                  fontFamily: 'var(--font-display)',
                  flexShrink: 0,
                  marginTop: 2,
                }}>
                  {comment.initial}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, flexWrap: 'wrap' }}>
                    <span style={{
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      color: '#0f172a',
                      fontFamily: 'var(--font-display)',
                    }}>
                      {comment.name}
                    </span>
                    <span style={{
                      fontSize: '0.7rem',
                      color: '#94a3b8',
                      fontFamily: 'var(--font-display)',
                    }}>
                      {comment.time}
                    </span>
                  </div>
                  <p style={{
                    fontSize: '0.82rem',
                    color: '#475569',
                    lineHeight: 1.5,
                    margin: '3px 0 0',
                    fontFamily: 'var(--font-display)',
                    fontWeight: 400,
                  }}>
                    {comment.text}
                  </p>
                </div>
              </div>
            ))}

            {/* Comment input — inline */}
            <form
              onSubmit={handleSubmit}
              style={{
                display: 'flex',
                gap: 8,
                marginTop: 8,
                alignItems: 'center',
              }}
            >
              <input
                ref={inputRef}
                type="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Write a comment..."
                style={{
                  flex: 1,
                  padding: '8px 12px',
                  borderRadius: 10,
                  border: '1px solid #e2e8f0',
                  background: '#f8fafc',
                  fontSize: '0.82rem',
                  fontFamily: 'var(--font-display)',
                  color: '#0f172a',
                  outline: 'none',
                  transition: 'border-color 0.2s',
                }}
                onFocus={(e) => e.target.style.borderColor = '#F97316'}
                onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
              />
              <motion.button
                type="submit"
                disabled={!text.trim()}
                aria-label="Submit comment"
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.92 }}
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 10,
                  background: text.trim() ? '#F97316' : '#e2e8f0',
                  color: '#fff',
                  border: 'none',
                  cursor: text.trim() ? 'pointer' : 'not-allowed',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  transition: 'background 0.2s',
                }}
              >
                <Send size={14} />
              </motion.button>
            </form>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function PostComposer({ onPost }) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [meals, setMeals] = useState('');
  const [co2, setCo2] = useState('');
  const [city, setCity] = useState('');
  const [postImage, setPostImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [titleLoading, setTitleLoading] = useState(false);
  const fileInputRef = useRef(null);

  /* Compress image to max 800px width */
  function compressImage(dataUrl) {
    return new Promise((resolve) => {
      const img = new window.Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxW = 800;
        let w = img.width;
        let h = img.height;
        if (w > maxW) {
          h = (maxW / w) * h;
          w = maxW;
        }
        canvas.width = w;
        canvas.height = h;
        canvas.getContext('2d').drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.src = dataUrl;
    });
  }

  /* Handle image selection */
  async function handleImageSelect(e) {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = async (ev) => {
      const compressed = await compressImage(ev.target.result);
      setPostImage(compressed);
      setImagePreview(URL.createObjectURL(file));
    };
    reader.readAsDataURL(file);
  }

  /* Generate AI title from description */
  async function handleGenerateTitle() {
    if (!text.trim()) {
      toast.error('Write a description first!');
      return;
    }
    setTitleLoading(true);
    try {
      const title = await generatePostTitle(text.trim());
      setText(title);
      toast.success('AI title generated!');
    } catch {
      toast.error('Could not generate title');
    } finally {
      setTitleLoading(false);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!text.trim()) return;

    const newPost = {
      id: Date.now(),
      name: 'You',
      city: city.trim() || 'Your City',
      time: 'Just now',
      text: text.trim(),
      meals: parseInt(meals) || 0,
      co2: parseFloat(co2) || 0,
      likes: 0,
      initial: 'Y',
      color: AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)],
      comments: [],
      image: postImage || null,
    };

    onPost(newPost);
    setText('');
    setMeals('');
    setCo2('');
    setCity('');
    setPostImage(null);
    setImagePreview(null);
    setSuggestedTitle('');
    setOpen(false);
    toast.success('Rescue posted! 🎉');
  }

  return (
    <div style={{ marginBottom: 24 }}>
      {!open && (
        <motion.button
          onClick={() => setOpen(true)}
          whileHover={{ scale: 1.02, y: -2 }}
          whileTap={{ scale: 0.98 }}
          transition={{ type: 'spring', stiffness: 400, damping: 17 }}
          style={{
            width: '100%',
            padding: '16px 20px',
            borderRadius: 16,
            border: '1px dashed #e2e8f0',
            background: '#ffffff',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            fontFamily: 'var(--font-display)',
            fontSize: '0.9rem',
            color: '#94a3b8',
            fontWeight: 500,
          }}
        >
          <div style={{
            width: 40,
            height: 40,
            borderRadius: 12,
            background: 'rgba(249, 115, 22, 0.08)',
            border: '1px solid rgba(249, 115, 22, 0.15)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}>
            <Plus size={20} color="#F97316" />
          </div>
          <span>Share your rescue story...</span>
        </motion.button>
      )}

      <AnimatePresence>
        {open && (
          <motion.form
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 200, damping: 20 }}
            onSubmit={handleSubmit}
            style={{
              background: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: 16,
              padding: 24,
              boxShadow: '0 4px 20px rgba(0,0,0,0.04), 0 1px 3px rgba(0,0,0,0.04)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{
                  width: 36,
                  height: 36,
                  borderRadius: 10,
                  background: 'rgba(249, 115, 22, 0.1)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}>
                  <Utensils size={18} color="#F97316" />
                </div>
                <span style={{
                  fontSize: '0.9rem',
                  fontWeight: 700,
                  color: '#0f172a',
                  fontFamily: 'var(--font-display)',
                }}>
                  New Rescue Post
                </span>
              </div>
              <motion.button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close composer"
                whileHover={{ scale: 1.1, rotate: 90 }}
                whileTap={{ scale: 0.9 }}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: '#94a3b8',
                  padding: 4,
                }}
              >
                <X size={18} />
              </motion.button>
            </div>

            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Your city (e.g. New York)"
              style={{
                width: '100%',
                padding: '10px 14px',
                borderRadius: 10,
                border: '1px solid #e2e8f0',
                background: '#f8fafc',
                fontSize: '0.85rem',
                fontFamily: 'var(--font-display)',
                color: '#0f172a',
                outline: 'none',
                marginBottom: 12,
              }}
              onFocus={(e) => e.target.style.borderColor = '#F97316'}
              onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
            />

            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="What did you rescue? Tell the community about your experience..."
              rows={3}
              autoFocus
              style={{
                width: '100%',
                padding: '12px 14px',
                borderRadius: 10,
                border: '1px solid #e2e8f0',
                background: '#f8fafc',
                fontSize: '0.85rem',
                fontFamily: 'var(--font-display)',
                color: '#0f172a',
                lineHeight: 1.5,
                resize: 'vertical',
                outline: 'none',
                marginBottom: 8,
              }}
              onFocus={(e) => e.target.style.borderColor = '#F97316'}
              onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
            />

            {/* AI Title + Image Upload row */}
            <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
              <motion.button
                type="button"
                onClick={handleGenerateTitle}
                disabled={titleLoading || !text.trim()}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                style={{
                  padding: '7px 14px',
                  borderRadius: 8,
                  border: '1px solid rgba(249,115,22,0.3)',
                  background: 'rgba(249,115,22,0.06)',
                  color: '#F97316',
                  fontSize: 12,
                  fontWeight: 600,
                  fontFamily: 'var(--font-display)',
                  cursor: text.trim() ? 'pointer' : 'not-allowed',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 5,
                  opacity: text.trim() ? 1 : 0.5,
                }}
              >
                <Bot size={14} />
                {titleLoading ? 'Generating...' : 'AI Title'}
              </motion.button>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={handleImageSelect}
              />
              <motion.button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                style={{
                  padding: '7px 14px',
                  borderRadius: 8,
                  border: '1px solid #e2e8f0',
                  background: '#ffffff',
                  color: '#64748b',
                  fontSize: 12,
                  fontWeight: 600,
                  fontFamily: 'var(--font-display)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 5,
                }}
              >
                <Image size={14} />
                {postImage ? 'Change Photo' : 'Add Photo'}
              </motion.button>
            </div>

            {/* Image Preview */}
            {imagePreview && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                style={{
                  position: 'relative',
                  marginBottom: 12,
                  borderRadius: 10,
                  overflow: 'hidden',
                  border: '1px solid #e2e8f0',
                }}
              >
                <img
                  src={imagePreview}
                  alt="Post preview"
                  style={{
                    width: '100%',
                    maxHeight: 200,
                    objectFit: 'cover',
                    display: 'block',
                  }}
                />
                <motion.button
                  type="button"
                  onClick={() => { setPostImage(null); setImagePreview(null); }}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  style={{
                    position: 'absolute',
                    top: 8,
                    right: 8,
                    width: 28,
                    height: 28,
                    borderRadius: '50%',
                    background: 'rgba(0,0,0,0.6)',
                    color: '#fff',
                    border: 'none',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <X size={14} />
                </motion.button>
              </motion.div>
            )}

            <div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
              <div style={{ flex: 1, minWidth: 120 }}>
                <label style={{
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  color: '#64748b',
                  fontFamily: 'var(--font-display)',
                  display: 'block',
                  marginBottom: 4,
                }}>
                  Meals saved
                </label>
                <input
                  type="number"
                  value={meals}
                  onChange={(e) => setMeals(e.target.value)}
                  placeholder="0"
                  min={0}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    borderRadius: 8,
                    border: '1px solid #e2e8f0',
                    background: '#f8fafc',
                    fontSize: '0.85rem',
                    fontFamily: 'var(--font-display)',
                    color: '#0f172a',
                    outline: 'none',
                  }}
                  onFocus={(e) => e.target.style.borderColor = '#F97316'}
                  onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                />
              </div>
              <div style={{ flex: 1, minWidth: 120 }}>
                <label style={{
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  color: '#64748b',
                  fontFamily: 'var(--font-display)',
                  display: 'block',
                  marginBottom: 4,
                }}>
                  CO2 saved (kg)
                </label>
                <input
                  type="number"
                  value={co2}
                  onChange={(e) => setCo2(e.target.value)}
                  placeholder="0"
                  min={0}
                  step={0.1}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    borderRadius: 8,
                    border: '1px solid #e2e8f0',
                    background: '#f8fafc',
                    fontSize: '0.85rem',
                    fontFamily: 'var(--font-display)',
                    color: '#0f172a',
                    outline: 'none',
                  }}
                  onFocus={(e) => e.target.style.borderColor = '#F97316'}
                  onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                />
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <motion.button
                type="button"
                onClick={() => setOpen(false)}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                style={{
                  padding: '10px 20px',
                  borderRadius: 10,
                  border: '1px solid #e2e8f0',
                  background: '#ffffff',
                  color: '#64748b',
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  fontFamily: 'var(--font-display)',
                  cursor: 'pointer',
                }}
              >
                Cancel
              </motion.button>
              <motion.button
                type="submit"
                disabled={!text.trim()}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                style={{
                  padding: '10px 24px',
                  borderRadius: 10,
                  border: 'none',
                  background: text.trim() ? 'linear-gradient(135deg, #F97316, #EA580C)' : '#e2e8f0',
                  color: text.trim() ? '#ffffff' : '#94a3b8',
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  fontFamily: 'var(--font-display)',
                  cursor: text.trim() ? 'pointer' : 'not-allowed',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  boxShadow: text.trim() ? '0 4px 12px rgba(249, 115, 22, 0.25)' : 'none',
                }}
              >
                <Send size={14} />
                Post Rescue
              </motion.button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function CommunityFeed() {
  const [posts, setPosts] = useState([]);
  const [likedPosts, setLikedPosts] = useState(() => getUserData('liked_posts', {}));
  const [openComments, setOpenComments] = useState({});

  // Real-time Firestore listener for posts
  useEffect(() => {
    const q = query(postsRef, orderBy('createdAt', 'desc'));
    const unsub = onSnapshot(q, async (snapshot) => {
      if (snapshot.empty && !_postsSeeded) {
        _postsSeeded = true;
        // Seed DEFAULT_POSTS into Firestore on first load
        for (const p of DEFAULT_POSTS) {
          await addDoc(postsRef, {
            ...p,
            id: p.id,
            createdAt: p.id, // use existing id as timestamp for ordering
            deviceId: 'seed',
          }).catch(() => {});
        }
        return; // will re-trigger onSnapshot after seed
      }
      const loaded = snapshot.docs.map(d => ({ ...d.data(), _docId: d.id }));
      if (loaded.length > 0) {
        setPosts(loaded);
      } else if (!_postsSeeded) {
        // Empty DB, seed defaults
        _postsSeeded = true;
        for (const p of DEFAULT_POSTS) {
          await addDoc(postsRef, { ...p, createdAt: p.id, deviceId: 'seed' }).catch(() => {});
        }
      }
    });
    return unsub;
  }, []);

  async function toggleLike(postId) {
    const postDocId = posts.find(p => (p.id || p._docId) === postId)?._docId;
    if (!postDocId) return;
    const wasLiked = !!likedPosts[postId];
    await updateDoc(doc(db, 'posts', postDocId), {
      likes: increment(wasLiked ? -1 : 1),
    });
    setLikedPosts(prev => {
      const next = { ...prev, [postId]: !wasLiked };
      setUserData('liked_posts', next);
      return next;
    });
  }

  function toggleComments(postId) {
    setOpenComments((prev) => ({ ...prev, [postId]: !prev[postId] }));
  }

  async function addPost(newPost) {
    await addDoc(postsRef, {
      ...newPost,
      likes: 0,
      createdAt: Date.now(),
      deviceId: getDeviceId(),
    });
    addPostToStore();
    // No need to manually update posts — onSnapshot handles it
  }

  async function addComment(postId, text) {
    const postDocId = posts.find(p => (p.id || p._docId) === postId)?._docId;
    if (!postDocId) return;
    await updateDoc(doc(db, 'posts', postDocId), {
      comments: arrayUnion({
        id: `c-${Date.now()}`,
        name: 'You',
        text,
        time: 'Just now',
        initial: 'Y',
        color: '#F97316',
      }),
    });
    toast.success('Comment posted!');
  }

  return (
    <section className="liquid-glass liquid-glass--animated" style={{ padding: '100px 24px', background: '#f8fafc', position: 'relative', overflow: 'hidden' }}>

      <div style={{ maxWidth: 900, margin: '0 auto', position: 'relative', zIndex: 1 }}>
        <TextReveal
          text="The Rescuers"
          as="h2"
          className="section-title"
          stagger={0.05}
          style={{ textAlign: 'center', marginBottom: 8 }}
        />
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="section-subtitle"
        >
          See who's making a difference right now — and share your own story
        </motion.p>

        <PostComposer onPost={addPost} />

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {posts.map((post) => {
            const likeData = { count: post.likes || 0, liked: !!likedPosts[post.id] };
            const commentsOpen = !!openComments[post.id];
            return (
              <GlassCard
                key={post.id}
                initial={{ opacity: 0, y: 30, scale: 0.97 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={liquidMotion.card}
                data-cursor="card"
                style={{
                  background: '#ffffff',
                  border: '1px solid #e2e8f0',
                  borderRadius: 16,
                  padding: '24px',
                  cursor: 'default',
                }}
              >
                {/* Header */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                  <motion.div
                    whileHover={{ scale: 1.08, rotate: 3 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 15 }}
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 10,
                      background: `${post.color}12`,
                      border: `1px solid ${post.color}25`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 14,
                      fontWeight: 700,
                      color: post.color,
                      fontFamily: 'var(--font-display)',
                      flexShrink: 0,
                    }}
                  >
                    {post.initial}
                  </motion.div>
                  <div>
                    <div style={{
                      fontSize: '0.9rem',
                      fontWeight: 600,
                      color: '#0f172a',
                      fontFamily: 'var(--font-display)',
                    }}>
                      {post.name}
                    </div>
                    <div style={{
                      fontSize: '0.75rem',
                      color: '#94a3b8',
                      fontFamily: 'var(--font-display)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 4,
                    }}>
                      <MapPin size={10} />
                      {post.city}
                      <span style={{ margin: '0 2px' }}>&middot;</span>
                      <Clock size={10} />
                      {post.time}
                    </div>
                  </div>
                </div>

                {/* Text */}
                <p style={{
                  fontSize: '0.9rem',
                  color: '#334155',
                  lineHeight: 1.6,
                  margin: '0 0 14px',
                  fontFamily: 'var(--font-display)',
                  fontWeight: 400,
                }}>
                  {post.text}
                </p>

                {/* Post Image */}
                {post.image && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    style={{ marginBottom: 14, borderRadius: 12, overflow: 'hidden', border: '1px solid #f1f5f9' }}
                  >
                    <img
                      src={post.image}
                      alt="Rescue photo"
                      style={{
                        width: '100%',
                        maxHeight: 400,
                        objectFit: 'cover',
                        display: 'block',
                      }}
                    />
                  </motion.div>
                )}

                {/* Badges */}
                {(post.meals > 0 || post.co2 > 0) && (
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
                    {post.meals > 0 && (
                      <span style={{
                        background: 'rgba(251,191,36,0.12)',
                        color: '#92400e',
                        border: '1px solid rgba(251,191,36,0.3)',
                        borderRadius: 20,
                        padding: '3px 10px',
                        fontSize: 12,
                        fontWeight: 600,
                        fontFamily: 'var(--font-display)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                      }}>
                        <Utensils size={11} />
                        {post.meals} meals
                      </span>
                    )}
                    {post.co2 > 0 && (
                      <span style={{
                        background: 'rgba(34,197,94,0.1)',
                        color: '#166534',
                        border: '1px solid rgba(34,197,94,0.2)',
                        borderRadius: 20,
                        padding: '3px 10px',
                        fontSize: 12,
                        fontWeight: 600,
                        fontFamily: 'var(--font-display)',
                      }}>
                        {post.co2} kg CO2 saved
                      </span>
                    )}
                  </div>
                )}

                {/* Actions */}
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 4,
                  paddingTop: 10,
                  borderTop: '1px solid #f1f5f9',
                }}>
                  {/* Like button */}
                  <motion.button
                    onClick={() => toggleLike(post.id)}
                    aria-label={likeData.liked ? 'Unlike post' : 'Like post'}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.85 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 17 }}
                    style={{
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      padding: '6px 10px',
                      borderRadius: 8,
                      color: likeData.liked ? '#EF4444' : '#94a3b8',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 4,
                      fontFamily: 'var(--font-display)',
                      fontSize: 12,
                      fontWeight: 600,
                      transition: 'background 0.2s',
                    }}
                  >
                    <Heart size={15} fill={likeData.liked ? '#EF4444' : 'none'} />
                    <span>{likeData.count}</span>
                  </motion.button>

                  {/* Comment icon — toggles comment section open/closed */}
                  <motion.button
                    onClick={() => toggleComments(post.id)}
                    aria-label={commentsOpen ? 'Hide comments' : 'Show comments'}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.85 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 17 }}
                    style={{
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      padding: '6px 10px',
                      borderRadius: 8,
                      color: commentsOpen ? '#F97316' : '#94a3b8',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 4,
                      fontFamily: 'var(--font-display)',
                      fontSize: 12,
                      fontWeight: 600,
                      transition: 'color 0.2s',
                    }}
                  >
                    <MessageCircle size={15} fill={commentsOpen ? 'rgba(249,115,22,0.15)' : 'none'} />
                    <span>{post.comments.length}</span>
                  </motion.button>
                </div>

                {/* Comments — hidden by default, only shown when comment icon clicked */}
                <CommentSection
                  comments={post.comments}
                  postId={post.id}
                  onAddComment={addComment}
                  isOpen={commentsOpen}
                  onToggle={() => toggleComments(post.id)}
                />
              </GlassCard>
            );
          })}
        </div>
      </div>
    </section>
  );
}
