import { useState, useEffect } from 'react'

const getAuthHeaders = () => {
  const token = localStorage.getItem('goax_token')
  return token ? { 'Authorization': 'Bearer ' + token } : {}
}
import { X, Search, Calendar, MessageSquare, ExternalLink } from 'lucide-react'

export default function ChatHistoryPanel({ isOpen, onClose }) {
  const [messages, setMessages] = useState([])
  const [stats, setStats] = useState(null)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(false)
  const [page, setPage] = useState(0)
  const [total, setTotal] = useState(0)

  const LIMIT = 50

  useEffect(() => {
    if (isOpen) {
      loadStats()
      loadMessages()
    }
  }, [isOpen, page, search])

  const loadStats = async () => {
    try {
      const res = await fetch('http://35.212.62.247:8000/api/chat-history/stats', { headers: getAuthHeaders() })
      const data = await res.json()
      setStats(data)
    } catch (err) {
      console.error('Failed to load stats:', err)
    }
  }

  const loadMessages = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({
        limit: LIMIT,
        offset: page * LIMIT
      })
      
      if (search) params.append('search', search)

      const res = await fetch('http://35.212.62.247:8000/api/chat-history/messages?' + params, { headers: getAuthHeaders() })
      const data = await res.json()
      
      setMessages(data.messages)
      setTotal(data.total)
    } catch (err) {
      console.error('Failed to load messages:', err)
    }
    setLoading(false)
  }

  const formatDate = (timestamp) => {
    const date = new Date(timestamp)
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    })
  }

  const groupByDate = (messages) => {
    const groups = {}
    messages.forEach(msg => {
      const date = new Date(msg.timestamp).toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric'
      })
      if (!groups[date]) groups[date] = []
      groups[date].push(msg)
    })
    return groups
  }

  if (!isOpen) return null

  const groupedMessages = groupByDate(messages)

  return (
    <div className="fixed inset-0 z-50 flex">
      <div className="absolute inset-0 bg-black/30" onClick={onClose} />
      
      <div className="relative ml-auto w-full max-w-2xl bg-white shadow-2xl flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b bg-gradient-to-r from-blue-600 to-blue-700 text-white">
          <div>
            <h2 className="text-2xl font-bold flex items-center gap-2">
              <MessageSquare className="w-6 h-6" />
              Chat History
            </h2>
            {stats && (
              <p className="text-blue-100 text-sm mt-1">
                {stats.total_messages} total • {stats.live} live • {stats.archived} archived
              </p>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/20 rounded-lg transition"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Search */}
        <div className="p-4 border-b bg-gray-50">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search all conversations..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6">
          {loading ? (
            <div className="flex items-center justify-center h-32">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
            </div>
          ) : (
            <div className="space-y-6">
              {Object.entries(groupedMessages).map(([date, msgs]) => (
                <div key={date}>
                  <div className="sticky top-0 bg-white/95 backdrop-blur py-2 mb-3">
                    <h3 className="text-sm font-semibold text-gray-600 flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      {date}
                    </h3>
                  </div>
                  
                  <div className="space-y-3">
                    {msgs.map((msg) => (
                      <div
                        key={msg.id}
                        className={msg.role === 'user' ? 'bg-blue-50 border-l-4 border-blue-600 p-4 rounded-lg' : 'bg-gray-50 border-l-4 border-gray-300 p-4 rounded-lg'}
                      >
                        <div className="flex items-start justify-between mb-2">
                          <span className={msg.role === 'user' ? 'text-xs font-semibold text-blue-700' : 'text-xs font-semibold text-gray-600'}>
                            {msg.role === 'user' ? '👤 You' : '🤖 GOAX'}
                          </span>
                          <span className="text-xs text-gray-500">
                            {formatDate(msg.timestamp)}
                          </span>
                        </div>
                        <p className="text-sm text-gray-800 whitespace-pre-wrap">
                          {msg.content}
                        </p>
                        {msg.planning_card_id && (
                          <div className="mt-2 pt-2 border-t border-gray-200">
                            <span className="text-xs text-blue-600 flex items-center gap-1">
                              <ExternalLink className="w-3 h-3" />
                              Linked to Planning Card #{msg.planning_card_id}
                            </span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Pagination */}
        {total > LIMIT && (
          <div className="p-4 border-t bg-gray-50">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">
                Showing {page * LIMIT + 1}-{Math.min((page + 1) * LIMIT, total)} of {total}
              </span>
              <div className="flex gap-2">
                <button
                  onClick={() => setPage(p => Math.max(0, p - 1))}
                  disabled={page === 0}
                  className="px-4 py-2 text-sm border rounded-lg hover:bg-gray-100 disabled:opacity-50"
                >
                  Previous
                </button>
                <button
                  onClick={() => setPage(p => p + 1)}
                  disabled={(page + 1) * LIMIT >= total}
                  className="px-4 py-2 text-sm border rounded-lg hover:bg-gray-100 disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
