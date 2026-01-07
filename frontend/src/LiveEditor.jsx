import { useState } from 'react'
import { Edit3, Save, MessageSquare, X, Wand2 } from 'lucide-react'

export default function LiveEditor({ componentName, children }) {
  const [editMode, setEditMode] = useState(false)
  const [comments, setComments] = useState([])
  const [newComment, setNewComment] = useState('')
  const [showComments, setShowComments] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)

  const addComment = () => {
    if (!newComment.trim()) return
    setComments([...comments, {
      id: Date.now(),
      text: newComment,
      timestamp: new Date().toLocaleTimeString()
    }])
    setNewComment('')
  }

  const saveChanges = async () => {
    if (comments.length === 0) {
      alert('Add some comments first!')
      return
    }

    setIsProcessing(true)

    const instruction = `Modify ${componentName}: ${comments.map(c => c.text).join('. ')}`

    try {
      // Use full URL to backend
      const response = await fetch('http://35.212.62.247:8000/api/build', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ description: instruction })
      })

      const result = await response.json()

      if (result.status === 'success') {
        alert('✅ Changes applied! Reloading...')
        setComments([])
        setEditMode(false)
        setTimeout(() => window.location.reload(), 1500)
      } else {
        alert('❌ Error: ' + result.message)
      }
    } catch (err) {
      alert('❌ Network error. Check backend is running.')
      console.error(err)
    }

    setIsProcessing(false)
  }

  return (
    <div className="relative group">
      {!editMode && (
        <button
          onClick={() => setEditMode(true)}
          className="absolute top-2 right-2 z-20 opacity-0 group-hover:opacity-100 transition-opacity px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded-lg flex items-center gap-2"
        >
          <Edit3 className="w-4 h-4" />
          Edit
        </button>
      )}

      {editMode && (
        <div className="absolute inset-0 z-30 bg-blue-500/10 border-2 border-blue-500 rounded-xl">
          <div className="absolute top-2 right-2 flex gap-2">
            <button
              onClick={() => setShowComments(!showComments)}
              className="px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white text-sm rounded-lg flex items-center gap-2"
            >
              <MessageSquare className="w-4 h-4" />
              {comments.length > 0 && <span className="bg-white text-purple-600 rounded-full w-5 h-5 text-xs flex items-center justify-center">{comments.length}</span>}
            </button>
            <button
              onClick={saveChanges}
              disabled={isProcessing || comments.length === 0}
              className="px-3 py-1.5 bg-green-600 hover:bg-green-700 disabled:bg-gray-500 text-white text-sm rounded-lg flex items-center gap-2"
            >
              {isProcessing ? (
                <>
                  <Wand2 className="w-4 h-4 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  Apply
                </>
              )}
            </button>
            <button
              onClick={() => {
                setEditMode(false)
                setShowComments(false)
              }}
              className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white text-sm rounded-lg"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {showComments && (
            <div className="absolute top-14 right-2 w-80 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl p-4">
              <h4 className="text-white font-semibold mb-3">Edit Instructions</h4>

              <div className="space-y-2 mb-3 max-h-60 overflow-y-auto">
                {comments.map(comment => (
                  <div key={comment.id} className="bg-slate-800 rounded p-2 text-sm">
                    <p className="text-white">{comment.text}</p>
                    <span className="text-slate-500 text-xs">{comment.timestamp}</span>
                  </div>
                ))}
                {comments.length === 0 && (
                  <p className="text-slate-500 text-sm text-center py-4">
                    Add instructions for AI!
                  </p>
                )}
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={newComment}
                  onChange={e => setNewComment(e.target.value)}
                  onKeyPress={e => e.key === 'Enter' && addComment()}
                  placeholder="e.g., Make button red"
                  className="flex-1 px-3 py-2 bg-slate-800 border border-slate-600 rounded text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  onClick={addComment}
                  className="px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded"
                >
                  Add
                </button>
              </div>

              <div className="mt-3 pt-3 border-t border-slate-700">
                <p className="text-slate-400 text-xs mb-2">Examples:</p>
                <div className="flex flex-wrap gap-1">
                  {['Make text red', 'Add shadow', 'Bigger font', 'Round corners'].map(example => (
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
        </div>
      )}

      <div className={editMode ? 'pointer-events-none' : ''}>
        {children}
      </div>
    </div>
  )
}
