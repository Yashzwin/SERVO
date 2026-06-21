import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bot, Send, X, Sparkles } from 'lucide-react';
import { sendChatMessage } from '../utils/aiChatEngine';

/* ── Page links the AI can reference ── */
const PAGE_LINKS = {
  home: '/',
  scanner: '/scanner',
  map: '/map',
  volunteer: '/volunteer',
  impact: '/impact',
  community: '/community',
  leaderboard: '/leaderboard',
  settings: '/settings',
  about: '/about',
};

/* ── Render markdown-ish text to JSX (bold, links, bullets) ── */
function renderMessage(text) {
  if (!text) return null;
  const lines = text.split('\n');
  const elements = [];
  let key = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim()) { elements.push(<div key={key++} style={{ height: 6 }} />); continue; }

    // Check for page link references like [Go to Scanner](/scanner)
    const linkRegex = /\[([^\]]+)\]\(([^)]+)\)/g;
    const bullets = /^[\s]*[-•*]\s+/.test(line);

    if (bullets) {
      const cleaned = line.replace(/^[\s]*[-•*]\s+/, '');
      elements.push(
        <div key={key++} style={{ display: 'flex', gap: 6, paddingLeft: 4, marginBottom: 3 }}>
          <span style={{ color: '#F97316', flexShrink: 0, marginTop: 1 }}>•</span>
          <span>{renderInline(cleaned)}</span>
        </div>
      );
    } else if (line.startsWith('**') && line.endsWith('**')) {
      elements.push(
        <div key={key++} style={{ fontWeight: 700, marginTop: 6, marginBottom: 2, color: '#0f172a' }}>
          {renderInline(line)}
        </div>
      );
    } else if (linkRegex.test(line)) {
      linkRegex.lastIndex = 0;
      elements.push(
        <div key={key++} style={{ marginBottom: 4 }}>{renderInline(line)}</div>
      );
    } else {
      elements.push(<div key={key++} style={{ marginBottom: 4 }}>{renderInline(line)}</div>);
    }
  }
  return elements;
}

function renderInline(text) {
  if (!text) return '';
  const parts = [];
  let remaining = text;
  let k = 0;

  // Bold **text**
  const boldSplit = remaining.split(/(\*\*[^*]+\*\*)/g);
  for (const part of boldSplit) {
    if (part.startsWith('**') && part.endsWith('**')) {
      parts.push(<strong key={k++} style={{ color: '#0f172a' }}>{part.slice(2, -2)}</strong>);
    } else {
      // Links [text](url)
      const linkSplit = part.split(/(\[[^\]]+\]\([^)]+\))/g);
      for (const lp of linkSplit) {
        const m = lp.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
        if (m) {
          parts.push(
            <a key={k++} href={m[2]} style={{
              color: '#F97316', textDecoration: 'underline', textDecorationStyle: 'dotted',
              textUnderlineOffset: 2, fontWeight: 500,
            }}>
              {m[1]}
            </a>
          );
        } else {
          parts.push(lp);
        }
      }
    }
  }
  return parts;
}

