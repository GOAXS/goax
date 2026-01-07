import { useState, useEffect } from 'react'
import { Plus, X, MessageSquare } from 'lucide-react'

// Format timestamp in user's local time
const formatTime = (timestamp) => {
  const date = new Date(timestamp)
  const now = new Date()
  const diff = now - date
  const seconds = Math.floor(diff / 1000)
  const minutes = Math.floor(seconds / 60)
  const hours = Math.floor(minutes / 60)
  const days = Math.floor(hours / 24)
  
  // Relative time for recent
  if (seconds < 60) return 'just now'
  if (minutes < 60) return `${minutes}m ago`
  if (hours < 24) return `${hours}h ago`
  if (days < 7) return `${days}d ago`
  
  // Absolute time for older
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  })
}


export default function PlanningBoardNew() {
  const getAuthHeaders = () => ({ "Authorization": `Bearer ${localStorage.getItem("goax_token")}` })

  const [cards, setCards] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedCard, setSelectedCard] = useState(null)
  const [showNewCard, setShowNewCard] = useState(false)
  const [draggedCard, setDraggedCard] = useState(null)
  const [relationships, setRelationships] = useState([])
  const [cardPositions, setCardPositions] = useState({})

  useEffect(() => {
    loadCards()
  }, [])
  
  useEffect(() => {
    // Calculate card positions after cards are loaded
    const calculatePositions = () => {
      if (cards.length > 0) {
        const positions = {}
        cards.forEach(card => {
          const el = document.querySelector(`[data-card-id="${card.id}"]`)
          if (el) {
            const rect = el.getBoundingClientRect()
            const parent = el.closest('.grid')
            const parentRect = parent ? parent.getBoundingClientRect() : { left: 0, top: 0 }
            positions[card.id] = {
              x: rect.left - parentRect.left + rect.width / 2,
              y: rect.top - parentRect.top + rect.height / 2
            }
          }
        })
        setCardPositions(positions)
      }
    }
    
    // Delay to ensure DOM is ready
    const timer = setTimeout(calculatePositions, 100)
    
    // Recalculate on window resize
    window.addEventListener('resize', calculatePositions)
    
    return () => {
      clearTimeout(timer)
      window.removeEventListener('resize', calculatePositions)
    }
  }, [cards, draggedCard])

  const loadCards = async () => {
    try {
      const res = await fetch('http://35.212.62.247:8000/api/planning/cards', { headers: { 'Authorization': `Bearer ${localStorage.getItem('goax_token')}` } })
      const data = await res.json()
      if (data.status === 'success') {
        setCards(data.cards)
      }
      
      // Load relationships
      const relRes = await fetch('http://35.212.62.247:8000/api/planning/relationships')
      const relData = await relRes.json()
      if (relData.status === 'success') {
        setRelationships(relData.relationships)
      }
    } catch (err) {
      console.error('Failed to load cards:', err)
    } finally {
      setLoading(false)
    }
  }

  const columns = [
    { id: 'todo', title: 'To Do', color: 'slate' },
    { id: 'in_progress', title: 'In Progress', color: 'blue' },
    { id: 'done', title: 'Done', color: 'green' }
  ]

  const getCardsByStatus = (status) => {
    return cards.filter(card => card.status === status)
  }

  const handleDragStart = (e, card) => {
    setDraggedCard(card)
    e.dataTransfer.effectAllowed = 'move'
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
  }

  const handleDrop = async (e, newStatus, targetCard = null) => {
    e.preventDefault()
    e.stopPropagation()
    if (!draggedCard) return

    try {
      // Moving to different column
      if (draggedCard.status !== newStatus) {
        await fetch(`http://35.212.62.247:8000/api/planning/cards/${draggedCard.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: newStatus })
        })
        
        setCards(cards.map(c => 
          c.id === draggedCard.id ? { ...c, status: newStatus } : c
        ))
        
        console.log(`✓ Moved "${draggedCard.title}" to ${newStatus}`)
      }
      // Reordering within same column
      else if (targetCard && targetCard.id !== draggedCard.id) {
        const columnCards = getCardsByStatus(newStatus)
        const draggedIndex = columnCards.findIndex(c => c.id === draggedCard.id)
        const targetIndex = columnCards.findIndex(c => c.id === targetCard.id)
        
        // Reorder locally
        const newOrder = [...columnCards]
        newOrder.splice(draggedIndex, 1)
        newOrder.splice(targetIndex, 0, draggedCard)
        
        // Update column_order for all cards in this column
        for (let i = 0; i < newOrder.length; i++) {
          await fetch(`http://35.212.62.247:8000/api/planning/cards/${newOrder[i].id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ column_order: i })
          })
        }
        
        // Refresh to get new order
        await loadCards()
        console.log(`✓ Reordered "${draggedCard.title}"`)
      }
    } catch (err) {
      console.error('Failed to update card:', err)
    }
    
    setDraggedCard(null)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-400">Loading your board...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="h-screen bg-slate-950 flex flex-col">
      <div className="border-b border-slate-800 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white mb-1">Planning Board</h1>
            <p className="text-slate-400">Auto-organized by GOAX • Drag to rearrange</p>
          </div>
          <button
            onClick={() => setShowNewCard(true)}
            className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            New Card
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-hidden p-6 relative">
        {/* Connection lines */}
        <svg className="absolute inset-0 pointer-events-none z-0" style={{ width: '100%', height: '100%' }}>
          {relationships.map(rel => {
            const fromPos = cardPositions[rel.from_card_id]
            const toPos = cardPositions[rel.to_card_id]
            
            if (!fromPos || !toPos) return null
            
            return (
              <line
                key={rel.id}
                x1={fromPos.x}
                y1={fromPos.y}
                x2={toPos.x}
                y2={toPos.y}
                stroke="#8b5cf6"
                strokeWidth="2"
                strokeDasharray="5,5"
                opacity="0.5"
              />
            )
          })}
        </svg>
        
        <div className="grid grid-cols-3 gap-6 h-full relative z-10">
          {columns.map(column => (
            <div 
              key={column.id} 
              className={`border-2 ${
                draggedCard && draggedCard.status !== column.id
                  ? 'border-purple-500 bg-purple-900/10'
                  : 'border-slate-700 bg-slate-900/50'
              } rounded-lg p-4 flex flex-col transition-all`}
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, column.id)}
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-white">{column.title}</h2>
                <span className="text-sm text-slate-400">{getCardsByStatus(column.id).length}</span>
              </div>
              <div className="flex-1 overflow-y-auto space-y-3">
                {getCardsByStatus(column.id).map(card => (
                  <div
                    key={card.id}
                    data-card-id={card.id}
                    draggable
                    onDragStart={(e) => handleDragStart(e, card)}
                    onDragOver={handleDragOver}
                    onDrop={(e) => handleDrop(e, column.id, card)}
                    onClick={(e) => {
                      if (!draggedCard) setSelectedCard(card)
                    }}
                    className={`bg-slate-800 border border-slate-700 rounded-lg p-3 cursor-move hover:bg-slate-700 transition-all ${
                      draggedCard?.id === card.id ? 'opacity-50' : ''
                    }`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="font-semibold text-white text-sm">{card.title}</h3>
                      <span className="text-xs text-slate-500">🖐️</span>
                    </div>
                    {card.description && (
                      <p className="text-xs text-slate-400 mb-2 line-clamp-2">{card.description}</p>
                    )}
                    <div className="flex items-center justify-between">
                      <span className="text-xs px-2 py-1 rounded bg-purple-900/30 text-purple-400">{card.type}</span>
                      {card.progress > 0 && (
                        <span className="text-xs text-slate-400">{card.progress}%</span>
                      )}
                    </div>
                    {card.assignees && (
                      <div className="mt-2 flex items-center gap-1 text-xs">
                        {card.assignees.split('+').map((assignee, i) => (
                          <span 
                            key={i}
                            className={`px-2 py-0.5 rounded ${
                              assignee.trim().toLowerCase() === 'goax' 
                                ? 'bg-purple-900/30 text-purple-400' 
                                : 'bg-blue-900/30 text-blue-400'
                            }`}
                          >
                            {assignee.trim() === 'GOAX' ? '🤖' : '👤'} {assignee.trim()}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {selectedCard && <CardModal card={selectedCard} onClose={() => setSelectedCard(null)} onRefresh={loadCards} />}
      {showNewCard && <NewCardModal onClose={() => setShowNewCard(false)} onRefresh={loadCards} />}
    </div>
  )
}

function CardModal({ card, onClose, onRefresh }) {
  const [details, setDetails] = useState(null)
  const [loading, setLoading] = useState(true)
  const [newComment, setNewComment] = useState('')

  useEffect(() => {
    loadCardDetails()
  }, [card.id])

  const loadCardDetails = async () => {
    try {
      const res = await fetch(`http://35.212.62.247:8000/api/planning/cards/${card.id}`)
      const data = await res.json()
      if (data.status === 'success') {
        setDetails(data.card)
      }
    } catch (err) {
      console.error('Failed to load card details:', err)
    } finally {
      setLoading(false)
    }
  }

  const addComment = async () => {
    if (!newComment.trim()) return
    try {
      await fetch(`http://35.212.62.247:8000/api/planning/cards/${card.id}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ comment: newComment })
      })
      setNewComment('')
      loadCardDetails()
    } catch (err) {
      console.error('Failed to add comment:', err)
    }
  }

  const updateProgress = async (progress) => {
    try {
      // Auto-update status based on progress
      let status = details.status
      if (progress === 100) status = 'done'
      else if (progress > 0 && status === 'todo') status = 'in_progress'
      
      await fetch(`http://35.212.62.247:8000/api/planning/cards/${card.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ progress, status })
      })
      loadCardDetails()
      onRefresh()
    } catch (err) {
      console.error('Failed to update progress:', err)
    }
  }

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
        <div className="w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-slate-900 rounded-lg max-w-3xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-slate-900 border-b border-slate-800 p-6 flex items-start justify-between">
          <div className="flex-1">
            <h2 className="text-2xl font-bold text-white mb-2">{details.title}</h2>
            <p className="text-slate-400 mb-2">{details.description}</p>
            {details.assignees && (
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-500">Assigned to:</span>
                {details.assignees.split('+').map((assignee, i) => (
                  <span 
                    key={i}
                    className={`text-xs px-2 py-1 rounded ${
                      assignee.trim().toLowerCase() === 'goax' 
                        ? 'bg-purple-900/30 text-purple-400' 
                        : 'bg-blue-900/30 text-blue-400'
                    }`}
                  >
                    {assignee.trim() === 'GOAX' ? '🤖' : '👤'} {assignee.trim()}
                  </span>
                ))}
              </div>
            )}
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-slate-400">Progress</span>
              <span className="text-lg font-bold text-white">{details.progress}%</span>
            </div>
            <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden">
              <div className="h-full bg-purple-500 rounded-full" style={{ width: `${details.progress}%` }} />
            </div>
            <div className="flex gap-2 mt-2">
              <button onClick={() => updateProgress(0)} className="text-xs px-2 py-1 bg-slate-800 hover:bg-slate-700 text-white rounded">0%</button>
              <button onClick={() => updateProgress(25)} className="text-xs px-2 py-1 bg-slate-800 hover:bg-slate-700 text-white rounded">25%</button>
              <button onClick={() => updateProgress(50)} className="text-xs px-2 py-1 bg-slate-800 hover:bg-slate-700 text-white rounded">50%</button>
              <button onClick={() => updateProgress(75)} className="text-xs px-2 py-1 bg-slate-800 hover:bg-slate-700 text-white rounded">75%</button>
              <button onClick={() => updateProgress(100)} className="text-xs px-2 py-1 bg-green-800 hover:bg-green-700 text-white rounded">100%</button>
            </div>
          </div>

          {details.decisions && details.decisions.length > 0 && (
            <div className="bg-green-900/20 border border-green-500/30 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-green-400 mb-3">✓ Finalized Decisions</h3>
              <div className="space-y-2">
                {details.decisions.map((decision, i) => (
                  <div key={i} className="bg-black/20 rounded p-3">
                    {decision.question && <div className="text-sm text-slate-400 mb-1">Q: {decision.question}</div>}
                    <div className="text-white font-semibold">→ {decision.decision}</div>
                    <div className="text-xs text-green-500/70 mt-1">
                      ✓ {formatTime(decision.timestamp)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {details.messages && details.messages.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
                <MessageSquare className="w-5 h-5" />
                Conversation History ({details.messages.length})
              </h3>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {details.messages.map((msg, i) => (
                  <div key={i} className="bg-slate-800 rounded p-3">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-semibold text-blue-400">{msg.role.toUpperCase()}</span>
                      <span className="text-xs text-slate-500">{formatTime(msg.timestamp)}</span>
                    </div>
                    <p className="text-sm text-slate-300">{msg.content}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div>
            <h3 className="text-lg font-semibold text-white mb-3">💬 Comments</h3>
            <div className="flex gap-2 mb-4">
              <input
                type="text"
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && addComment()}
                placeholder="Add a comment..."
                className="flex-1 px-4 py-2 bg-slate-800 border border-slate-700 rounded text-white"
              />
              <button onClick={addComment} className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded">
                Add
              </button>
            </div>
            <div className="space-y-2">
              {details.comments && details.comments.map((comment, i) => (
                <div key={i} className="bg-slate-800 rounded p-3">
                  <p className="text-sm text-slate-300">{comment.comment}</p>
                  <div className="text-xs text-slate-500 mt-1">{formatTime(comment.timestamp)}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function NewCardModal({ onClose, onRefresh }) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')

  const createCard = async () => {
    if (!title.trim()) return
    try {
      await fetch('http://35.212.62.247:8000/api/planning/cards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, description, type: 'feature', assignees: 'User' })
      })
      onClose()
      onRefresh()
    } catch (err) {
      console.error('Failed to create card:', err)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-slate-900 rounded-lg max-w-md w-full p-6" onClick={(e) => e.stopPropagation()}>
        <h2 className="text-xl font-bold text-white mb-4">New Card</h2>
        <div className="space-y-4">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Card title..."
            className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded text-white"
          />
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Description..."
            rows={3}
            className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded text-white"
          />
          <div className="flex gap-2">
            <button onClick={onClose} className="flex-1 px-4 py-2 bg-slate-800 text-white rounded">
              Cancel
            </button>
            <button onClick={createCard} className="flex-1 px-4 py-2 bg-purple-600 text-white rounded">
              Create
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
