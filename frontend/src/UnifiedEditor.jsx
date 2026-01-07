import { useState, useEffect } from 'react'
import { Edit3, Save, X, Undo, MessageSquare, Move } from 'lucide-react'

export default function UnifiedEditor({ componentName, children }) {
  const [editMode, setEditMode] = useState(false)
  const [mode, setMode] = useState('drag') // 'drag' or 'comment'
  const [elements, setElements] = useState([])
  const [dragging, setDragging] = useState(null)
  const [changes, setChanges] = useState([])
  const [comments, setComments] = useState([])
  const [newComment, setNewComment] = useState('')
  const [showComments, setShowComments] = useState(false)

  useEffect(() => {
    if (editMode) {
      const container = document.querySelector(`[data-component="${componentName}"]`)
      if (container) {
        const interactiveElements = container.querySelectorAll('button, h1, h2, h3, h4, p, span, div[class*="text"], a')
        const elementData = Array.from(interactiveElements).map(el => ({
          element: el,
          currentPosition: { x: 0, y: 0 }
        }))
        setElements(elementData)
      }
    }
  }, [editMode, componentName])

  const handleMouseDown = (e, elementData) => {
    if (mode !== 'drag') return
    e.preventDefault()
    e.stopPropagation()
    
    setDragging({
      ...elementData,
      startX: e.clientX,
      startY: e.clientY,
      elementStartX: elementData.currentPosition.x,
      elementStartY: elementData.currentPosition.y
    })
    
    elementData.element.style.position = 'relative'
    elementData.element.style.cursor = 'grabbing'
    elementData.element.style.zIndex = '1000'
  }

  const handleMouseMove = (e) => {
    if (!dragging || mode !== 'drag') return
    const deltaX = e.clientX - dragging.startX
    const deltaY = e.clientY - dragging.startY
    const newX = dragging.elementStartX + deltaX
    const newY = dragging.elementStartY + deltaY
    dragging.element.style.left = `${newX}px`
    dragging.element.style.top = `${newY}px`
  }

  const handleMouseUp = (e) => {
    if (!dragging) return
    const deltaX = e.clientX - dragging.startX
    const deltaY = e.clientY - dragging.startY
    const newX = dragging.elementStartX + deltaX
    const newY = dragging.elementStartY + deltaY

    const updatedElements = elements.map(el => {
      if (el.element === dragging.element) {
        return { ...el, currentPosition: { x: newX, y: newY } }
      }
      return el
    })
    setElements(updatedElements)

    if (Math.abs(deltaX) > 5 || Math.abs(deltaY) > 5) {
      const dirX = deltaX > 0 ? 'right' : 'left'
      const dirY = deltaY > 0 ? 'down' : 'up'
      const change = `Move element ${Math.abs(deltaX)}px ${dirX}, ${Math.abs(deltaY)}px ${dirY}`
      setChanges([...changes, change])
    }

    dragging.element.style.cursor = 'grab'
    setDragging(null)
  }

  const addComment = () => {
    if (!newComment.trim()) return
    setComments([...comments, {
      id: Date.now(),
      text: newComment,
      timestamp: new Date().toLocaleTimeString()
    }])
    setNewComment('')
  }

  const resetChanges = () => {
    elements.forEach(el => {
      el.element.style.left = '0px'
      el.element.style.top = '0px'
      el.element.style.position = 'static'
    })
    setChanges([])
    setComments([])
  }

  const applyChanges = async () => {
    const allChanges = [...changes, ...comments.map(c => c.text)]
    if (allChanges.length === 0) {
      alert('Make changes first (drag or add comments)!')
      return
    }

    const instruction = `Modify ${componentName}: ${allChanges.join('. ')}`
    
    try {
      const response = await fetch('http://35.212.62.247:8000/api/build', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ description: instruction })
      })

      if (response.ok) {
        alert('✅ Saved! Reloading...')
        setTimeout(() => window.location.reload(), 1500)
      }
    } catch (err) {
      alert('❌ Error: ' + err.message)
    }
  }

  useEffect(() => {
    if (editMode && mode === 'drag') {
      document.addEventListener('mousemove', handleMouseMove)
      document.addEventListener('mouseup', handleMouseUp)
      return () => {
        document.removeEventListener('mousemove', handleMouseMove)
        document.removeEventListener('mouseup', handleMouseUp)
      }
    }
  }, [editMode, mode, dragging])

  return (
    <div className="relative group">
      {!editMode && (
        <button
          onClick={() => setEditMode(true)}
          className="absolute top-2 right-2 z-20 opacity-0 group-hover:opacity-100 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded-lg flex items-center gap-2"
        >
          <Edit3 className="w-4 h-4" />
          Edit
        </button>
      )}

      {editMode && (
        <>
          <div className="absolute inset-0 z-30 bg-blue-500/5 border-2 border-dashed border-blue-500 rounded-xl pointer-events-none" />
          
          {/* Mode Switcher + Controls */}
          <div className="absolute top-2 left-2 right-2 z-50 flex justify-between">
            <div className="flex gap-2">
              <button
                onClick={() => setMode('drag')}
                className={`px-3 py-1.5 text-white text-sm rounded-lg flex items-center gap-2 ${mode === 'drag' ? 'bg-purple-600' : 'bg-slate-700'}`}
              >
                <Move className="w-4 h-4" />
                Drag Mode
              </button>
              <button
                onClick={() => { setMode('comment'); setShowComments(true) }}
                className={`px-3 py-1.5 text-white text-sm rounded-lg flex items-center gap-2 ${mode === 'comment' ? 'bg-purple-600' : 'bg-slate-700'}`}
              >
                <MessageSquare className="w-4 h-4" />
                Comment Mode {comments.length > 0 && `(${comments.length})`}
              </button>
            </div>

            <div className="flex gap-2">
              <button onClick={resetChanges} className="px-3 py-1.5 bg-orange-600 text-white text-sm rounded-lg flex items-center gap-2">
                <Undo className="w-4 h-4" />
                Reset
              </button>
              <button 
                onClick={applyChanges} 
                disabled={changes.length === 0 && comments.length === 0} 
                className="px-3 py-1.5 bg-green-600 disabled:bg-gray-600 text-white text-sm rounded-lg flex items-center gap-2"
              >
                <Save className="w-4 h-4" />
                Save ({changes.length + comments.length})
              </button>
              <button onClick={() => { setEditMode(false); resetChanges() }} className="px-3 py-1.5 bg-red-600 text-white text-sm rounded-lg">
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Instructions */}
          {mode === 'drag' && changes.length === 0 && (
            <div className="absolute top-1/3 left-1/2 transform -translate-x-1/2 z-40 bg-slate-900/95 border-2 border-purple-500 rounded-xl p-6 text-center">
              <Move className="w-12 h-12 text-purple-400 mx-auto mb-3" />
              <h3 className="text-white font-bold mb-2">🎯 Drag Mode Active</h3>
              <p className="text-slate-300 text-sm">Click and drag any element to move it!</p>
            </div>
          )}

          {/* Comments Panel */}
          {mode === 'comment' && showComments && (
            <div className="absolute top-20 right-2 w-80 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl p-4 z-50">
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-white font-semibold flex items-center gap-2">
                  <MessageSquare className="w-4 h-4" />
                  Edit Instructions
                </h4>
                <button onClick={() => setShowComments(false)} className="text-slate-400 hover:text-white">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-2 mb-3 max-h-60 overflow-y-auto">
                {comments.map(comment => (
                  <div key={comment.id} className="bg-slate-800 rounded p-2 text-sm">
                    <p className="text-white">{comment.text}</p>
                    <span className="text-slate-500 text-xs">{comment.timestamp}</span>
                  </div>
                ))}
                {comments.length === 0 && (
                  <p className="text-slate-500 text-sm text-center py-4">
                    Add instructions for what you want to change!
                  </p>
                )}
              </div>

              <div className="flex gap-2 mb-3">
                <input
                  type="text"
                  value={newComment}
                  onChange={e => setNewComment(e.target.value)}
                  onKeyPress={e => e.key === 'Enter' && addComment()}
                  placeholder="e.g., Make button bigger"
                  className="flex-1 px-3 py-2 bg-slate-800 border border-slate-600 rounded text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
                <button onClick={addComment} className="px-3 py-2 bg-purple-600 hover:bg-purple-700 text-white text-sm rounded">
                  Add
                </button>
              </div>

              <div className="pt-3 border-t border-slate-700">
                <p className="text-slate-400 text-xs mb-2">Quick examples:</p>
                <div className="flex flex-wrap gap-1">
                  {['Make text red', 'Bigger font', 'Add shadow', 'Round corners'].map(example => (
                    <button
                      key={example}
                      onClick={() => setNewComment(example)}
                      className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs rounded"
                    >
                      {example}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Changes Log */}
          {(changes.length > 0 || comments.length > 0) && (
            <div className="absolute bottom-2 left-2 z-40 bg-slate-900 border border-green-500 rounded-lg p-3 max-w-sm">
              <h4 className="text-green-400 text-sm font-semibold mb-2">
                📝 All Changes ({changes.length + comments.length})
              </h4>
              <div className="max-h-32 overflow-y-auto space-y-1">
                {[...changes, ...comments.map(c => c.text)].map((change, i) => (
                  <p key={i} className="text-slate-300 text-xs">• {change}</p>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      <div 
        data-component={componentName}
        onMouseDown={(e) => {
          if (!editMode || mode !== 'drag') return
          const elementData = elements.find(el => el.element === e.target)
          if (elementData) handleMouseDown(e, elementData)
        }}
        style={{ 
          cursor: editMode && mode === 'drag' ? 'grab' : 'default', 
          userSelect: editMode ? 'none' : 'auto' 
        }}
      >
        {children}
      </div>
    </div>
  )
}