/* ── Scoped CSS ── */
const scopedCSS = `
  .servo-chat-overlay {
    position: fixed;
    inset: 0;
    background: rgba(0,0,0,0.15);
    backdrop-filter: blur(2px);
    z-index: 997;
  }
  .servo-chat-panel {
    position: fixed;
    top: 0;
    right: 0;
    bottom: 0;
    width: 420px;
    max-width: 100vw;
    z-index: 1001;
    display: flex;
    flex-direction: column;
    background: #ffffff;
    box-shadow: -8px 0 40px rgba(0,0,0,0.1);
    font-family: var(--font-display, 'Space Grotesk', system-ui, sans-serif);
  }
  .servo-chat-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 16px 20px;
    border-bottom: 1px solid #f1f5f9;
    flex-shrink: 0;
    background: #ffffff;
  }
  .servo-chat-header-left {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .servo-chat-avatar {
    width: 40px;
    height: 40px;
    border-radius: 12px;
    background: linear-gradient(135deg, #F97316, #EA580C);
    display: flex;
    align-items: center;
    justify-content: center;
    color: #fff;
    box-shadow: 0 2px 8px rgba(249,115,22,0.25);
  }
  .servo-chat-header-title {
    font-size: 16px;
    font-weight: 700;
    color: #0f172a;
  }
  .servo-chat-header-sub {
    font-size: 12px;
    color: #94a3b8;
  }
  .servo-chat-close {
    width: 36px;
    height: 36px;
    border-radius: 10px;
    border: none;
    background: #f8fafc;
    color: #64748b;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.15s;
  }
  .servo-chat-close:hover { background: #f1f5f9; color: #0f172a; }

  .servo-chat-messages {
    flex: 1;
    overflow-y: auto;
    padding: 20px;
    display: flex;
    flex-direction: column;
    gap: 16px;
    scroll-behavior: smooth;
  }
  .servo-chat-messages::-webkit-scrollbar { width: 3px; }
  .servo-chat-messages::-webkit-scrollbar-track { background: transparent; }
  .servo-chat-messages::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 3px; }

  .servo-chat-msg { max-width: 85%; }
  .servo-chat-msg--user {
    align-self: flex-end;
  }
  .servo-chat-msg--assistant {
    align-self: flex-start;
  }

  .servo-chat-bubble {
    padding: 10px 14px;
    border-radius: 14px;
    font-size: 13.5px;
    line-height: 1.6;
    word-break: break-word;
  }
  .servo-chat-msg--user .servo-chat-bubble {
    background: linear-gradient(135deg, #F97316, #EA580C);
    color: #fff;
    border-bottom-right-radius: 4px;
  }
  .servo-chat-msg--assistant .servo-chat-bubble {
    background: #f8fafc;
    color: #1e293b;
    border: 1px solid #e2e8f0;
    border-bottom-left-radius: 4px;
  }
  .servo-chat-msg--assistant .servo-chat-bot-icon {
    width: 26px;
    height: 26px;
    border-radius: 7px;
    background: linear-gradient(135deg, #F97316, #EA580C);
    color: #fff;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    margin-top: 2px;
  }

  .servo-chat-typing {
    display: flex;
    gap: 5px;
    padding: 10px 14px;
    background: #f8fafc;
    border: 1px solid #e2e8f0;
    border-radius: 14px;
    border-bottom-left-radius: 4px;
    width: fit-content;
  }
  .servo-chat-typing-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: #94a3b8;
    animation: servo-dot-bounce 1.2s ease-in-out infinite;
  }
  .servo-chat-typing-dot:nth-child(2) { animation-delay: 0.15s; }
  .servo-chat-typing-dot:nth-child(3) { animation-delay: 0.3s; }
  @keyframes servo-dot-bounce {
    0%, 80%, 100% { transform: scale(0.6); opacity: 0.4; }
    40% { transform: scale(1); opacity: 1; }
  }

  .servo-chat-suggestions {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    padding: 0 20px 12px;
  }
  .servo-chat-suggestion {
    padding: 6px 12px;
    border-radius: 8px;
    border: 1px solid #e2e8f0;
    background: #f8fafc;
    color: #475569;
    font-size: 12px;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.15s;
    font-family: var(--font-display, 'Space Grotesk', system-ui, sans-serif);
  }
  .servo-chat-suggestion:hover {
    border-color: #F97316;
    color: #F97316;
    background: rgba(249,115,22,0.04);
  }

  .servo-chat-input-bar {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 14px 16px;
    border-top: 1px solid #f1f5f9;
    background: #ffffff;
    flex-shrink: 0;
  }
  .servo-chat-input {
    flex: 1;
    border: 1.5px solid #e2e8f0;
    border-radius: 10px;
    padding: 10px 14px;
    font-size: 13.5px;
    font-family: var(--font-display, 'Space Grotesk', system-ui, sans-serif);
    color: #0f172a;
    background: #f8fafc;
    outline: none;
    resize: none;
    max-height: 80px;
    line-height: 1.4;
    transition: border-color 0.2s;
  }
  .servo-chat-input:focus { border-color: #F97316; background: #fff; }
  .servo-chat-input::placeholder { color: #94a3b8; }

  .servo-chat-send {
    width: 38px;
    height: 38px;
    border-radius: 10px;
    border: none;
    background: linear-gradient(135deg, #F97316, #EA580C);
    color: #fff;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    transition: transform 0.15s, opacity 0.15s;
  }
  .servo-chat-send:hover { transform: scale(1.05); }
  .servo-chat-send:disabled { opacity: 0.4; cursor: not-allowed; transform: none; }

  .servo-chat-nav-btn {
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 4px 10px;
    border-radius: 8px;
    border: none;
    background: rgba(249,115,22,0.08);
    color: #F97316;
    font-size: 12px;
    font-weight: 500;
    cursor: pointer;
    font-family: var(--font-display, 'Space Grotesk', system-ui, sans-serif);
    text-decoration: none;
    transition: all 0.15s;
    flex-shrink: 0;
  }
  .servo-chat-nav-btn:hover {
    background: rgba(249,115,22,0.15);
  }

  @media (max-width: 480px) {
    .servo-chat-panel {
      width: 100vw;
    }
  }
`;

