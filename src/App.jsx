import { useEffect, useRef, useState } from 'react'
import axios from 'axios'
import './App.css'

function App() {
  const [sessionId] = useState(() => crypto.randomUUID())
  const [messages, setMessages] = useState([
    { role: 'bot', text: 'Hello! Ask me anything.' },
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const messagesEndRef = useRef(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  async function handleSend(e) {
    e.preventDefault()
    const text = input.trim()
    if (!text || loading) return

    setInput('')
    setMessages((prev) => [...prev, { role: 'user', text }])
    setLoading(true)

    try {
      const { data } = await axios.post('/api/chat', {
        message: text,
        session_id: sessionId,
      })
      setMessages((prev) => [...prev, { role: 'bot', text: data.response }])
    } catch (err) {
      const errorText =
        err.response?.data?.detail ||
        'Error: Could not connect to server.'
      setMessages((prev) => [...prev, { role: 'bot', text: errorText }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="app">
      <h1>Chat Bot</h1>

      <div className="chat-box">
        {messages.map((msg, index) => (
          <div key={index} className="message">
            <strong>{msg.role === 'user' ? 'You' : 'Bot'}:</strong>
            <p>{msg.text}</p>
          </div>
        ))}

        {loading && (
          <div className="message">
            <strong>Bot:</strong>
            <p className="loading-text">Please wait, thinking...</p>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <form className="input-area" onSubmit={handleSend}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type your message here"
          disabled={loading}
        />
        <button type="submit" disabled={loading || !input.trim()}>
          Send
        </button>
      </form>
    </div>
  )
}

export default App
