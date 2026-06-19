export default function MorphBlob({
  size = 400,
  color1 = 'rgba(249, 115, 22, 0.07)',
  color2 = 'rgba(251, 146, 60, 0.04)',
  duration = 12,
  className = '',
  style = {},
  ...rest
}) {
  return (
    <div
      className={className}
      style={{
        position: 'absolute',
        pointerEvents: 'none',
        zIndex: 0,
        ...style,
      }}
      aria-hidden="true"
      {...rest}
    >
      <svg
        viewBox="0 0 200 200"
        xmlns="http://www.w3.org/2000/svg"
        style={{
          width: size,
          height: size,
          filter: 'blur(30px)',
          animation: `morph-rotate ${duration * 2}s linear infinite`,
        }}
      >
        <defs>
          <linearGradient id={`morph-grad-${size}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={color1} />
            <stop offset="100%" stopColor={color2} />
          </linearGradient>
        </defs>
        <path
          fill={`url(#morph-grad-${size})`}
          d="M 100 20 C 130 20 160 35 175 60 C 190 85 185 115 170 135 C 155 155 130 180 100 180 C 70 180 45 155 30 135 C 15 115 10 85 25 60 C 40 35 70 20 100 20 Z"
        >
          <animate
            attributeName="d"
            dur={`${duration}s`}
            repeatCount="indefinite"
            values="
              M 100 20 C 130 20 160 35 175 60 C 190 85 185 115 170 135 C 155 155 130 180 100 180 C 70 180 45 155 30 135 C 15 115 10 85 25 60 C 40 35 70 20 100 20 Z;
              M 100 15 C 140 25 175 50 180 75 C 185 100 165 140 140 160 C 115 180 80 185 55 165 C 30 145 15 110 20 80 C 25 50 60 5 100 15 Z;
              M 100 25 C 125 15 165 40 180 70 C 195 100 180 130 160 150 C 140 170 110 190 80 175 C 50 160 20 135 15 105 C 10 75 75 35 100 25 Z;
              M 100 20 C 130 20 160 35 175 60 C 190 85 185 115 170 135 C 155 155 130 180 100 180 C 70 180 45 155 30 135 C 15 115 10 85 25 60 C 40 35 70 20 100 20 Z
            "
            calcMode="spline"
            keySplines="0.42 0 0.58 1; 0.42 0 0.58 1; 0.42 0 0.58 1"
            keyTimes="0; 0.33; 0.66; 1"
          />
        </path>
      </svg>

      <style>{`
        @keyframes morph-rotate {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @media (prefers-reduced-motion: reduce) {
          [aria-hidden="true"] svg { animation-duration: ${duration * 10}s !important; }
        }
      `}</style>
    </div>
  );
}
