import { useState, useEffect, useRef } from 'react'
import { Plus, Link2, Trash2, DollarSign, Zap, CheckCircle, Clock, AlertCircle, Cloud, Database, Code, GitBranch, X, MessageSquare } from 'lucide-react'

// Cloud Service Library
const cloudServices = {
  AWS: {
    Fargate: { icon: '☁️', description: 'Serverless container hosting - auto-scales, pay per use', cost: 45 },
    EC2: { icon: '🖥️', description: 'Virtual servers - full control, manual scaling', cost: 35 },
    Lambda: { icon: '⚡', description: 'Serverless functions - event-driven, pay per execution', cost: 5 },
    RDS: { icon: '🗄️', description: 'Managed PostgreSQL/MySQL database', cost: 28 },
    DynamoDB: { icon: '📊', description: 'NoSQL database - fast, scalable', cost: 15 },
    S3: { icon: '📦', description: 'Object storage for files, images, backups', cost: 12 },
    CloudFront: { icon: '🌐', description: 'CDN - fast content delivery worldwide', cost: 8 }
  },
  GCP: {
    'Cloud Run': { icon: '☁️', description: 'Serverless containers - cheaper than AWS Fargate', cost: 38 },
    'Compute Engine': { icon: '🖥️', description: 'Virtual machines - similar to EC2', cost: 32 },
    'Cloud Functions': { icon: '⚡', description: 'Serverless functions - like AWS Lambda', cost: 4 },
    'Cloud SQL': { icon: '🗄️', description: 'Managed database - cheaper than RDS', cost: 25 },
    Firestore: { icon: '📊', description: 'NoSQL database - real-time sync', cost: 12 },
    'Cloud Storage': { icon: '📦', description: 'Object storage - like S3', cost: 10 }
  },
  Azure: {
    'Container Apps': { icon: '☁️', description: 'Serverless containers', cost: 42 },
    'Virtual Machines': { icon: '🖥️', description: 'VMs - like EC2', cost: 38 },
    Functions: { icon: '⚡', description: 'Serverless functions', cost: 6 },
    'SQL Database': { icon: '🗄️', description: 'Managed SQL database', cost: 30 },
    'Cosmos DB': { icon: '📊', description: 'Multi-model NoSQL database', cost: 18 },
    'Blob Storage': { icon: '📦', description: 'Object storage', cost: 11 }
  }
}

