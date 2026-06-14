import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, MessageCircle, Share2 } from 'lucide-react';

const feedPosts = [
  {
    id: 1, name: 'Ananya S.', initial: 'A', city: 'Delhi', timeAgo: '15m ago',
    rescued: '45 portions of dal makhani from Green Leaf Restaurant',
    emoji: '🍛', kg: 18, meals: 45, likes: 234, comments: 12,
    color: '#22c55e',
  },
  {
    id: 2, name: 'Rahul K.', initial: 'R', city: 'Chennai', timeAgo: '32m ago',
    rescued: 'Rescued 25kg of fresh vegetables from local market',
    emoji: '🥦', kg: 25, meals: 50, likes: 189, comments: 8,
    color: '#f97316',
  },
  {
    id: 3, name: 'Robin Hood Army', initial: 'R', city: 'Mumbai', timeAgo: '1h ago',
    rescued: 'Massive rescue! 120 portions from wedding banquet',
    emoji: '🎉', kg: 48, meals: 120, likes: 567, comments: 34,
    color: '#eab308',
  },
  {
    id: 4, name: 'Priya M.', initial: 'P', city: 'Bangalore', timeAgo: '1.5h ago',
    rescued: 'Bread rescue from Hotel Sunrise — 60 fresh loaves',
    emoji: '🍞', kg: 15, meals: 30, likes: 98, comments: 5,
    color: '#3b82f6',
  },
  {
    id: 5, name: 'Student Welfare Club', initial: 'S', city: 'Delhi', timeAgo: '2h ago',
    rescued: 'College canteen surplus saved from DU North',
    emoji: '🎓', kg: 11, meals: 28, likes: 145, comments: 9,
    color: '#a855f7',
  },
  {
    id: 6, name: 'ISKCON Team', initial: 'I', city: 'Kolkata', timeAgo: '3h ago',
    rescued: 'Distributed 200 snack packs to children\'s shelter',
    emoji: '🙏', kg: 40, meals: 200, likes: 432, comments: 21,
    color: '#ef4444',
  },
  {
    id: 7, name: 'Greenleaf Cafe', initial: 'G', city: 'Pune', timeAgo: '4h ago',
    rescued: 'Daily bread rescue program — Day 147!',
    emoji: '🌿', kg: 8, meals: 16, likes: 67, comments: 3,
    color: '#22c55e',
  },
  {
    id: 8, name: 'Riya J.', initial: 'R', city: 'Kolkata', timeAgo: '5h ago',
    rescued: 'My first food rescue! 12kg of dal from local restaurant',
    emoji: '⭐', kg: 12, meals: 24, likes: 312, comments: 18,
    color: '#f97316',
  },
];

const notifications = [
  '🔔 Riya in Mumbai just rescued 12kg of dal!',
  '🔔 Ananya served 45 meals to Delhi shelter!',
  '🔔 Robin Hood Army picked up 48kg from a wedding!',
  '🔔 Rahul saved 25kg of fresh produce!',
  '🔔 ISKCON distributed 200 snack packs to kids!',
  '🔔 Student Welfare Club rescued 11kg from DU canteen!',
];

