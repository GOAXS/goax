/**
 * GOAX Sandbox Component
 * ======================
 * Shows sandbox status and provides publish/discard controls.
 * Can be used as sidebar modal.
 */

import { useState, useEffect } from 'react'
import { Box, X, Shield, Upload, Trash2, RefreshCw } from 'lucide-react'

const SandboxBadge = ({ projectId, onPublish, onDiscard, isModal = false, onClose }) => {
  const [status, setStatus] = useState(null)
  const [loading, setLoading] = useState(true)
  const [publishing, setPublishing] = useState(false)
  const [diff, setDiff] = useState(null)

  const getAuthHeaders = () => {
    const token = localStorage.getItem('goax_token')
    return token ? { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' } : {}
  }

  // Fetch sandbox status
  const fetchStatus = async () => {
    setLoading(true)
    
    if (!projectId || typeof projectId !== 'number') {
      setStatus(null)
      setLoading(false)
      return
    }

    try {
      const response = await fetch(`/api/sandbox/status?project_id=${projectId}`, {
        headers: getAuthHeaders()
      })
      const data = await response.json()
      setStatus(data)
      
      // Also fetch diff if there are changes
      if (data?.sandbox_id) {
        fetchDiff(data.sandbox_id)
      }
    } catch (error) {
      console.error('Failed to fetch sandbox status:', error)
    }
    setLoading(false)
  }

  // Fetch diff
  const fetchDiff = async (sandboxId) => {
    try {
      const response = await fetch(`/api/sandbox/${sandboxId}/diff`, {
        headers: getAuthHeaders()
      })
      const data = await response.json()
      setDiff(data.diff)
    } catch (error) {
      console.error('Failed to fetch diff:', error)
    }
  }

  useEffect(() => {
    fetchStatus()
  }, [projectId])

  // Handle publish
  const handlePublish = async () => {
    if (!status?.sandbox_id) return

    if (!confirm('Are you sure you want to publish these changes to your live site?')) {
      return
    }

    setPublishing(true)
    try {
      const response = await fetch(`/api/sandbox/${status.sandbox_id}/publish`, {
        method: 'POST',
        headers: getAuthHeaders()
      })
      const data = await response.json()

      if (data.success) {
        alert('🎉 Published successfully! Your changes are now live.')
        fetchStatus()
        onPublish?.()
      } else {
        alert(`❌ Publish failed: ${data.error || data.message}`)
      }
    } catch (error) {
      alert('❌ Publish failed: ' + error.message)
    }
    setPublishing(false)
  }

  // Handle discard
  const handleDiscard = async () => {
    if (!status?.sandbox_id) return

    if (!confirm('Are you sure you want to discard ALL changes? This cannot be undone.')) {
      return
    }

    try {
      const response = await fetch(`/api/sandbox/${status.sandbox_id}/discard`, {
        method: 'POST',
        headers: getAuthHeaders()
      })
      const data = await response.json()

      if (data.success) {
        alert('Changes discarded. Your original files are unchanged.')
        fetchStatus()
        onDiscard?.()
      } else {
        alert(`Failed to discard: ${data.error}`)
      }
    } catch (error) {
      alert('Failed to discard: ' + error.message)
    }
  }

  const changesCount = status?.changes_count || 0
  const hasProject = projectId && typeof projectId === 'number'

  // Modal view
  if (isModal) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-slate-900 rounded-xl shadow-2xl w-full max-w-2xl max-h-[80vh] overflow-hidden border border-slate-700">
          {/* Header */}
          <div className="px-6 py-4 border-b border-slate-700 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg ${changesCount > 0 ? 'bg-yellow-500/20' : 'bg-green-500/20'}`}>
                <Box className={`w-6 h-6 ${changesCount > 0 ? 'text-yellow-400' : 'text-green-400'}`} />
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">Sandbox</h2>
                <p className="text-slate-400 text-sm">Protected editing environment</p>
              </div>
            </div>
            <button 
              onClick={onClose}
              className="p-2 hover:bg-slate-800 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-slate-400" />
            </button>
          </div>

          {/* Content */}
          <div className="p-6 overflow-y-auto max-h-[60vh]">
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <RefreshCw className="w-8 h-8 text-slate-500 animate-spin" />
              </div>
            ) : !hasProject ? (
              <div className="text-center py-12">
                <Box className="w-16 h-16 text-slate-600 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-slate-300 mb-2">No Project Selected</h3>
                <p className="text-slate-500">Select or import a project to use the sandbox.</p>
              </div>
            ) : (
              <>
                {/* Status Card */}
                <div className={`rounded-lg p-4 mb-6 border ${changesCount > 0 ? 'bg-yellow-500/10 border-yellow-500/30' : 'bg-green-500/10 border-green-500/30'}`}>
                  <div className="flex items-center gap-3 mb-3">
                    <Shield className={`w-5 h-5 ${changesCount > 0 ? 'text-yellow-400' : 'text-green-400'}`} />
                    <span className={`font-medium ${changesCount > 0 ? 'text-yellow-400' : 'text-green-400'}`}>
                      {changesCount > 0 ? `${changesCount} Pending Changes` : 'All Changes Saved'}
                    </span>
                  </div>
                  <p className="text-slate-400 text-sm">
                    Your original files are protected. All edits are stored in a sandbox until you publish.
                  </p>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="bg-slate-800 rounded-lg p-4">
                    <div className="text-slate-400 text-sm mb-1">Status</div>
                    <div className="text-white font-medium flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${status?.has_sandbox ? 'bg-green-400' : 'bg-slate-500'}`}></span>
                      {status?.has_sandbox ? 'Active' : 'Not Started'}
                    </div>
                  </div>
                  <div className="bg-slate-800 rounded-lg p-4">
                    <div className="text-slate-400 text-sm mb-1">Changes</div>
                    <div className="text-white font-medium">{changesCount} pending</div>
                  </div>
                </div>

                {/* Changes Summary */}
                {status?.changes_summary && changesCount > 0 && (
                  <div className="mb-6">
                    <h3 className="text-sm font-medium text-slate-300 mb-3">Changes Summary</h3>
                    <div className="flex gap-4">
                      {status.changes_summary.created > 0 && (
                        <div className="flex items-center gap-2 text-green-400 text-sm">
                          <span>+{status.changes_summary.created}</span>
                          <span className="text-slate-500">created</span>
                        </div>
                      )}
                      {status.changes_summary.modified > 0 && (
                        <div className="flex items-center gap-2 text-yellow-400 text-sm">
                          <span>~{status.changes_summary.modified}</span>
                          <span className="text-slate-500">modified</span>
                        </div>
                      )}
                      {status.changes_summary.deleted > 0 && (
                        <div className="flex items-center gap-2 text-red-400 text-sm">
                          <span>-{status.changes_summary.deleted}</span>
                          <span className="text-slate-500">deleted</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Files Changed */}
                {diff && changesCount > 0 && (
                  <div className="mb-6">
                    <h3 className="text-sm font-medium text-slate-300 mb-3">Files Changed</h3>
                    <div className="bg-slate-950 rounded-lg p-4 font-mono text-sm max-h-48 overflow-y-auto">
                      {diff.files_added?.map(f => (
                        <div key={f} className="text-green-400">+ {f}</div>
                      ))}
                      {diff.files_modified?.map(f => (
                        <div key={f} className="text-yellow-400">~ {f}</div>
                      ))}
                      {diff.files_deleted?.map(f => (
                        <div key={f} className="text-red-400">- {f}</div>
                      ))}
                      {(!diff.files_added?.length && !diff.files_modified?.length && !diff.files_deleted?.length) && (
                        <div className="text-slate-500">No file changes detected</div>
                      )}
                    </div>
                  </div>
                )}

                {/* No Changes State */}
                {changesCount === 0 && status?.has_sandbox && (
                  <div className="text-center py-8 text-slate-500">
                    <Shield className="w-12 h-12 mx-auto mb-3 text-slate-600" />
                    <p>No pending changes. Your sandbox is ready for editing.</p>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Footer Actions */}
          {hasProject && !loading && (
            <div className="px-6 py-4 border-t border-slate-700 flex items-center justify-between">
              <button
                onClick={handleDiscard}
                disabled={changesCount === 0}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
                  changesCount === 0 
                    ? 'bg-slate-800 text-slate-600 cursor-not-allowed' 
                    : 'bg-red-500/20 text-red-400 hover:bg-red-500/30'
                }`}
              >
                <Trash2 className="w-4 h-4" />
                Discard
              </button>

              <div className="flex gap-3">
                <button
                  onClick={fetchStatus}
                  className="flex items-center gap-2 px-4 py-2 text-slate-400 hover:text-white transition-colors"
                >
                  <RefreshCw className="w-4 h-4" />
                  Refresh
                </button>
                <button
                  onClick={handlePublish}
                  disabled={changesCount === 0 || publishing}
                  className={`flex items-center gap-2 px-6 py-2 rounded-lg font-medium transition-colors ${
                    changesCount === 0 
                      ? 'bg-slate-800 text-slate-600 cursor-not-allowed' 
                      : 'bg-green-500 text-white hover:bg-green-600'
                  }`}
                >
                  <Upload className="w-4 h-4" />
                  {publishing ? 'Publishing...' : 'Publish'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    )
  }

  // Inline badge (not used anymore but kept for flexibility)
  return null
}

export default SandboxBadge
