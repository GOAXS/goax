/**
 * GOAX Sandbox Panel - Original Keeper
 * =====================================
 * Stores original imported files (read-only forever)
 * User can view original and restore if needed
 */

import { useState, useEffect } from 'react'
import { Box, Shield, RotateCcw, Eye, FolderOpen, Clock, Server, Lock, AlertTriangle, FileCode, Folder } from 'lucide-react'

export default function SandboxPanel({ projectId }) {
  const [originals, setOriginals] = useState([])
  const [selectedOriginal, setSelectedOriginal] = useState(null)
  const [fileTree, setFileTree] = useState(null)
  const [loading, setLoading] = useState(true)
  const [restoring, setRestoring] = useState(false)
  const [viewMode, setViewMode] = useState('list') // list, files, preview

  const getAuthHeaders = () => {
    const token = localStorage.getItem('goax_token')
    return token ? { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' } : {}
  }

  const fetchOriginals = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/sandbox/originals', {
        headers: getAuthHeaders()
      })
      const data = await response.json()
      setOriginals(data.originals || [])
    } catch (error) {
      console.error('Failed to fetch originals:', error)
    }
    setLoading(false)
  }

  useEffect(() => {
    fetchOriginals()
  }, [])

  const handleRestore = async (originalId) => {
    if (!confirm(
      '⚠️ WARNING: This will reset your project to the original import!\n\n' +
      'All changes since import will be LOST.\n' +
      'Guardian snapshots will still be available.\n\n' +
      'Are you absolutely sure?'
    )) return

    // Double confirm
    if (!confirm('This is your LAST CHANCE to cancel.\n\nProceed with restore?')) return

    setRestoring(true)
    try {
      const response = await fetch(`/api/sandbox/originals/${originalId}/restore`, {
        method: 'POST',
        headers: getAuthHeaders()
      })
      const data = await response.json()
      
      if (data.success) {
        alert('✅ Project restored to original import!')
      } else {
        alert(`❌ Restore failed: ${data.error}`)
      }
    } catch (error) {
      alert('❌ Restore failed: ' + error.message)
    }
    setRestoring(false)
  }

  const formatDate = (dateStr) => {
    if (!dateStr) return 'Unknown'
    const date = new Date(dateStr)
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  return (
    <div className="h-full bg-slate-950 overflow-auto">
      {/* Header */}
      <div className="border-b border-slate-800 px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-blue-500/20">
            <Box className="w-6 h-6 text-blue-400" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">Original Imports</h1>
            <p className="text-slate-400 text-sm">Your safety net - untouched original files</p>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : originals.length === 0 ? (
          /* No Imports Yet */
          <div className="max-w-2xl mx-auto">
            <div className="text-center py-16">
              <div className="w-24 h-24 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-6">
                <FolderOpen className="w-12 h-12 text-slate-600" />
              </div>
              <h2 className="text-2xl font-bold text-white mb-3">No Imports Yet</h2>
              <p className="text-slate-400 mb-8 max-w-md mx-auto">
                When you import a project from Shopify, Wix, or other platforms, 
                the original files will be safely stored here as a backup.
              </p>
              
              <div className="bg-slate-900 rounded-xl p-6 border border-slate-800 text-left">
                <h3 className="text-white font-medium mb-4 flex items-center gap-2">
                  <Shield className="w-5 h-5 text-green-400" />
                  How It Works
                </h3>
                <div className="space-y-4 text-sm">
                  <div className="flex gap-3">
                    <div className="w-6 h-6 rounded-full bg-blue-500/20 flex items-center justify-center flex-shrink-0">
                      <span className="text-blue-400 text-xs font-bold">1</span>
                    </div>
                    <p className="text-slate-400">
                      <span className="text-slate-200">Import your project</span> - Click "Import Project" to connect your Shopify, Wix, or other platform
                    </p>
                  </div>
                  <div className="flex gap-3">
                    <div className="w-6 h-6 rounded-full bg-blue-500/20 flex items-center justify-center flex-shrink-0">
                      <span className="text-blue-400 text-xs font-bold">2</span>
                    </div>
                    <p className="text-slate-400">
                      <span className="text-slate-200">Original saved here</span> - A read-only copy is stored in this vault, untouchable forever
                    </p>
                  </div>
                  <div className="flex gap-3">
                    <div className="w-6 h-6 rounded-full bg-blue-500/20 flex items-center justify-center flex-shrink-0">
                      <span className="text-blue-400 text-xs font-bold">3</span>
                    </div>
                    <p className="text-slate-400">
                      <span className="text-slate-200">Work on the copy</span> - AI and you edit the working copy, original stays safe
                    </p>
                  </div>
                  <div className="flex gap-3">
                    <div className="w-6 h-6 rounded-full bg-blue-500/20 flex items-center justify-center flex-shrink-0">
                      <span className="text-blue-400 text-xs font-bold">4</span>
                    </div>
                    <p className="text-slate-400">
                      <span className="text-slate-200">Restore anytime</span> - If everything breaks, you can always come back to day one
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-8 bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <Lock className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-0.5" />
                  <div className="text-left">
                    <p className="text-yellow-400 font-medium">Read-Only Vault</p>
                    <p className="text-yellow-400/70 text-sm">
                      No one can edit these files - not you, not AI, not anyone. 
                      This is your emergency restore point.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Has Imports */
          <div className="max-w-4xl mx-auto space-y-6">
            {/* Info Banner */}
            <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-4">
              <div className="flex items-start gap-3">
                <Shield className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-blue-400 font-medium">Protected Original Files</p>
                  <p className="text-blue-400/70 text-sm">
                    These are your original imports, stored read-only. Use "Restore" only as a last resort 
                    - try Guardian snapshots first for recent changes.
                  </p>
                </div>
              </div>
            </div>

            {/* Originals List */}
            <div className="space-y-4">
              {originals.map((original) => (
                <div 
                  key={original.id}
                  className="bg-slate-900 rounded-xl border border-slate-800 overflow-hidden"
                >
                  {/* Original Header */}
                  <div className="px-6 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="p-3 rounded-lg bg-slate-800">
                        <Server className="w-6 h-6 text-slate-400" />
                      </div>
                      <div>
                        <h3 className="text-white font-medium">{original.project_name || 'Imported Project'}</h3>
                        <div className="flex items-center gap-4 text-sm text-slate-500 mt-1">
                          <span className="flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            {formatDate(original.created_at)}
                          </span>
                          {original.source_type && (
                            <span className="px-2 py-0.5 bg-slate-800 rounded text-xs">
                              {original.source_type}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => setSelectedOriginal(selectedOriginal === original.id ? null : original.id)}
                        className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg transition-colors"
                      >
                        <Eye className="w-4 h-4" />
                        View Files
                      </button>
                      <button
                        onClick={() => handleRestore(original.id)}
                        disabled={restoring}
                        className="flex items-center gap-2 px-4 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg transition-colors"
                      >
                        <RotateCcw className="w-4 h-4" />
                        {restoring ? 'Restoring...' : 'Restore'}
                      </button>
                    </div>
                  </div>

                  {/* Expanded File View */}
                  {selectedOriginal === original.id && (
                    <div className="border-t border-slate-800 px-6 py-4 bg-slate-950">
                      <div className="flex items-center gap-2 mb-4">
                        <Lock className="w-4 h-4 text-yellow-400" />
                        <span className="text-yellow-400 text-sm">Read-only - These files cannot be edited</span>
                      </div>
                      <div className="bg-slate-900 rounded-lg p-4 font-mono text-sm max-h-64 overflow-y-auto">
                        {original.files ? (
                          original.files.map((file, i) => (
                            <div key={i} className="flex items-center gap-2 py-1 text-slate-400 hover:text-slate-200">
                              {file.type === 'folder' ? (
                                <Folder className="w-4 h-4 text-blue-400" />
                              ) : (
                                <FileCode className="w-4 h-4 text-slate-500" />
                              )}
                              {file.path}
                            </div>
                          ))
                        ) : (
                          <p className="text-slate-500">Loading files...</p>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Warning Footer */}
                  <div className="px-6 py-3 bg-slate-800/50 border-t border-slate-800">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <AlertTriangle className="w-4 h-4" />
                      <span>Restoring will overwrite all current project files. Guardian snapshots will remain available.</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Recovery Order Info */}
            <div className="bg-slate-900 rounded-xl p-6 border border-slate-800">
              <h3 className="text-white font-medium mb-4">Recovery Order (If Something Breaks)</h3>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-green-500/20 flex items-center justify-center">
                    <span className="text-green-400 font-bold">1</span>
                  </div>
                  <div>
                    <p className="text-white">Guardian Snapshots</p>
                    <p className="text-slate-500 text-sm">Try this first - quick rollback to recent versions</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-yellow-500/20 flex items-center justify-center">
                    <span className="text-yellow-400 font-bold">2</span>
                  </div>
                  <div>
                    <p className="text-white">Original Import (This Page)</p>
                    <p className="text-slate-500 text-sm">Last resort - resets to day one, loses all changes</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
