import { useState } from 'react'
import { Send, Loader } from 'lucide-react'

export default function ChatInterface({ mode = 'economy' }) {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleSend = async () => {
    if (!input.trim()) return
    
    const userMsg = { role: 'user', content: input }
    setMessages(prev => [...prev, userMsg])
    const currentInput = input
    setInput('')
    setIsLoading(true)

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: currentInput, mode })
      })
      const data = await response.json()
      const content = mode === 'economy' ? '✓ Done' : data.response
      setMessages(prev => [...prev, { role: 'assistant', content }])
    } catch (err) {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Error: ' + err.message }])
    }
    setIsLoading(false)
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200">
      <div className="p-4 border-b">
        <h3 className="font-semibold">💬 Chat with GOAX</h3>
      </div>
      <div className="p-4 h-80 overflow-y-auto space-y-4">
        {messages.map((msg, i) => (
          <div key={i} className={msg.role === 'user' ? 'text-right' : 'text-left'}>
            <div className={`inline-block rounded-lg p-3 max-w-md ${msg.role === 'user' ? 'bg-blue-600 text-white' : 'bg-gray-100'}`}>
              {msg.content}
            </div>
          </div>
        ))}
        {isLoading && <Loader className="animate-spin" />}
      </div>
      <div className="p-4 border-t">
        <div className="flex gap-2">
          <input
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyPress={e => e.key === 'Enter' && handleSend()}
            placeholder="Type message..."
            className="flex-1 px-4 py-2 border rounded-lg"
          />
          <button onClick={handleSend} className="px-4 py-2 bg-blue-600 text-white rounded-lg">
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  )
}
