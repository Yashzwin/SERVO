import React from 'react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('SERVO ErrorBoundary caught:', error, errorInfo);
  }

  handleReload = () => {
    this.setState({ hasError: false });
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 48,
          fontFamily: "'Space Grotesk', system-ui, sans-serif",
          textAlign: 'center',
        }}>
          <div style={{
            width: 64, height: 64, borderRadius: 16,
            background: 'rgba(239, 68, 68, 0.1)',
            border: '1px solid rgba(239, 68, 68, 0.2)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            marginBottom: 24, fontSize: 28,
          }}>
            ⚠
          </div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#0f172a', marginBottom: 8 }}>
            Something went wrong
          </h1>
          <p style={{ fontSize: '0.95rem', color: '#64748b', marginBottom: 24, maxWidth: 620, lineHeight: 1.6 }}>
            SERVO encountered an unexpected error. You can try refreshing or heading back to the home page.
          </p>
          {this.state.error && (
            <pre style={{
              fontSize: 12, color: '#ef4444', background: '#fef2f2',
              border: '1px solid #fecaca', borderRadius: 8, padding: 16,
              maxWidth: 600, overflow: 'auto', textAlign: 'left',
              marginBottom: 24, whiteSpace: 'pre-wrap', wordBreak: 'break-word',
            }}>
              {this.state.error.message}
            </pre>
          )}
          <button
            onClick={this.handleReload}
            style={{
              padding: '12px 28px', borderRadius: 12,
              background: 'linear-gradient(135deg, #F97316, #EA580C)',
              color: '#fff', border: 'none', cursor: 'pointer',
              fontWeight: 600, fontSize: '0.9rem',
              fontFamily: "'Space Grotesk', system-ui, sans-serif",
            }}
          >
            Go to Home
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