/* ── Quick action suggestions ── */
const QUICK_ACTIONS = [
  { label: 'Food Safety', query: 'Tell me about food safety guidelines' },
  { label: 'How to Post', query: 'How do I post a donation?' },
  { label: 'View Map', query: 'Show me the map' },
  { label: 'Volunteer', query: 'How can I volunteer?' },
];

export default function AiChatAssistant({ isOpen, onClose }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  useEffect(() => {
    if (isOpen) setTimeout(() => inputRef.current?.focus(), 300);
  }, [isOpen]);

  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape' && isOpen) onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isOpen, onClose]);

  const handleSend = async (text) => {
    const msg = (text || input).trim();
    if (!msg || isLoading) return;

    const userMsg = { role: 'user', content: msg };
    const updated = [...messages, userMsg];
    setMessages(updated);
    setInput('');
    setIsLoading(true);

    try {
      const reply = await sendChatMessage(updated);
      setMessages(prev => [...prev, { role: 'assistant', content: reply }]);
    } catch {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: "I'm having trouble connecting. Please try again.",
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <>
      <style>{scopedCSS}</style>

      <AnimatePresence>
        {isOpen && (
          <>
            {/* Overlay */}
            <motion.div
              className="servo-chat-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onClose}
            />

            {/* Panel */}
            <motion.div
              className="servo-chat-panel"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            >
              {/* Header */}
              <div className="servo-chat-header">
                <div className="servo-chat-header-left">
                  <div className="servo-chat-avatar">
                    <Sparkles size={18} />
                  </div>
                  <div>
                    <div className="servo-chat-header-title">SERVO AI</div>
                    <div className="servo-chat-header-sub" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#22c55e', display: 'inline-block' }} />
                      Powered by Gemini
                    </div>
                  </div>
                </div>
                <button className="servo-chat-close" onClick={onClose}>
                  <X size={18} />
                </button>
              </div>

              {/* Messages */}
              <div className="servo-chat-messages">
                {messages.length === 0 && (
                  <div style={{ textAlign: 'center', padding: '40px 20px' }}>
                    <Bot size={40} color="#e2e8f0" style={{ marginBottom: 12 }} />
                    <div style={{ fontSize: 14, color: '#94a3b8', fontWeight: 500 }}>
                      What can I help you with?
                    </div>
                  </div>
                )}

                {messages.map((msg, i) => (
                  <motion.div
                    key={i}
                    className={`servo-chat-msg servo-chat-msg--${msg.role}`}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.15 }}
                  >
                    {msg.role === 'assistant' && (
                      <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                        <div className="servo-chat-bot-icon">
                          <Bot size={13} />
                        </div>
                        <div className="servo-chat-bubble">
                          {renderMessage(msg.content)}
                        </div>
                      </div>
                    )}
                    {msg.role === 'user' && (
                      <div className="servo-chat-bubble">{msg.content}</div>
                    )}
                  </motion.div>
                ))}

                {isLoading && (
                  <motion.div
                    className="servo-chat-msg servo-chat-msg--assistant"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                      <div className="servo-chat-bot-icon">
                        <Bot size={13} />
                      </div>
                      <div className="servo-chat-typing">
                        <div className="servo-chat-typing-dot" />
                        <div className="servo-chat-typing-dot" />
                        <div className="servo-chat-typing-dot" />
                      </div>
                    </div>
                  </motion.div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Quick actions */}
              {messages.length === 0 && (
                <div className="servo-chat-suggestions">
                  {QUICK_ACTIONS.map((a) => (
                    <button key={a.label} className="servo-chat-suggestion" onClick={() => handleSend(a.query)}>
                      {a.label}
                    </button>
                  ))}
                </div>
              )}

              {/* Input */}
              <div className="servo-chat-input-bar">
                <input
                  ref={inputRef}
                  className="servo-chat-input"
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Ask anything..."
                  maxLength={500}
                  disabled={isLoading}
                />
                <button
                  className="servo-chat-send"
                  onClick={() => handleSend()}
                  disabled={!input.trim() || isLoading}
                >
                  <Send size={17} />
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
