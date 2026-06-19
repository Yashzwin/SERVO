export default function LoadingFallback() {
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '60vh',
      fontFamily: "'Space Grotesk', system-ui, sans-serif",
      color: '#94a3b8',
      fontSize: '0.9rem',
    }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{
          width: 32, height: 32,
          borderRadius: '50%',
          border: '3px solid #e2e8f0',
          borderTopColor: '#F97316',
          animation: 'spin 0.8s linear infinite',
          margin: '0 auto 12px',
        }} />
        Loading…
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    </div>
  );
}
