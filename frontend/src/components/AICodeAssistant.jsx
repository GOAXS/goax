import { useState, useEffect, useRef } from 'react'
import { 
  Bot, Send, X, Loader2, FileCode, Search, Wand2,
  Code, Bug, Plus, Sparkles, Copy, Check
} from 'lucide-react'

export default function AICodeAssistant({ projectPath, projectName, onClose }) {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [context, setContext] = useState(null)
  const [quickAction, setQuickAction] = useState(null)
  const messagesEndRef = useRef(null)
  const [copied, setCopied] = useState(null)

  const getAuthHeaders = () => {
    const token = localStorage.getItem('goax_token')
    return token ? { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' } : {}
  }

  useEffect(() => {
    if (projectPath) {
      analyzeProject()
    }
    // Add welcome message
    setMessages([{
      role: 'assistant',
      content: `Hi! I'm your AI code assistant for **${projectName || 'this project'}**. I can:\n\n• Answer questions about your code\n• Generate new components, APIs, and tests\n• Suggest fixes for issues\n• Search through your codebase\n\nWhat would you like help with?`
    }])
  }, [projectPath])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const analyzeProject = async () => {
    try {
      const res = await fetch('http://35.212.62.247:8000/api/ai/analyze-project', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ project_path: projectPath })
      })
      const data = await res.json()
      setContext(data)
    } catch (err) {
      console.error('Failed to analyze project:', err)
    }
  }

  const handleSend = async () => {
    if (!input.trim() || loading) return
    
    const userMessage = input.trim()
    setInput('')
    setMessages(prev => [...prev, { role: 'user', content: userMessage }])
    setLoading(true)

    try {
      // Determine intent and call appropriate API
      let response
      
      if (userMessage.toLowerCase().includes('generate') || 
          userMessage.toLowerCase().includes('create') ||
          userMessage.toLowerCase().includes('add')) {
        // Generate code
        const res = await fetch('http://35.212.62.247:8000/api/ai/generate', {
          method: 'POST',
          headers: getAuthHeaders(),
          body: JSON.stringify({
            project_path: projectPath,
            request: userMessage
          })
        })
        const data = await res.json()
        response = `Here's the generated code for: **${data.request}**\n\nTarget file: \`${data.target_file}\`\n\n\`\`\`javascript\n${data.generated_code}\n\`\`\`\n\n${data.explanation || ''}`
      } else if (userMessage.toLowerCase().includes('search') || 
                 userMessage.toLowerCase().includes('find')) {
        // Search in project
        const query = userMessage.replace(/search|find|for/gi, '').trim()
        const res = await fetch('http://35.212.62.247:8000/api/ai/search', {
          method: 'POST',
          headers: getAuthHeaders(),
          body: JSON.stringify({
            project_path: projectPath,
            query: query
          })
        })
        const data = await res.json()
        if (data.results?.length > 0) {
          response = `Found ${data.results.length} matches for "${query}":\n\n` +
            data.results.slice(0, 5).map(r => 
              `**${r.file}:${r.line}**\n\`\`\`\n${r.content}\n\`\`\``
            ).join('\n\n')
        } else {
          response = `No matches found for "${query}"`
        }
      } else if (userMessage.toLowerCase().includes('fix') || 
                 userMessage.toLowerCase().includes('bug') ||
                 userMessage.toLowerCase().includes('error')) {
        // Suggest fix
        response = `I can help fix that! To provide the best solution, could you:\n\n1. Share the error message\n2. Tell me which file has the issue\n3. Describe what you expected to happen\n\nOr you can say "generate a fix for [description]" and I'll create the code.`
      } else {
        // General response based on context
        if (context) {
          response = `Based on your project analysis:\n\n` +
            `📁 **${context.files?.length || 0}** source files\n` +
            `🔧 **Tech Stack:** ${context.tech_stack?.join(', ') || 'Not detected'}\n` +
            `📍 **Entry Points:** ${context.entry_points?.join(', ') || 'Not detected'}\n\n` +
            `How can I help with your "${userMessage}" question?`
        } else {
          response = `I understand you're asking about: "${userMessage}"\n\nI can help you:\n• Generate code (say "create a component...")\n• Search the codebase (say "search for...")\n• Fix issues (say "fix the bug in...")`
        }
      }
      
      setMessages(prev => [...prev, { role: 'assistant', content: response }])
    } catch (err) {
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: `Sorry, I encountered an error: ${err.message}` 
      }])
    }
    
    setLoading(false)
  }

  const handleQuickAction = async (action) => {
    setQuickAction(action)
    
    let prompt = ''
    switch (action) {
      case 'component':
        prompt = 'Create a new React component'
        break
      case 'api':
        prompt = 'Create an API endpoint'
        break
      case 'hook':
        prompt = 'Create a custom React hook'
        break
      case 'test':
        prompt = 'Create tests for'
        break
    }
    
    setInput(prompt + ' ')
  }

  const copyCode = (code, index) => {
    navigator.clipboard.writeText(code)
    setCopied(index)
    setTimeout(() => setCopied(null), 2000)
  }

  const renderMessage = (msg, index) => {
    // Parse code blocks
    const parts = msg.content.split(/(```[\s\S]*?```)/g)
    
    return (
      <div key={index} className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : ''}`}>
        {msg.role === 'assistant' && (
          <div className="w-8 h-8 rounded-full bg-purple-600 flex items-center justify-center shrink-0">
            <Bot className="w-4 h-4" />
          </div>
        )}
        <div className={`max-w-[80%] rounded-xl p-4 ${
          msg.role === 'user' ? 'bg-purple-600' : 'bg-slate-800'
        }`}>
          {parts.map((part, i) => {
            if (part.startsWith('```')) {
              const codeMatch = part.match(/```(\w*)\n?([\s\S]*?)```/)
              const lang = codeMatch?.[1] || ''
              const code = codeMatch?.[2] || part.slice(3, -3)
              
              return (
                <div key={i} className="relative my-2">
                  <div className="flex items-center justify-between bg-slate-900 px-3 py-1 rounded-t-lg text-xs text-slate-400">
                    <span>{lang || 'code'}</span>
                    <button
                      onClick={() => copyCode(code, `${index}-${i}`)}
                      className="flex items-center gap-1 hover:text-white"
                    >
                      {copied === `${index}-${i}` ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      {copied === `${index}-${i}` ? 'Copied!' : 'Copy'}
                    </button>
                  </div>
                  <pre className="bg-slate-900 p-3 rounded-b-lg overflow-x-auto text-sm">
                    <code>{code}</code>
                  </pre>
                </div>
              )
            }
            
            // Parse markdown-style formatting
            return (
              <span key={i} dangerouslySetInnerHTML={{
                __html: part
                  .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                  .replace(/`([^`]+)`/g, '<code class="bg-slate-700 px-1 rounded">$1</code>')
                  .replace(/\n/g, '<br/>')
              }} />
            )
          })}
        </div>
        {msg.role === 'user' && (
          <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center shrink-0">
            <span className="text-sm font-medium">U</span>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="h-full overflow-y-auto bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-8">
      <div className="max-w-4xl mx-auto h-full flex flex-col">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-r from-purple-600 to-pink-600 flex items-center justify-center">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-semibold">AI Code Assistant</h1>
              <p className="text-xs text-slate-400">
                {context ? `${context.files?.length || 0} files • ${context.tech_stack?.join(', ') || 'Analyzing...'}` : 'Analyzing project...'}
              </p>
            </div>
          </div>

        </div>

        {/* Quick Actions */}
        <div className="p-3 border-b border-slate-700 flex gap-2 overflow-x-auto shrink-0">
          <button
            onClick={() => handleQuickAction('component')}
            className="flex items-center gap-2 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 rounded-lg text-sm whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            Component
          </button>
          <button
            onClick={() => handleQuickAction('api')}
            className="flex items-center gap-2 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 rounded-lg text-sm whitespace-nowrap"
          >
            <Code className="w-4 h-4" />
            API Endpoint
          </button>
          <button
            onClick={() => handleQuickAction('hook')}
            className="flex items-center gap-2 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 rounded-lg text-sm whitespace-nowrap"
          >
            <Wand2 className="w-4 h-4" />
            Hook
          </button>
          <button
            onClick={() => handleQuickAction('test')}
            className="flex items-center gap-2 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 rounded-lg text-sm whitespace-nowrap"
          >
            <Bug className="w-4 h-4" />
            Tests
          </button>
          <button
            onClick={() => setInput('Search for ')}
            className="flex items-center gap-2 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 rounded-lg text-sm whitespace-nowrap"
          >
            <Search className="w-4 h-4" />
            Search
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((msg, i) => renderMessage(msg, i))}
          {loading && (
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-purple-600 flex items-center justify-center">
                <Bot className="w-4 h-4" />
              </div>
              <div className="bg-slate-800 rounded-xl p-4">
                <Loader2 className="w-5 h-5 animate-spin" />
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="p-4 border-t border-slate-700 shrink-0">
          <div className="flex gap-3">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Ask about your code, generate components, search files..."
              className="flex-1 px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl focus:border-purple-500 focus:outline-none"
            />
            <button
              onClick={handleSend}
              disabled={!input.trim() || loading}
              className="px-4 py-3 bg-purple-600 hover:bg-purple-500 rounded-xl disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