export default function CommunityFeed() {
  const [likesState, setLikesState] = useState(() => {
    const state = {};
    feedPosts.forEach(p => { state[p.id] = { count: p.likes, liked: false }; });
    return state;
  });
  const [notification, setNotification] = useState(null);

  useEffect(() => {
    const interval = setInterval(() => {
      const randomNotif = notifications[Math.floor(Math.random() * notifications.length)];
      setNotification({ text: randomNotif, key: Date.now() });
      setTimeout(() => setNotification(null), 4000);
    }, 10000);
    return () => clearInterval(interval);
  }, []);

  const toggleLike = (id) => {
    setLikesState(prev => {
      const post = prev[id];
      return {
        ...prev,
        [id]: {
          count: post.liked ? post.count - 1 : post.count + 1,
          liked: !post.liked,
        },
      };
    });
  };

  return (
    <section id="community" style={{
      padding: '80px 24px',
      maxWidth: 1200,
      margin: '0 auto',
      fontFamily: "'Inter', system-ui, -apple-system, sans-serif",
      position: 'relative',
    }}>
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7 }}
        style={{ textAlign: 'center', marginBottom: 48 }}
      >
        <h2 style={{
          fontSize: 'clamp(28px, 5vw, 42px)',
          fontWeight: 800,
          color: '#f0fdf4',
          margin: '0 0 12px',
        }}>
          💬 The Rescuers
        </h2>
        <p style={{
          fontSize: 'clamp(16px, 2.5vw, 20px)',
          color: '#86efac',
          maxWidth: 550,
          margin: '0 auto',
          lineHeight: 1.6,
        }}>
          See who's making a difference right now
        </p>
      </motion.div>

      {/* Top Rescue of the Day Banner */}
      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        style={{
          background: 'linear-gradient(135deg, rgba(234,179,8,0.08) 0%, rgba(17,24,20,1) 60%)',
          border: '1px solid #eab308',
          borderRadius: 18,
          padding: '28px 32px',
          marginBottom: 40,
          display: 'flex',
          alignItems: 'center',
          gap: 20,
          flexWrap: 'wrap',
          boxShadow: '0 0 30px rgba(234,179,8,0.08)',
        }}
      >
        <div style={{
          background: 'linear-gradient(135deg, #eab308, #f97316)',
          borderRadius: 12,
          padding: '8px 16px',
          fontSize: 13,
          fontWeight: 700,
          color: '#0a0f0d',
          letterSpacing: '0.5px',
          whiteSpace: 'nowrap',
        }}>
          ⭐ Today's Hero Rescue
        </div>
        <div style={{ flex: 1, minWidth: 280 }}>
          <p style={{
            fontSize: 'clamp(15px, 2vw, 18px)',
            color: '#f0fdf4',
            fontWeight: 600,
            lineHeight: 1.5,
            margin: 0,
          }}>
            <span style={{ color: '#22c55e' }}>Ananya S.</span> rescued{' '}
            <strong style={{ color: '#eab308' }}>48kg</strong> from
            Celebration Banquet Hall → <strong style={{ color: '#f97316' }}>120 meals</strong>{' '}
            served to Saket Night Shelter
          </p>
        </div>
        <span style={{ fontSize: 36, flexShrink: 0 }}>❤️</span>
      </motion.div>

      {/* Feed Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(2, 1fr)',
        gap: 20,
      }}
      className="feed-grid"
      >
        {feedPosts.map((post, i) => (
          <motion.div
            key={post.id}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45, delay: i * 0.08 }}
            className="card"
            style={{
              background: '#111814',
              border: '1px solid #166534',
              borderRadius: 16,
              padding: '24px',
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
              transition: 'transform 0.3s ease, box-shadow 0.3s ease',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.transform = 'translateY(-3px)';
              e.currentTarget.style.boxShadow = '0 10px 30px rgba(22,163,74,0.1)';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = 'none';
            }}
          >
            {/* User Info */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{
                width: 44, height: 44,
                borderRadius: '50%',
                background: `linear-gradient(135deg, ${post.color}, ${post.color}aa)`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 18,
                fontWeight: 800,
                color: '#0a0f0d',
                flexShrink: 0,
              }}>
                {post.initial}
              </div>
              <div>
                <div style={{ fontSize: 15, fontWeight: 700, color: '#f0fdf4' }}>
                  {post.name}
                </div>
                <div style={{ fontSize: 13, color: '#4ade80' }}>
                  {post.city} · {post.timeAgo}
                </div>
              </div>
            </div>

            {/* Rescue Text */}
            <div style={{
              fontSize: 15,
              color: '#86efac',
              lineHeight: 1.55,
            }}>
              {post.emoji} Rescued {post.kg}kg — {post.rescued}
            </div>

            {/* Impact Row */}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <span style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                background: 'rgba(34,197,94,0.12)',
                border: '1px solid rgba(34,197,94,0.25)',
                borderRadius: 20,
                padding: '5px 12px',
                fontSize: 13,
                fontWeight: 600,
                color: '#22c55e',
              }}>
                🍽️ {post.meals} meals saved
              </span>
              <span style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                background: 'rgba(249,115,22,0.1)',
                border: '1px solid rgba(249,115,22,0.25)',
                borderRadius: 20,
                padding: '5px 12px',
                fontSize: 13,
                fontWeight: 600,
                color: '#f97316',
              }}>
                🌱 {(post.kg * 0.6).toFixed(1)} kg CO₂ prevented
              </span>
            </div>

            {/* Action Buttons */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: 20,
              marginTop: 4,
              paddingTop: 12,
              borderTop: '1px solid rgba(22,101,52,0.3)',
            }}>
              <button
                onClick={() => toggleLike(post.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  padding: '4px 8px',
                  borderRadius: 8,
                  transition: 'background 0.2s',
                  fontSize: 14,
                  color: likesState[post.id].liked ? '#ef4444' : '#86efac',
                }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(239,68,68,0.1)'}
                onMouseLeave={e => e.currentTarget.style.background = 'none'}
              >
                <Heart
                  size={18}
                  fill={likesState[post.id].liked ? '#ef4444' : 'none'}
                  color={likesState[post.id].liked ? '#ef4444' : '#86efac'}
                />
                <span style={{ fontWeight: 600 }}>{likesState[post.id].count}</span>
              </button>
              <button style={{
                display: 'flex', alignItems: 'center', gap: 6,
                background: 'none', border: 'none', cursor: 'pointer',
                padding: '4px 8px', borderRadius: 8, fontSize: 14, color: '#86efac',
              }}>
                <MessageCircle size={18} color="#86efac" />
                <span style={{ fontWeight: 600 }}>{post.comments}</span>
              </button>
              <button style={{
                display: 'flex', alignItems: 'center', gap: 6,
                background: 'none', border: 'none', cursor: 'pointer',
                padding: '4px 8px', borderRadius: 8, fontSize: 14, color: '#86efac',
                marginLeft: 'auto',
              }}>
                <Share2 size={18} color="#86efac" />
              </button>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Floating Notification */}
      <AnimatePresence>
        {notification && (
          <motion.div
            key={notification.key}
            initial={{ opacity: 0, x: 100, y: 20 }}
            animate={{ opacity: 1, x: 0, y: 0 }}
            exit={{ opacity: 0, x: 100, y: 20 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            style={{
              position: 'fixed',
              bottom: 20,
              right: 20,
              zIndex: 999,
              background: '#111814',
              border: '1px solid #16a34a',
              borderRadius: 14,
              padding: '16px 22px',
              boxShadow: '0 0 30px rgba(22,163,74,0.25), 0 8px 32px rgba(0,0,0,0.4)',
              maxWidth: 380,
              fontSize: 15,
              fontWeight: 600,
              color: '#f0fdf4',
              lineHeight: 1.5,
            }}
          >
            {notification.text}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Responsive */}
      <style>{`
        @media (max-width: 768px) {
          .feed-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </section>
  );
}
