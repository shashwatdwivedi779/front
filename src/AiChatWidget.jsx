import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Bot, MessageCircle, Send, Sparkles, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { api } from './api'
import { SALES_PHONES, whatsappUrl } from './catalog'

const DAILY_LIMIT = 10
const MAX_INPUT_CHARS = 400
const STORAGE_KEY = 'ezytek-ai-quota-v1'

const STARTER_PROMPTS = [
  'Automatic car washer with dryer',
  'Commercial car washing setup',
  'Steam car washer machine',
  'High pressure car washer 5HP',
]

function todayStamp() {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

function loadStoredRemaining() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return DAILY_LIMIT
    const parsed = JSON.parse(raw)
    if (parsed?.date === todayStamp() && typeof parsed?.remaining === 'number') {
      return Math.max(0, Math.min(DAILY_LIMIT, parsed.remaining))
    }
  } catch {
    // Ignore storage errors
  }
  return DAILY_LIMIT
}

function saveStoredRemaining(remaining) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ date: todayStamp(), remaining }))
  } catch {
    // Ignore storage errors
  }
}

function isSafeInternalPath(href) {
  return (
    typeof href === 'string' &&
    href.startsWith('/') &&
    !href.startsWith('//') &&
    !/[\\\x00-\x1f]/.test(href)
  )
}

// Pure React inline renderer for [Label](/internal-path) and **bold** (no innerHTML / XSS risk)
function FormattedMessage({ text, onNavigate }) {
  const lines = String(text || '').split('\n')
  const tokenRegex = /(\[([^\]]+)\]\(([^)]+)\)|\*\*([^*]+)\*\*)/g

  return (
    <div className="ai-msg-text">
      {lines.map((line, lineIdx) => {
        const nodes = []
        let lastIndex = 0
        let match
        tokenRegex.lastIndex = 0
        while ((match = tokenRegex.exec(line)) !== null) {
          if (match.index > lastIndex) {
            nodes.push(line.slice(lastIndex, match.index))
          }
          if (match[2] && match[3]) {
            const label = match[2]
            const href = match[3].trim()
            if (isSafeInternalPath(href)) {
              nodes.push(
                <Link key={`${lineIdx}-${match.index}`} className="ai-inline-link" to={href} onClick={onNavigate}>
                  {label}
                </Link>,
              )
            } else {
              nodes.push(label)
            }
          } else if (match[4]) {
            nodes.push(<strong key={`${lineIdx}-${match.index}`}>{match[4]}</strong>)
          }
          lastIndex = tokenRegex.lastIndex
        }
        if (lastIndex < line.length) {
          nodes.push(line.slice(lastIndex))
        }
        return (
          <p key={lineIdx} className={line.trim() ? undefined : 'ai-empty-line'}>
            {nodes.length ? nodes : '\u00A0'}
          </p>
        )
      })}
    </div>
  )
}

const WELCOME_MESSAGE = {
  id: 'welcome',
  role: 'assistant',
  text: 'Hi! I am Ezytek AI Assistant. Tell me what cleaning or car washing equipment you need (e.g. Automatic Car Washer with Dryer, Steam Washer, Pressure Washer, or Turnkey Setup) and I will share the exact product links.',
  products: [],
}

