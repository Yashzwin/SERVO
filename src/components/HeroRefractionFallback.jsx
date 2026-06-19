export default function HeroRefractionFallback() {
  return (
    <div style={{
      position: 'absolute',
      inset: 0,
      zIndex: 0,
      pointerEvents: 'none',
      background: 'radial-gradient(ellipse at 60% 40%, rgba(249,115,22,0.06) 0%, transparent 60%)',
    }} aria-hidden="true" />
  );
}
