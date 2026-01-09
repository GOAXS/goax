import { useState, useEffect } from 'react'
import { Briefcase, CheckCircle, AlertCircle, ChevronDown, ChevronUp, X } from 'lucide-react'

const getAuthHeaders = () => {
  const token = localStorage.getItem('goax_token')
  return token ? { 'Authorization': 'Bearer ' + token } : {}
}

export default function ContextManager({ projectId, onContextUpdate }) {
  const [context, setContext] = useState(null)
  const [isExpanded, setIsExpanded] = useState(false)
  const [loading, setLoading] = useState(false)

  // Load context on mount and when projectId changes
  useEffect(() => {
    if (projectId) {
      loadContext()
    }
  }, [projectId])

  const loadContext = async () => {
    try {
      const res = await fetch(`http://35.212.62.247:8000/api/context/${projectId}`)
      const data = await res.json()
      if (data.status === 'success' && data.context) {
        setContext(data.context)
        if (onContextUpdate) onContextUpdate(data.context)
      }
    } catch (err) {
      console.error('Failed to load context:', err)
    }
  }

  const saveContext = async (updates) => {
    setLoading(true)
    try {
      const updatedContext = { ...context, ...updates, project_id: projectId }
      const res = await fetch('http://35.212.62.247:8000/api/context/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedContext)
      })
      const data = await res.json()
      if (data.status === 'success') {
        setContext(updatedContext)
        if (onContextUpdate) onContextUpdate(updatedContext)
      }
    } catch (err) {
      console.error('Failed to save context:', err)
    }
    setLoading(false)
  }

  const clearContext = async () => {
    if (!confirm('Clear current task context?')) return
    try {
      await fetch(`http://35.212.62.247:8000/api/context/${projectId}`, { method: 'DELETE' })
      setContext(null)
      if (onContextUpdate) onContextUpdate(null)
    } catch (err) {
      console.error('Failed to clear context:', err)
    }
  }

  if (!context) {
    return (
      <div className="bg-slate-800 border border-slate-700 rounded-lg px-4 py-3">
        <div className="flex items-center gap-2 text-slate-400 text-sm">
          <Briefcase className="w-4 h-4" />
          <span>No active task</span>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-slate-900 border border-slate-700 rounded-lg shadow-xl">
      {/* Header */}
      <div
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex items-center justify-between p-3 cursor-pointer hover:bg-slate-800 transition-colors"
      >
        <div className="flex items-center gap-2">
          <Briefcase className="w-5 h-5 text-purple-400" />
          <div className="flex-1">
            <div className="text-sm font-semibold text-white">Current Task</div>
            <div className="text-xs text-slate-400 truncate max-w-[200px]">
              {context.current_task || 'No task set'}
            </div>
          </div>
        </div>
        {isExpanded ? <ChevronDown className="w-4 h-4 text-slate-400" /> : <ChevronUp className="w-4 h-4 text-slate-400" />}
      </div>

      {/* Expanded Content */}
      {isExpanded && (
        <div className="border-t border-slate-700 p-4 space-y-3">
          {/* Task Description */}
          {context.task_description && (
            <div>
              <div className="text-xs text-slate-500 mb-1">Description</div>
              <div className="text-sm text-slate-300">{context.task_description}</div>
            </div>
          )}

          {/* Modified Files */}
          {context.modified_files && context.modified_files.length > 0 && (
            <div>
              <div className="text-xs text-slate-500 mb-1">Modified Files</div>
              <div className="space-y-1">
                {context.modified_files.slice(0, 3).map((file, i) => (
                  <div key={i} className="text-xs text-blue-400 font-mono">{file}</div>
                ))}
                {context.modified_files.length > 3 && (
                  <div className="text-xs text-slate-500">+{context.modified_files.length - 3} more</div>
                )}
              </div>
            </div>
          )}

          {/* Next Steps */}
          {context.next_steps && context.next_steps.length > 0 && (
            <div>
              <div className="text-xs text-slate-500 mb-1">Next Steps</div>
              <div className="space-y-1">
                {context.next_steps.map((step, i) => (
                  <div key={i} className="flex items-start gap-2 text-sm text-slate-300">
                    <CheckCircle className="w-3 h-3 text-green-400 mt-0.5 flex-shrink-0" />
                    <span>{step}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Blockers */}
          {context.blockers && context.blockers.length > 0 && (
            <div>
              <div className="text-xs text-slate-500 mb-1">Blockers</div>
              <div className="space-y-1">
                {context.blockers.map((blocker, i) => (
                  <div key={i} className="flex items-start gap-2 text-sm text-red-400">
                    <AlertCircle className="w-3 h-3 mt-0.5 flex-shrink-0" />
                    <span>{blocker}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-2 pt-2 border-t border-slate-700">
            <button
              onClick={clearContext}
              className="flex-1 px-3 py-1.5 bg-red-900/20 hover:bg-red-900/30 text-red-400 text-xs rounded transition-colors"
            >
              Clear Task
            </button>
            <button
              onClick={() => {
                const task = prompt('Update task name:', context.current_task)
                if (task) saveContext({ current_task: task })
              }}
              className="flex-1 px-3 py-1.5 bg-blue-900/20 hover:bg-blue-900/30 text-blue-400 text-xs rounded transition-colors"
            >
              Edit Task
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