export default function VisualPlanningBoard() {
  const [cards, setCards] = useState([])
  const [connections, setConnections] = useState([])
  const [hoveredCard, setHoveredCard] = useState(null)
  const [selectedCard, setSelectedCard] = useState(null)
  const [draggedCard, setDraggedCard] = useState(null)
  const [connectMode, setConnectMode] = useState(false)
  const [connectStart, setConnectStart] = useState(null)
  const [viewMode, setViewMode] = useState('all')
  const [showAddCard, setShowAddCard] = useState(false)
  const [showCloudPicker, setShowCloudPicker] = useState(null)
  const svgRef = useRef(null)

  // Load from backend
  useEffect(() => {
    fetch('http://35.212.62.247:8000/api/planning/cards', { headers: { 'Authorization': `Bearer ${localStorage.getItem('goax_token')}` } })
      .then(res => res.json())
      .then(data => {
        if (data.cards && data.cards.length > 0) {
          setCards(data.cards)
        } else {
          // Demo data
          const demoCards = [
            { id: 1, title: 'File Editor', icon: '📝', type: 'feature', status: 'done', progress: 100, x: 100, y: 100, description: 'Monaco editor with syntax highlighting', cost: 0, conversations: [] },
            { id: 2, title: 'AI Agents', icon: '🤖', type: 'feature', status: 'in-progress', progress: 40, x: 400, y: 100, description: 'Multi-agent AI system', cost: 0, conversations: [] },
            { id: 3, title: 'Cloud Deploy', icon: '🚀', type: 'feature', status: 'planned', progress: 0, x: 700, y: 100, description: 'One-click deployment', cost: 0, conversations: [] }
          ]
          setCards(demoCards)
        }
      })
      .catch(err => console.error('Failed to load planning cards:', err))
  }, [])

  // Save to backend (debounced)
  useEffect(() => {
    if (cards.length === 0) return
    
    const timer = setTimeout(() => {
      // Save all cards at once
        fetch('http://35.212.62.247:8000/api/planning/save-cards', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ cards })
        }).catch(err => console.error('Save failed:', err))
    }, 2000) // 2 second debounce
    
    return () => clearTimeout(timer)
  }, [cards])

  const getCardStyle = (type) => {
    const styles = {
      feature: 'from-blue-500/20 to-blue-600/20 border-blue-500/50',
      infrastructure: 'from-orange-500/20 to-orange-600/20 border-orange-500/50',
      service: 'from-green-500/20 to-green-600/20 border-green-500/50',
      comparison: 'from-purple-500/20 to-purple-600/20 border-purple-500/50'
    }
    return styles[type] || styles.feature
  }

  const getStatusColor = (status) => {
    if (status === 'done') return 'text-green-400'
    if (status === 'in-progress') return 'text-yellow-400'
    if (status === 'blocked') return 'text-red-400'
    return 'text-blue-400'
  }

  const getStatusIcon = (status) => {
    if (status === 'done') return <CheckCircle className="w-4 h-4" />
    if (status === 'in-progress') return <Clock className="w-4 h-4" />
    if (status === 'blocked') return <AlertCircle className="w-4 h-4" />
    return <Zap className="w-4 h-4" />
  }

  const calculateTotalCost = (provider = null) => {
    return cards
      .filter(c => provider ? c.provider === provider : true)
      .filter(c => c.type === 'infrastructure' || c.type === 'comparison')
      .reduce((sum, c) => sum + (c.cost || 0), 0)
  }

  const handleDragStart = (card) => {
    setDraggedCard(card)
  }

  const handleDragEnd = (e) => {
    if (!draggedCard) return
    
    const boardRect = e.currentTarget.getBoundingClientRect()
    const x = e.clientX - boardRect.left - 75
    const y = e.clientY - boardRect.top - 75
    
    setCards(cards.map(c => 
      c.id === draggedCard.id ? { ...c, x: Math.round(Math.max(0, x) / 50) * 50, y: Math.round(Math.max(0, y) / 50) * 50 } : c
    ))
    setDraggedCard(null)
  }

  const handleCardClick = (card) => {
    if (connectMode) {
      if (!connectStart) {
        setConnectStart(card)
      } else {
        if (connectStart.id !== card.id) {
          setConnections([...connections, { 
            from: connectStart.id, 
            to: card.id, 
            type: card.type === 'comparison' ? 'alternative' : 'dependency'
          }])
        }
        setConnectStart(null)
        setConnectMode(false)
      }
    } else {
      setSelectedCard(card)
    }
  }

  const deleteConnection = (index) => {
    setConnections(connections.filter((_, i) => i !== index))
  }

  const addNewCard = (type) => {
    const newCard = {
      id: Date.now(),
      title: 'New ' + type.charAt(0).toUpperCase() + type.slice(1),
      icon: type === 'feature' ? '📝' : type === 'infrastructure' ? '☁️' : type === 'comparison' ? '🔀' : '🔌',
      type,
      status: 'planned',
      progress: 0,
      x: 100 + (cards.length % 5) * 150,
      y: 100 + Math.floor(cards.length / 5) * 250,
      description: 'Click to edit description',
      cost: type === 'infrastructure' || type === 'comparison' ? 10 : 0,
      provider: type === 'infrastructure' || type === 'comparison' ? 'AWS' : null,
      conversations: []
    }
    setCards([...cards, newCard])
    setShowAddCard(false)
    setSelectedCard(newCard)
  }

  const deleteCard = (id) => {
    setCards(cards.filter(c => c.id !== id))
    setConnections(connections.filter(c => c.from !== id && c.to !== id))
    setSelectedCard(null)
    
    // Delete from backend
    fetch(`http://35.212.62.247:8000/api/planning/delete-card/${id}`, { method: 'DELETE' })
      .catch(err => console.error('Delete failed:', err))
  }

  const getCardCenter = (card) => {
    return { x: card.x + 75, y: card.y + 75 }
  }

  const renderArrow = (conn, index) => {
    const fromCard = cards.find(c => c.id === conn.from)
    const toCard = cards.find(c => c.id === conn.to)
    if (!fromCard || !toCard) return null

    const from = getCardCenter(fromCard)
    const to = getCardCenter(toCard)
    const isAlternative = conn.type === 'alternative'
    
    return (
      <g key={index}>
        <line
          x1={from.x} y1={from.y} x2={to.x} y2={to.y}
          stroke={isAlternative ? '#a855f7' : '#3b82f6'}
          strokeWidth="3"
          strokeDasharray={isAlternative ? '10,5' : '0'}
          markerEnd="url(#arrowhead)"
        />
        <circle
          cx={(from.x + to.x) / 2} cy={(from.y + to.y) / 2} r="12"
          fill="#1e293b" stroke="#3b82f6" strokeWidth="2"
          className="cursor-pointer hover:fill-red-500"
          onClick={() => deleteConnection(index)}
        />
        <text x={(from.x + to.x) / 2} y={(from.y + to.y) / 2 + 5} fill="white" fontSize="16" textAnchor="middle" className="pointer-events-none">×</text>
      </g>
    )
  }

  return (
    <div className="h-full bg-gradient-to-br from-slate-950 via-purple-950/20 to-slate-950 relative overflow-hidden">
      
      {/* Header */}
      <div className="absolute top-0 left-0 right-0 p-4 bg-slate-900/80 backdrop-blur-xl border-b border-slate-700/50 z-20">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              Architecture Planning Board
            </h1>
            <p className="text-slate-400 text-xs mt-1">Drag • Connect • AI-Powered Planning</p>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="bg-slate-800 border border-slate-700 rounded-lg px-4 py-2">
              <div className="text-xs text-slate-400">Total Cost</div>
              <div className="text-lg font-bold text-green-400">${calculateTotalCost()}/mo</div>
            </div>

            <select value={viewMode} onChange={(e) => setViewMode(e.target.value)} className="px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white text-sm">
              <option value="all">All Cards</option>
              <option value="features">Features Only</option>
              <option value="infrastructure">Infrastructure Only</option>
              <option value="comparison">Comparisons</option>
            </select>

            <button onClick={() => { setConnectMode(!connectMode); setConnectStart(null) }} className={`px-4 py-2 rounded-lg flex items-center gap-2 ${connectMode ? 'bg-purple-600' : 'bg-slate-800 hover:bg-slate-700'}`}>
              <Link2 className="w-4 h-4" />
              {connectMode ? (connectStart ? 'Select Target' : 'Select Source') : 'Connect'}
            </button>

            <button onClick={() => {
              const arranged = [...cards]
              const types = ['feature', 'infrastructure', 'comparison', 'service']
              types.forEach((type, rowIndex) => {
                const typeCards = arranged.filter(c => c.type === type)
                typeCards.forEach((card, colIndex) => {
                  card.x = 100 + (colIndex * 200)
                  card.y = 100 + (rowIndex * 300)
                })
              })
              setCards(arranged)
            }} className="px-4 py-2 bg-green-600 hover:bg-green-700 rounded-lg flex items-center gap-2">
              <Zap className="w-4 h-4" /> Auto-Arrange
            </button>

            <div className="relative">
              <button onClick={() => setShowAddCard(!showAddCard)} className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg flex items-center gap-2">
                <Plus className="w-4 h-4" /> Add Card
              </button>
              
              {showAddCard && (
                <div className="absolute right-0 top-full mt-2 bg-slate-800 border border-slate-700 rounded-lg shadow-2xl p-2 w-48 z-30">
                  <button onClick={() => addNewCard('feature')} className="w-full text-left px-3 py-2 hover:bg-slate-700 rounded flex items-center gap-2 text-sm">
                    📝 Feature
                  </button>
                  <button onClick={() => { setShowAddCard(false); setShowCloudPicker('infrastructure') }} className="w-full text-left px-3 py-2 hover:bg-slate-700 rounded flex items-center gap-2 text-sm">
                    ☁️ Infrastructure
                  </button>
                  <button onClick={() => { setShowAddCard(false); setShowCloudPicker('comparison') }} className="w-full text-left px-3 py-2 hover:bg-slate-700 rounded flex items-center gap-2 text-sm">
                    🔀 Comparison
                  </button>
                  <button onClick={() => addNewCard('service')} className="w-full text-left px-3 py-2 hover:bg-slate-700 rounded flex items-center gap-2 text-sm">
                    🔌 Service
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Board */}
      <div className="absolute inset-0 top-20 overflow-auto" onDragOver={(e) => e.preventDefault()} onDrop={handleDragEnd}>
        <div className="relative min-h-[1200px] min-w-[1600px] p-8">
          
          <div className="absolute inset-0 opacity-5" style={{ backgroundImage: 'radial-gradient(circle, #8b5cf6 1px, transparent 1px)', backgroundSize: '50px 50px' }} />

          {/* Swim Lanes */}
          <div className="absolute left-0 right-0 h-px bg-blue-500/20" style={{top: '250px'}} />
          <div className="absolute left-0 right-0 h-px bg-orange-500/20" style={{top: '550px'}} />
          <div className="absolute left-0 right-0 h-px bg-purple-500/20" style={{top: '850px'}} />
          <div className="absolute left-8 text-xs text-slate-500" style={{top: '80px'}}>Features</div>
          <div className="absolute left-8 text-xs text-slate-500" style={{top: '380px'}}>Infrastructure</div>
          <div className="absolute left-8 text-xs text-slate-500" style={{top: '680px'}}>Comparisons</div>

          <svg ref={svgRef} className="absolute inset-0 pointer-events-none" style={{ width: '100%', height: '100%' }}>
            <defs>
              <marker id="arrowhead" markerWidth="10" markerHeight="10" refX="9" refY="3" orient="auto">
                <polygon points="0 0, 10 3, 0 6" fill="#3b82f6" />
              </marker>
            </defs>
            <g className="pointer-events-auto">
              {connections.map((conn, index) => renderArrow(conn, index))}
            </g>
          </svg>

          {/* Cards */}
          {cards.filter(card => {
            if (viewMode === 'all') return true
            if (viewMode === 'features') return card.type === 'feature'
            if (viewMode === 'infrastructure') return card.type === 'infrastructure'
            if (viewMode === 'comparison') return card.type === 'comparison'
            return true
          }).map(card => (
            <div
              key={card.id}
              draggable
              onDragStart={() => handleDragStart(card)}
              onMouseEnter={() => setHoveredCard(card)}
              onMouseLeave={() => setHoveredCard(null)}
              onClick={() => handleCardClick(card)}
              className={`absolute w-[150px] h-[150px] transition-all duration-300 ${draggedCard?.id === card.id ? 'opacity-50 scale-95 cursor-grabbing' : 'hover:scale-110 hover:z-50 cursor-grab'} ${connectStart?.id === card.id ? 'ring-4 ring-purple-500 scale-110' : ''}`}
              style={{ left: card.x, top: card.y }}
            >
              <div className={`relative w-full h-full rounded-2xl bg-gradient-to-br ${getCardStyle(card.type)} backdrop-blur-xl border-2 shadow-2xl overflow-hidden group`}>
                
                <svg className="absolute inset-0 w-full h-full -rotate-90">
                  <circle cx="75" cy="75" r="68" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="4" />
                  <circle cx="75" cy="75" r="68" fill="none" stroke={card.status === 'done' ? '#10b981' : card.status === 'in-progress' ? '#f59e0b' : '#3b82f6'} strokeWidth="4" strokeDasharray={`${2 * Math.PI * 68}`} strokeDashoffset={`${2 * Math.PI * 68 * (1 - card.progress / 100)}`} className="transition-all duration-1000" />
                </svg>

                <div className="relative z-10 flex flex-col items-center justify-center h-full p-3 text-center">
                  <div className="text-3xl mb-1">{card.icon}</div>
                  <div className="text-white font-semibold text-xs leading-tight mb-1">{card.title}</div>
                  {card.cost > 0 && <div className="text-xs text-green-400 font-bold">${card.cost}/mo</div>}
                  <div className={`mt-1 ${getStatusColor(card.status)}`}>{getStatusIcon(card.status)}</div>
                  {card.conversations && card.conversations.length > 0 && (
                    <div className="absolute top-1 right-1 bg-purple-600 rounded-full w-5 h-5 flex items-center justify-center text-xs text-white font-bold">
                      {card.conversations.length}
                    </div>
                  )}
                </div>

                <div className="absolute inset-0 bg-gradient-to-t from-purple-500/0 to-purple-500/30 opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>

              {hoveredCard?.id === card.id && !connectMode && (
                <div className="absolute left-full ml-4 top-0 w-64 bg-slate-800 border border-slate-700 rounded-xl p-4 shadow-2xl z-50 pointer-events-none">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-2xl">{card.icon}</span>
                    <h3 className="font-bold text-white text-sm">{card.title}</h3>
                  </div>
                  <div className="text-xs text-slate-300 mb-3">{card.description}</div>
                  <div className="space-y-1 text-xs">
                    <div className="flex justify-between text-slate-400">
                      <span>Type:</span>
                      <span className="capitalize text-white">{card.type}</span>
                    </div>
                    <div className="flex justify-between text-slate-400">
                      <span>Status:</span>
                      <span className="capitalize text-white">{card.status.replace('-', ' ')}</span>
                    </div>
                    <div className="flex justify-between text-slate-400">
                      <span>Progress:</span>
                      <span className="text-white">{card.progress}%</span>
                    </div>
                    {card.cost > 0 && (
                      <div className="flex justify-between text-slate-400">
                        <span>Cost:</span>
                        <span className="text-green-400 font-bold">${card.cost}/mo</span>
                      </div>
                    )}
                    {card.conversations && card.conversations.length > 0 && (
                      <div className="flex justify-between text-slate-400">
                        <span>Conversations:</span>
                        <span className="text-purple-400 font-bold">{card.conversations.length} messages</span>
                      </div>
                    )}
                  </div>
                  <div className="mt-3 text-xs text-purple-400">Click to expand →</div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Cloud Service Picker Modal */}
      {showCloudPicker && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50" onClick={() => setShowCloudPicker(null)}>
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-4xl w-full p-6 shadow-2xl max-h-[80vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-white">Select Cloud Service</h2>
              <button onClick={() => setShowCloudPicker(null)} className="text-slate-400 hover:text-white">
                <X className="w-6 h-6" />
              </button>
            </div>

            {Object.entries(cloudServices).map(([provider, services]) => (
              <div key={provider} className="mb-6">
                <h3 className="text-lg font-bold text-purple-400 mb-3">{provider}</h3>
                <div className="grid grid-cols-3 gap-3">
                  {Object.entries(services).map(([name, data]) => (
                    <button
                      key={name}
                      onClick={() => {
                        const newCard = {
                          id: Date.now(),
                          title: `${provider} ${name}`,
                          icon: data.icon,
                          type: showCloudPicker,
                          status: 'planned',
                          progress: 0,
                          x: 100 + (cards.length % 5) * 200,
                          y: showCloudPicker === 'infrastructure' ? 400 : 650,
                          description: data.description,
                          cost: data.cost,
                          provider: provider,
                          conversations: []
                        }
                        setCards([...cards, newCard])
                        setShowCloudPicker(null)
                      }}
                      className="bg-slate-800 hover:bg-slate-700 border border-slate-600 rounded-lg p-4 text-left transition-all hover:scale-105"
                    >
                      <div className="text-3xl mb-2">{data.icon}</div>
                      <div className="font-semibold text-white text-sm mb-1">{name}</div>
                      <div className="text-xs text-slate-400 mb-2">{data.description}</div>
                      <div className="text-sm text-green-400 font-bold">${data.cost}/mo</div>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Detail Modal with Conversation History */}
      {selectedCard && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={() => setSelectedCard(null)}>
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-2xl w-full p-6 shadow-2xl max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <span className="text-4xl">{selectedCard.icon}</span>
                <div>
                  <input type="text" value={selectedCard.title} onChange={(e) => { const updated = {...selectedCard, title: e.target.value}; setCards(cards.map(c => c.id === selectedCard.id ? updated : c)); setSelectedCard(updated) }} className="text-xl font-bold bg-transparent border-b border-slate-700 text-white outline-none" />
                  <div className="text-xs text-slate-400 mt-1 capitalize">{selectedCard.type}</div>
                </div>
              </div>
              <button onClick={() => setSelectedCard(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-sm font-semibold text-slate-300 block mb-2">Description</label>
                <textarea value={selectedCard.description} onChange={(e) => { const updated = {...selectedCard, description: e.target.value}; setCards(cards.map(c => c.id === selectedCard.id ? updated : c)); setSelectedCard(updated) }} className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white text-sm" rows="3" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-semibold text-slate-300 block mb-2">Status</label>
                  <select value={selectedCard.status} onChange={(e) => { const updated = {...selectedCard, status: e.target.value}; setCards(cards.map(c => c.id === selectedCard.id ? updated : c)); setSelectedCard(updated) }} className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white text-sm">
                    <option value="planned">Planned</option>
                    <option value="in-progress">In Progress</option>
                    <option value="done">Done</option>
                    <option value="blocked">Blocked</option>
                  </select>
                </div>

                <div>
                  <label className="text-sm font-semibold text-slate-300 block mb-2">Type</label>
                  <select value={selectedCard.type} onChange={(e) => { const updated = {...selectedCard, type: e.target.value}; setCards(cards.map(c => c.id === selectedCard.id ? updated : c)); setSelectedCard(updated) }} className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white text-sm">
                    <option value="feature">Feature</option>
                    <option value="infrastructure">Infrastructure</option>
                    <option value="comparison">Comparison</option>
                    <option value="service">Service</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-sm font-semibold text-slate-300 block mb-2">Progress: {selectedCard.progress}%</label>
                <input type="range" min="0" max="100" value={selectedCard.progress} onChange={(e) => { const updated = {...selectedCard, progress: parseInt(e.target.value)}; setCards(cards.map(c => c.id === selectedCard.id ? updated : c)); setSelectedCard(updated) }} className="w-full" />
              </div>

              {(selectedCard.type === 'infrastructure' || selectedCard.type === 'comparison') && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-semibold text-slate-300 block mb-2">Monthly Cost ($)</label>
                    <input type="number" value={selectedCard.cost || 0} onChange={(e) => { const updated = {...selectedCard, cost: parseInt(e.target.value) || 0}; setCards(cards.map(c => c.id === selectedCard.id ? updated : c)); setSelectedCard(updated) }} className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white text-sm" />
                  </div>

                  <div>
                    <label className="text-sm font-semibold text-slate-300 block mb-2">Provider</label>
                    <select value={selectedCard.provider || 'AWS'} onChange={(e) => { const updated = {...selectedCard, provider: e.target.value}; setCards(cards.map(c => c.id === selectedCard.id ? updated : c)); setSelectedCard(updated) }} className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white text-sm">
                      <option value="AWS">AWS</option>
                      <option value="GCP">Google Cloud</option>
                      <option value="Azure">Azure</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>
              )}

              {/* Conversation History */}
              {selectedCard.conversations && selectedCard.conversations.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <MessageSquare className="w-4 h-4 text-purple-400" />
                    <label className="text-sm font-semibold text-slate-300">Conversation History ({selectedCard.conversations.length})</label>
                  </div>
                  <div className="bg-slate-800 rounded-lg p-3 max-h-48 overflow-y-auto space-y-2">
                    {selectedCard.conversations.map((msg, idx) => (
                      <div key={idx} className={`text-xs ${msg.role === 'user' ? 'text-blue-300' : 'text-purple-300'}`}>
                        <span className="font-semibold">{msg.role === 'user' ? 'You' : 'AI'}:</span> {msg.message}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex gap-2 pt-4">
                <button onClick={() => deleteCard(selectedCard.id)} className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg flex items-center justify-center gap-2">
                  <Trash2 className="w-4 h-4" /> Delete Card
                </button>
                <button onClick={() => setSelectedCard(null)} className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg">
                  Done
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
