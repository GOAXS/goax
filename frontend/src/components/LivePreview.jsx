import { useState, useEffect, useRef } from 'react'
import { RefreshCw, Monitor, Tablet, Smartphone, ExternalLink, MessageSquare, Move, MousePointer, X, Send, ArrowRight } from 'lucide-react'

export default function LivePreview() {
  const [deviceMode, setDeviceMode] = useState('desktop')
  const [refreshKey, setRefreshKey] = useState(0)
  const [previewStatus, setPreviewStatus] = useState(null)
  const [loading, setLoading] = useState(true)
  const [editMode, setEditMode] = useState(null) // null, 'comment', 'move'
  const [comments, setComments] = useState([])
  const [moves, setMoves] = useState([])
  const [pendingComment, setPendingComment] = useState(null)
  const [commentText, setCommentText] = useState('')
  const [moveStart, setMoveStart] = useState(null)
  const [currentDrag, setCurrentDrag] = useState(null)
  const overlayRef = useRef(null)

  const userId = 1

  const deviceSizes = {
    desktop: { width: '100%', height: '100%' },
    tablet: { width: '768px', height: '1024px' },
    mobile: { width: '375px', height: '667px' }
  }

  useEffect(() => {
    fetchPreviewStatus()
  }, [])

  const fetchPreviewStatus = async () => {
    try {
      const token = localStorage.getItem('goax_token')
      const res = await fetch(`http://35.212.62.247:8000/api/preview-status/${userId}`, {
        headers: token ? { 'Authorization': `Bearer ${token}` } : {}
      })
      const data = await res.json()
      setPreviewStatus(data)
    } catch (err) {
      console.error('Failed to fetch preview status:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleRefresh = () => setRefreshKey(prev => prev + 1)
  const openInNewTab = () => window.open(`http://35.212.62.247:8000/api/preview/${userId}`, '_blank')

  const getPosition = (e) => {
    const rect = overlayRef.current.getBoundingClientRect()
    return {
      x: ((e.clientX - rect.left) / rect.width * 100).toFixed(1),
      y: ((e.clientY - rect.top) / rect.height * 100).toFixed(1)
    }
  }

  const handleMouseDown = (e) => {
    if (editMode === 'move') {
      const pos = getPosition(e)
      setMoveStart(pos)
      setCurrentDrag(pos)
    }
  }

  const handleMouseMove = (e) => {
    if (editMode === 'move' && moveStart) {
      setCurrentDrag(getPosition(e))
    }
  }

  const handleMouseUp = (e) => {
    if (editMode === 'move' && moveStart) {
      const endPos = getPosition(e)
      // Only add if moved more than 5%
      const distance = Math.sqrt(
        Math.pow(endPos.x - moveStart.x, 2) + Math.pow(endPos.y - moveStart.y, 2)
      )
      if (distance > 5) {
        setMoves([...moves, {
          id: Date.now(),
          from: moveStart,
          to: endPos
        }])
      }
      setMoveStart(null)
      setCurrentDrag(null)
    }
  }

  const handleClick = (e) => {
    if (editMode === 'comment') {
      setPendingComment(getPosition(e))
    }
  }

  const addComment = () => {
    if (!pendingComment || !commentText.trim()) return
    setComments([...comments, {
      id: Date.now(),
      ...pendingComment,
      text: commentText
    }])
    setPendingComment(null)
    setCommentText('')
  }

  const removeComment = (id) => setComments(comments.filter(c => c.id !== id))
  const removeMove = (id) => setMoves(moves.filter(m => m.id !== id))

  const sendToChat = () => {
    let feedback = ''
    
    if (comments.length > 0) {
      feedback += 'COMMENTS:\n'
      comments.forEach((c, i) => {
        feedback += `${i + 1}. At position (${c.x}%, ${c.y}%): "${c.text}"\n`
      })
    }
    
    if (moves.length > 0) {
      feedback += '\nMOVE REQUESTS:\n'
      moves.forEach((m, i) => {
        feedback += `${i + 1}. Move element from (${m.from.x}%, ${m.from.y}%) to (${m.to.x}%, ${m.to.y}%)\n`
      })
    }
    
    const message = `Please make these changes to my website:\n\n${feedback}`
    localStorage.setItem('pending_preview_feedback', message)
    alert('Feedback ready! Go to Chat to send to Claude.')
    setComments([])
    setMoves([])
    setEditMode(null)
  }

  const totalFeedback = comments.length + moves.length

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center bg-slate-900">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-400">Loading preview...</p>
        </div>
      </div>
    )
  }

  if (!previewStatus?.has_index) {
    return (
      <div className="h-full flex items-center justify-center bg-slate-900">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
            <Monitor className="w-8 h-8 text-slate-600" />
          </div>
          <h2 className="text-xl font-semibold text-white mb-2">No Preview Available</h2>
          <p className="text-slate-400 mb-4">Start building your website by chatting with Claude.</p>
          <p className="text-slate-500 text-sm">Try: "Build me a landing page for my SaaS product"</p>
        </div>
      </div>
    )
  }

  return (
    <div className="h-full flex flex-col bg-slate-900">
      {/* Toolbar */}
      <div className="flex items-center justify-between px-4 py-3 bg-slate-800 border-b border-slate-700">
        <div className="flex items-center gap-2">
          <h2 className="text-white font-semibold">Live Preview</h2>
          <span className="px-2 py-0.5 bg-green-500/20 text-green-400 text-xs rounded-full">Live</span>
        </div>

        <div className="flex items-center gap-2">
          {/* Edit Mode Toggles */}
          <div className="flex items-center bg-slate-700 rounded-lg p-1 mr-2">
            <button
              onClick={() => setEditMode(null)}
              className={`p-2 rounded ${!editMode ? 'bg-slate-600 text-white' : 'text-slate-400 hover:text-white'}`}
              title="View Only"
            >
              <MousePointer className="w-4 h-4" />
            </button>
            <button
              onClick={() => setEditMode('comment')}
              className={`p-2 rounded ${editMode === 'comment' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-white'}`}
              title="Add Comments"
            >
              <MessageSquare className="w-4 h-4" />
            </button>
            <button
              onClick={() => setEditMode('move')}
              className={`p-2 rounded ${editMode === 'move' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'}`}
              title="Move Elements (Drag from → to)"
            >
              <Move className="w-4 h-4" />
            </button>
          </div>

          {/* Device toggles */}
          <div className="flex items-center bg-slate-700 rounded-lg p-1">
            <button onClick={() => setDeviceMode('desktop')} className={`p-2 rounded ${deviceMode === 'desktop' ? 'bg-slate-600 text-white' : 'text-slate-400 hover:text-white'}`} title="Desktop">
              <Monitor className="w-4 h-4" />
            </button>
            <button onClick={() => setDeviceMode('tablet')} className={`p-2 rounded ${deviceMode === 'tablet' ? 'bg-slate-600 text-white' : 'text-slate-400 hover:text-white'}`} title="Tablet">
              <Tablet className="w-4 h-4" />
            </button>
            <button onClick={() => setDeviceMode('mobile')} className={`p-2 rounded ${deviceMode === 'mobile' ? 'bg-slate-600 text-white' : 'text-slate-400 hover:text-white'}`} title="Mobile">
              <Smartphone className="w-4 h-4" />
            </button>
          </div>

          <button onClick={handleRefresh} className="p-2 text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg" title="Refresh">
            <RefreshCw className="w-4 h-4" />
          </button>
          <button onClick={openInNewTab} className="p-2 text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg" title="Open in new tab">
            <ExternalLink className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Edit mode instructions */}
      {editMode === 'comment' && (
        <div className="px-4 py-2 bg-purple-900/30 border-b border-purple-500/30 text-purple-300 text-sm">
          <MessageSquare className="w-4 h-4 inline mr-2" />
          Click anywhere to add a comment for Claude
        </div>
      )}
      {editMode === 'move' && (
        <div className="px-4 py-2 bg-blue-900/30 border-b border-blue-500/30 text-blue-300 text-sm">
          <Move className="w-4 h-4 inline mr-2" />
          Drag from element to where you want it moved (arrow will appear)
        </div>
      )}

      {/* Preview iframe with overlay */}
      <div className="flex-1 flex items-center justify-center p-4 bg-slate-950 overflow-auto">
        <div
          className={`bg-white rounded-lg shadow-2xl overflow-hidden transition-all duration-300 relative ${deviceMode === 'desktop' ? 'w-full h-full' : ''}`}
          style={deviceMode !== 'desktop' ? { width: deviceSizes[deviceMode].width, height: deviceSizes[deviceMode].height } : {}}
        >
          <iframe
            key={refreshKey}
            src={`http://35.212.62.247:8000/api/preview/${userId}`}
            className="w-full h-full border-0"
            title="Live Preview"
          />
          
          {/* Overlay for interactions */}
          {editMode && (
            <div
              ref={overlayRef}
              className={`absolute inset-0 ${editMode === 'move' ? 'cursor-move' : 'cursor-crosshair'}`}
              onClick={handleClick}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={() => { setMoveStart(null); setCurrentDrag(null); }}
              style={{ background: 'rgba(0,0,0,0.05)' }}
            >
              {/* SVG for arrows */}
              <svg className="absolute inset-0 w-full h-full pointer-events-none">
                {/* Existing move arrows */}
                {moves.map((move, i) => (
                  <g key={move.id}>
                    <defs>
                      <marker id={`arrowhead-${move.id}`} markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
                        <polygon points="0 0, 10 3.5, 0 7" fill="#3b82f6" />
                      </marker>
                    </defs>
                    <line
                      x1={`${move.from.x}%`} y1={`${move.from.y}%`}
                      x2={`${move.to.x}%`} y2={`${move.to.y}%`}
                      stroke="#3b82f6" strokeWidth="3"
                      markerEnd={`url(#arrowhead-${move.id})`}
                    />
                    <circle cx={`${move.from.x}%`} cy={`${move.from.y}%`} r="8" fill="#3b82f6" />
                    <text x={`${move.from.x}%`} y={`${move.from.y}%`} dy="4" textAnchor="middle" fill="white" fontSize="10" fontWeight="bold">{i + 1}</text>
                  </g>
                ))}
                
                {/* Current drag arrow */}
                {moveStart && currentDrag && (
                  <line
                    x1={`${moveStart.x}%`} y1={`${moveStart.y}%`}
                    x2={`${currentDrag.x}%`} y2={`${currentDrag.y}%`}
                    stroke="#3b82f6" strokeWidth="3" strokeDasharray="5,5"
                  />
                )}
              </svg>

              {/* Comment pins */}
              {comments.map((comment, i) => (
                <div
                  key={comment.id}
                  className="absolute transform -translate-x-1/2 -translate-y-1/2 group"
                  style={{ left: `${comment.x}%`, top: `${comment.y}%` }}
                >
                  <div className="w-6 h-6 bg-purple-500 rounded-full flex items-center justify-center text-white text-xs font-bold shadow-lg">
                    {i + 1}
                  </div>
                  <div className="hidden group-hover:block absolute top-8 left-1/2 transform -translate-x-1/2 bg-slate-800 text-white text-xs p-2 rounded shadow-lg whitespace-nowrap z-10 max-w-48">
                    {comment.text}
                    <button onClick={(e) => { e.stopPropagation(); removeComment(comment.id); }} className="ml-2 text-red-400 hover:text-red-300">
                      <X className="w-3 h-3 inline" />
                    </button>
                  </div>
                </div>
              ))}
              
              {/* Pending comment input */}
              {pendingComment && (
                <div
                  className="absolute transform -translate-x-1/2 bg-slate-800 rounded-lg shadow-xl p-3 z-20"
                  style={{ left: `${pendingComment.x}%`, top: `${pendingComment.y}%` }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <textarea
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="What should Claude change here?"
                    className="w-48 h-20 bg-slate-700 text-white text-sm p-2 rounded border border-slate-600 resize-none"
                    autoFocus
                  />
                  <div className="flex gap-2 mt-2">
                    <button onClick={addComment} className="flex-1 bg-purple-600 hover:bg-purple-700 text-white text-xs py-1 px-2 rounded">Add</button>
                    <button onClick={() => setPendingComment(null)} className="bg-slate-600 hover:bg-slate-500 text-white text-xs py-1 px-2 rounded">Cancel</button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Feedback panel */}
      {totalFeedback > 0 && (
        <div className="px-4 py-3 bg-slate-800 border-t border-slate-700">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-4">
              {comments.length > 0 && (
                <span className="text-purple-400 text-sm flex items-center gap-1">
                  <MessageSquare className="w-4 h-4" /> {comments.length} comment(s)
                </span>
              )}
              {moves.length > 0 && (
                <span className="text-blue-400 text-sm flex items-center gap-1">
                  <Move className="w-4 h-4" /> {moves.length} move(s)
                </span>
              )}
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => { setComments([]); setMoves([]); }}
                className="text-slate-400 hover:text-white px-3 py-1 text-sm"
              >
                Clear All
              </button>
              <button
                onClick={sendToChat}
                className="flex items-center gap-2 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white px-4 py-2 rounded-lg text-sm"
              >
                <Send className="w-4 h-4" />
                Send to Claude
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Status bar */}
      <div className="px-4 py-2 bg-slate-800 border-t border-slate-700 flex items-center justify-between">
        <span className="text-slate-500 text-sm">{previewStatus.files.length} file(s)</span>
        <span className="text-slate-500 text-sm">{deviceMode.charAt(0).toUpperCase() + deviceMode.slice(1)}</span>
      </div>
    </div>
  )
}