export function AiChatWidget() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState([WELCOME_MESSAGE])
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [remaining, setRemaining] = useState(() => loadStoredRemaining())
  const [error, setError] = useState('')
  const listRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    if (open && listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight
    }
  }, [messages, busy, open])

  useEffect(() => {
    if (open) {
      const timer = setTimeout(() => inputRef.current?.focus(), 120)
      return () => clearTimeout(timer)
    }
    return undefined
  }, [open])

  const limitReached = remaining <= 0
  const waHref = whatsappUrl(
    SALES_PHONES[0].whatsapp,
    'Hello Ezytek Clean, I would like assistance choosing the right cleaning equipment.',
  )

  async function sendMessage(rawText) {
    const clean = String(rawText || '').trim()
    if (!clean || busy || limitReached) return
    if (clean.length > MAX_INPUT_CHARS) {
      setError(`Please keep your message under ${MAX_INPUT_CHARS} characters.`)
      return
    }

    const userMsg = { id: `u-${Date.now()}`, role: 'user', text: clean }
    const recentHistory = messages
      .filter((m) => m.id !== 'welcome')
      .slice(-4)
      .map((m) => ({ role: m.role, text: m.text }))

    setMessages((prev) => [...prev, userMsg])
    setInput('')
    setError('')
    setBusy(true)

    try {
      const response = await api('/ai/chat', {
        method: 'POST',
        body: { message: clean, history: recentHistory },
      })

      const nextRemaining =
        typeof response.remaining === 'number'
          ? Math.max(0, response.remaining)
          : Math.max(0, remaining - 1)
      setRemaining(nextRemaining)
      saveStoredRemaining(nextRemaining)

      const safeProducts = Array.isArray(response.products)
        ? response.products.filter((p) => p?.name && isSafeInternalPath(p?.path))
        : []

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: response.reply || 'Here are the matching products from Ezytek Clean.',
          products: safeProducts,
        },
      ])
    } catch (failure) {
      if (failure?.status === 429) {
        setRemaining(0)
        saveStoredRemaining(0)
      }
      setError(failure?.message || 'Could not get a reply right now. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  function handleSubmit(event) {
    event.preventDefault()
    sendMessage(input)
  }

  function handleProductNavigate() {
    if (window.innerWidth <= 740) setOpen(false)
  }

  return (
    <div className="ai-chat-root">
      {open && (
        <section className="ai-chat-panel" role="dialog" aria-label="Ezytek AI Assistant">
          <header className="ai-chat-header">
            <div className="ai-chat-brand">
              <span className="ai-chat-avatar" aria-hidden="true">
                <Bot size={18} />
              </span>
              <div>
                <strong>Ezytek AI Assistant</strong>
                <small>{remaining}/{DAILY_LIMIT} messages left today</small>
              </div>
            </div>
            <button
              type="button"
              className="ai-chat-close"
              aria-label="Close AI chat"
              onClick={() => setOpen(false)}
            >
              <X size={18} aria-hidden="true" />
            </button>
          </header>

          <div className="ai-chat-messages" ref={listRef}>
            {messages.map((msg) => (
              <div key={msg.id} className={'ai-msg is-' + msg.role}>
                <div className="ai-msg-bubble">
                  <FormattedMessage text={msg.text} onNavigate={handleProductNavigate} />
                  {Array.isArray(msg.products) && msg.products.length > 0 && (
                    <div className="ai-product-cards" aria-label="Recommended equipment">
                      {msg.products.map((prod) => (
                        <Link
                          key={prod.path}
                          to={prod.path}
                          className="ai-product-card"
                          onClick={handleProductNavigate}
                        >
                          <div>
                            <strong>{prod.name}</strong>
                            <span>{prod.category} · {prod.priceLabel}</span>
                          </div>
                          <ArrowRight size={15} aria-hidden="true" />
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {messages.length === 1 && !busy && !limitReached && (
              <div className="ai-starters" aria-label="Quick questions">
                {STARTER_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    className="ai-starter-chip"
                    onClick={() => sendMessage(prompt)}
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            )}

            {busy && (
              <div className="ai-msg is-assistant">
                <div className="ai-msg-bubble ai-typing" role="status" aria-label="Assistant is typing">
                  <span />
                  <span />
                  <span />
                </div>
              </div>
            )}
          </div>

          {error && <p className="ai-chat-error" role="alert">{error}</p>}

          {limitReached ? (
            <div className="ai-limit-banner">
              <p>Daily limit of {DAILY_LIMIT} messages reached. Continue with our team on WhatsApp.</p>
              <a className="btn btn-primary" href={waHref} target="_blank" rel="noopener noreferrer">
                <MessageCircle size={15} aria-hidden="true" /> Chat on WhatsApp
              </a>
            </div>
          ) : (
            <form className="ai-chat-form" onSubmit={handleSubmit}>
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about car wash plants, steam washers…"
                maxLength={MAX_INPUT_CHARS}
                disabled={busy}
                aria-label="Ask Ezytek AI Assistant"
              />
              <button
                type="submit"
                className="ai-send-btn"
                disabled={busy || !input.trim()}
                aria-label="Send message"
              >
                <Send size={16} aria-hidden="true" />
              </button>
            </form>
          )}
        </section>
      )}

      <button
        type="button"
        className={'ai-chat-launcher' + (open ? ' is-open' : '')}
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? 'Close Ezytek AI Assistant' : 'Open Ezytek AI Assistant'}
        title="Ask Ezytek AI Assistant"
      >
        {open ? <X size={20} aria-hidden="true" /> : <Sparkles size={20} aria-hidden="true" />}
        {!open && <span>Ask AI</span>}
      </button>
    </div>
  )
}
