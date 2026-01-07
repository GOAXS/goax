import { useState, useEffect, useRef } from 'react'
import { Send, Loader, History, Edit3 } from 'lucide-react'
import ChatHistoryPanel from './ChatHistoryPanel'
import VisualEditorSlideout from './VisualEditorSlideout'

export default function ChatInterface({ mode = 'economy' }) {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [planningContext, setPlanningContext] = useState('')
  const [showHistory, setShowHistory] = useState(false)
  const [showVisualEditor, setShowVisualEditor] = useState(false)
  const messagesEndRef = useRef(null)
  const messagesContainerRef = useRef(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    // Load chat history on mount
    fetch('http://35.212.62.247:8000/api/chat-history/messages?limit=50')
      .then(res => res.json())
      .then(data => {
        if (data.messages && data.messages.length > 0) {
          setMessages(data.messages.reverse().map(m => ({role: m.role, content: m.content})))
          // Scroll to bottom after messages load (instant, not smooth)
          setTimeout(() => {
            messagesEndRef.current?.scrollIntoView({ behavior: 'instant' })
          }, 100)
        }
      })
      .catch(err => console.error('Failed to load history:', err))
    
    fetch('http://35.212.62.247:8000/api/planning/cards', { headers: { 'Authorization': `Bearer ${localStorage.getItem('goax_token')}` } })
      .then(res => res.json())
      .then(data => {
        if (data.cards && data.cards.length > 0) {
          const context = formatPlanningContext(data.cards)
          setPlanningContext(context)
        }
      })
      .catch(err => console.error('Failed to load planning context:', err))
  }, [])

  const formatPlanningContext = (cards) => {
    const features = cards.filter(c => c.type === 'feature')
    const infrastructure = cards.filter(c => c.type === 'infrastructure')
    let context = '\n\n--- CURRENT PROJECT STATE ---\n'
    if (features.length > 0) {
      context += '\nFEATURES:\n'
      features.forEach(f => {
        context += `• ${f.title} (${f.status}, ${f.progress}% complete)\n`
        if (f.description && f.description !== 'Click to edit description') {
          context += `  Description: ${f.description}\n`
        }
      })
    }
    if (infrastructure.length > 0) {
      context += '\nINFRASTRUCTURE:\n'
      infrastructure.forEach(i => {
        context += `• ${i.title} - $${i.cost}/mo (${i.provider})\n`
      })
    }
    context += '\n--- END PROJECT STATE ---\n\n'
    return context
  }

  const handleSend = async () => {
    if (!input.trim() || isLoading) return
    const userMessage = input.trim()
    setInput('')
    setMessages(prev => [...prev, { role: 'user', content: userMessage }])
    setTimeout(() => scrollToBottom(), 50)
    setIsLoading(true)
    try {
      const messageWithContext = planningContext ? userMessage + planningContext : userMessage
      const res = await fetch('http://35.212.62.247:8000/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem('goax_token')}` },
        body: JSON.stringify({ message: messageWithContext, mode })
      })
      const data = await res.json()
      setMessages(prev => [...prev, { role: 'assistant', content: data.response || data.message || 'No response' }])
    } catch (err) {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Error: Failed to send message' }])
    }
    setIsLoading(false)
    // Auto-scroll to show new message
    setTimeout(() => scrollToBottom(), 100)
  }

  const handleVisualFeedback = (feedback) => {
    setInput(feedback)
  }

  return (
    <div className="flex flex-col h-full relative">
      {/* History Button */}
      <button
        onClick={() => setShowHistory(true)}
        className="absolute top-4 right-4 z-10 p-2 bg-white hover:bg-gray-50 rounded-lg shadow-lg border border-gray-200 flex items-center gap-2 text-sm text-gray-700 hover:text-blue-600 transition"
        title="View Chat History"
      >
        <History className="w-5 h-5" />
        <span>History</span>
      </button>

      {/* Messages */}
      <div ref={messagesContainerRef} className="flex-1 overflow-y-auto px-6 py-8">
        {messages.length === 0 ? (
          <div className="h-full flex items-center justify-center">
            <div className="text-center text-slate-400">
              <p className="text-lg">Start building something amazing</p>
              <p className="text-sm mt-2">Type a message below to begin</p>
              {planningContext && (
                <p className="text-xs mt-4 text-green-400">✓ Project context loaded</p>
              )}
            </div>
          </div>
        ) : (
          <div className="max-w-3xl mx-auto space-y-6">
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-2xl rounded-2xl px-5 py-3 ${
                  msg.role === 'user'
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-800/50 text-slate-100 border border-slate-700/50'
                }`}>
                  <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-slate-800/50 border border-slate-700/50 rounded-2xl px-5 py-3">
                  <Loader className="w-5 h-5 animate-spin text-blue-400" />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className="border-t border-slate-700/50 bg-slate-900/30 backdrop-blur">
        <div className="max-w-3xl mx-auto px-6 py-4">
          <div className="flex items-end gap-3">
            {/* Visual Editor Button */}
            <button
              onClick={() => {
              fetch('http://35.212.62.247:8000/api/user-activity/tab', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ user_id: 1, tab: 'visual_editor' })
              }).catch(() => {})
              setShowVisualEditor(true)
            }}
              className="p-3 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 rounded-xl transition-all group relative"
              title="Visual Editor - Edit by clicking and dragging"
            >
              <Edit3 className="w-5 h-5 text-white" />
              <span className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 px-2 py-1 bg-slate-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 whitespace-nowrap pointer-events-none">
                Visual Editor
              </span>
            </button>

            <div className="flex-1 relative">
              <textarea
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyPress={e => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), handleSend())}
                placeholder="Message GOAX... or use Visual Editor →"
                rows={1}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                style={{ minHeight: '48px', maxHeight: '200px' }}
              />
            </div>
            <button
              onClick={handleSend}
              disabled={isLoading || !input.trim()}
              className="p-3 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-700 disabled:cursor-not-allowed rounded-xl transition-colors"
            >
              <Send className="w-5 h-5 text-white" />
            </button>
          </div>
          <div className="mt-2 text-xs text-slate-500 text-center">
            {mode === 'economy' ? '💰 Economy mode' : '👁️ Verbose mode'} • Click ✏️ to edit visually
          </div>
        </div>
      </div>

      {/* Panels */}
      <ChatHistoryPanel isOpen={showHistory} onClose={() => setShowHistory(false)} />
      <VisualEditorSlideout 
        isOpen={showVisualEditor} 
        onClose={() => setShowVisualEditor(false)} 
        onSendFeedback={handleVisualFeedback}
      />
    </div>
  )
}
