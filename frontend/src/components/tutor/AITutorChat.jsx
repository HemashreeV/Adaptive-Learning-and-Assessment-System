import { useState, useRef, useEffect } from 'react'
import { Send, Bot, User, Trash2, AlertCircle } from 'lucide-react'
import LoadingSpinner from '../common/LoadingSpinner'
import { tutorApi } from '../../api/tutor'
import { getInitials } from '../../utils/helpers'
import { useAuth } from '../../context/AuthContext'

const WELCOME_MSG = {
  id:        'welcome',
  role:      'bot',
  content:   "👋 Hi! I'm your AI Tutor. Ask me anything about your subjects — explanations, examples, or practice questions.\n\n⚠️ **Backend not connected yet.** Once your teammate connects the Flask `/api/tutor/chat` endpoint, real AI responses will appear here.",
  createdAt: new Date().toISOString(),
}

export default function AITutorChat() {
  const { user } = useAuth()
  const [messages, setMessages]     = useState([WELCOME_MSG])
  const [input, setInput]           = useState('')
  const [isSending, setIsSending]   = useState(false)
  const [backendDown, setBackendDown] = useState(false)
  const bottomRef = useRef(null)
  const textareaRef = useRef(null)

  /* Auto-scroll to bottom on new messages */
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  /* Auto-resize textarea */
  useEffect(() => {
    const ta = textareaRef.current
    if (!ta) return
    ta.style.height = 'auto'
    ta.style.height = `${ta.scrollHeight}px`
  }, [input])

  async function handleSend() {
    const text = input.trim()
    if (!text || isSending) return

    const userMsg = {
      id:        Date.now(),
      role:      'user',
      content:   text,
      createdAt: new Date().toISOString(),
    }
    setMessages((prev) => [...prev, userMsg])
    setInput('')
    setIsSending(true)

    try {
      const res = await tutorApi.sendMessage(text)
      const botMsg = {
        id:        Date.now() + 1,
        role:      'bot',
        content:   res.data?.reply || 'I received your message.',
        createdAt: new Date().toISOString(),
      }
      setMessages((prev) => [...prev, botMsg])
      setBackendDown(false)
    } catch {
      setBackendDown(true)
      setMessages((prev) => [
        ...prev,
        {
          id:        Date.now() + 2,
          role:      'bot',
          content:   '⚠️ The AI backend is not connected yet. Your teammate needs to implement `POST /api/tutor/chat` in Flask.',
          createdAt: new Date().toISOString(),
          isError:   true,
        },
      ])
    } finally {
      setIsSending(false)
    }
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  function clearChat() {
    setMessages([WELCOME_MSG])
    setBackendDown(false)
  }

  return (
    <div className="chat-layout">
      {/* Top bar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: 16, borderBottom: '1px solid var(--border)', marginBottom: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div className="avatar avatar-md" style={{ background: 'var(--clr-primary-100)' }}>
            <Bot size={20} color="var(--clr-primary)" />
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--text-primary)' }}>AI Tutor</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              {backendDown ? '🔴 Backend not connected' : '🟢 Ready'}
            </div>
          </div>
        </div>
        <button className="btn btn-ghost btn-sm" onClick={clearChat}>
          <Trash2 size={14} /> Clear chat
        </button>
      </div>

      {/* Messages */}
      <div className="chat-messages">
        {messages.map((msg) => (
          <div key={msg.id} className={`chat-msg ${msg.role}`}>
            <div
              className="avatar avatar-sm"
              style={
                msg.role === 'bot'
                  ? { background: 'var(--clr-primary-100)', color: 'var(--clr-primary)' }
                  : { background: 'var(--clr-primary)', color: 'white' }
              }
            >
              {msg.role === 'bot'
                ? <Bot size={14} />
                : getInitials(user?.name || 'U')}
            </div>
            <div
              className="chat-bubble"
              style={msg.isError ? { borderColor: 'var(--clr-warning)' } : {}}
            >
              {msg.content.split('\n').map((line, i) => (
                <span key={i}>{line}{i < msg.content.split('\n').length - 1 && <br />}</span>
              ))}
            </div>
          </div>
        ))}

        {isSending && (
          <div className="chat-msg bot">
            <div className="avatar avatar-sm" style={{ background: 'var(--clr-primary-100)', color: 'var(--clr-primary)' }}>
              <Bot size={14} />
            </div>
            <div className="chat-bubble" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <LoadingSpinner size="sm" /> Thinking…
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input area */}
      <div className="chat-input-area">
        <textarea
          ref={textareaRef}
          rows={1}
          placeholder="Ask a question… (Shift+Enter for new line)"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={isSending}
        />
        <button
          className="btn btn-primary btn-icon"
          onClick={handleSend}
          disabled={!input.trim() || isSending}
          aria-label="Send message"
        >
          <Send size={16} />
        </button>
      </div>

      <div style={{ fontSize: 12, color: 'var(--text-muted)', textAlign: 'center', marginTop: 8 }}>
        Press <kbd style={{ background: 'var(--clr-gray-100)', padding: '1px 5px', borderRadius: 4, fontSize: 11 }}>Enter</kbd> to send,{' '}
        <kbd style={{ background: 'var(--clr-gray-100)', padding: '1px 5px', borderRadius: 4, fontSize: 11 }}>Shift+Enter</kbd> for new line
      </div>
    </div>
  )
}
