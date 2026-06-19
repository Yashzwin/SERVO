import { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

export default function ScrollVideo({
  videoSrc,
  fallbackImage,
  children,
  overlayOpacity = [0.3, 0.7],
  overlayColor = '#0f172a',
}) {
  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const [videoLoaded, setVideoLoaded] = useState(false);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  const opacity = useTransform(scrollYProgress, [0, 0.2, 0.8, 1], [overlayOpacity[0], overlayOpacity[1], overlayOpacity[1], overlayOpacity[0]]);
  const videoOpacity = useTransform(scrollYProgress, [0, 0.1, 0.9, 1], [0.6, 1, 1, 0.6]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !videoLoaded) return;

    const unsubscribe = scrollYProgress.on('change', (v) => {
      if (video.duration) {
        video.currentTime = v * video.duration;
      }
    });

    return () => unsubscribe();
  }, [scrollYProgress, videoLoaded]);

  return (
    <div
      ref={containerRef}
      style={{
        position: 'relative',
        height: '300vh',
      }}
    >
      <div
        style={{
          position: 'sticky',
          top: 0,
          height: '100vh',
          overflow: 'hidden',
        }}
      >
        {/* Video / Image */}
        <motion.div
          style={{
            position: 'absolute',
            inset: 0,
            opacity: videoOpacity,
          }}
        >
          {videoSrc ? (
            <video
              ref={videoRef}
              src={videoSrc}
              muted
              playsInline
              preload="auto"
              onLoadedData={() => setVideoLoaded(true)}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
              }}
            />
          ) : (
            fallbackImage && (
              <img
                src={fallbackImage}
                alt="Hero background"
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                }}
              />
            )
          )}
        </motion.div>

        {/* Dark overlay */}
        <motion.div
          style={{
            position: 'absolute',
            inset: 0,
            background: overlayColor,
            opacity,
          }}
        />

        {/* Content on top */}
        <div
          style={{
            position: 'relative',
            zIndex: 2,
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '0 24px',
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
