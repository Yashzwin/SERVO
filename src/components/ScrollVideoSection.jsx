import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

/**
 * ScrollVideoSection — Auto-playing looping video with stat overlays.
 * Detects video availability and uses IntersectionObserver for play/pause.
 */
export default function ScrollVideoSection() {
  const videoRef = useRef(null);
  const sectionRef = useRef(null);
  const [hasVideo, setHasVideo] = useState(false);

  useEffect(() => {
    const video = document.createElement('video');
    video.preload = 'auto';
    video.src = '/rescue-scrub.mp4';
    const onOk = () => { setHasVideo(true); video.remove(); };
    const onErr = () => { setHasVideo(false); video.remove(); };
    video.onloadeddata = onOk;
    video.onerror = onErr;
    video.load();
  }, []);

  useEffect(() => {
    if (!hasVideo) return;
    const video = videoRef.current;
    const section = sectionRef.current;
    if (!video || !section) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      },
      { threshold: 0.1 }
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, [hasVideo]);

  if (!hasVideo) return null;

  return (
    <div
      ref={sectionRef}
      style={{
        position: 'relative',
        height: '80vh',
        minHeight: 500,
        overflow: 'hidden',
        background: '#0f172a',
        marginTop: 40,
      }}
    >
      <video
        ref={videoRef}
        muted
        loop
        playsInline
        autoPlay
        preload="auto"
        src="/rescue-scrub.mp4"
        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
      />

      {/* Vignette */}
      <div style={{
        position: 'absolute', inset: 0,
        background: 'radial-gradient(ellipse at center, rgba(15,23,42,0.0) 30%, rgba(15,23,42,0.5) 100%)',
        pointerEvents: 'none',
      }} />

      {/* Top/bottom fade */}
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, height: 100,
        background: 'linear-gradient(#f8fafc, transparent)', pointerEvents: 'none', zIndex: 1,
      }} />
      <div style={{
        position: 'absolute', bottom: 0, left: 0, right: 0, height: 100,
        background: 'linear-gradient(transparent, #f8fafc)', pointerEvents: 'none', zIndex: 1,
      }} />

      {/* Center content */}
      <div style={{
        position: 'absolute', inset: 0,
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        zIndex: 2, padding: '0 24px',
      }}>
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          style={{
            fontSize: 'clamp(0.7rem, 1.2vw, 0.85rem)', color: 'rgba(255,255,255,0.5)',
            fontWeight: 600, letterSpacing: '0.2em', textTransform: 'uppercase',
            marginBottom: 20, fontFamily: 'var(--font-display)',
          }}
        >
          Real Impact, Real Time
        </motion.p>

        <div style={{
          display: 'flex', flexWrap: 'wrap', justifyContent: 'center',
          gap: 'clamp(24px, 4vw, 60px)',
          padding: 'clamp(20px, 3vw, 36px) clamp(24px, 4vw, 52px)',
          borderRadius: 20,
          background: 'rgba(0,0,0,0.4)',
          backdropFilter: 'blur(20px) saturate(1.8) brightness(0.95)',
          WebkitBackdropFilter: 'blur(20px) saturate(1.8) brightness(0.95)',
          border: '1px solid rgba(255,255,255,0.1)',
          boxShadow: 'inset 0 1px 0 0 rgba(255,255,255,0.12), 0 8px 32px rgba(0,0,0,0.3)',
        }}>
          {[
            { value: '847,392', label: 'kg of food rescued' },
            { value: '2.3M', label: 'meals served' },
            { value: '$3.4M', label: 'food value saved' },
          ].map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.15 * i }}
              style={{
                textAlign: 'center', padding: '0 clamp(12px, 2vw, 28px)',
                borderRight: i < 2 ? '1px solid rgba(255,255,255,0.12)' : 'none',
              }}
            >
              <div style={{
                fontSize: 'clamp(2rem, 5vw, 3.5rem)', fontWeight: 700, color: '#ffffff',
                lineHeight: 1, letterSpacing: '-0.03em', fontFamily: 'var(--font-display)',
              }}>
                {stat.value}
              </div>
              <div style={{
                fontSize: 'clamp(0.7rem, 1vw, 0.8rem)', color: 'rgba(255,255,255,0.5)',
                fontWeight: 500, marginTop: 8, fontFamily: 'var(--font-display)', whiteSpace: 'nowrap',
              }}>
                {stat.label}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
