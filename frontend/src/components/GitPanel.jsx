import { useState, useEffect } from 'react'
import { GitBranch, GitCommit, RefreshCw, Plus, Check, X, Upload, Download, Loader2, History, FileText } from 'lucide-react'

export default function GitPanel() {
  const [status, setStatus] = useState(null)
  const [branches, setBranches] = useState([])
  const [commits, setCommits] = useState([])
  const [loading, setLoading] = useState(true)
  const [committing, setCommitting] = useState(false)
  const [commitMessage, setCommitMessage] = useState('')
  const [tab, setTab] = useState('status')

  const getAuthHeaders = () => {
    const token = localStorage.getItem('goax_token')
    return token ? { 'Authorization': `Bearer ${token}` } : {}
  }

  const fetchGitData = async () => {
    setLoading(true)
    try {
      const [statusRes, branchRes, logRes] = await Promise.all([
        fetch('http://35.212.62.247:8000/api/git/repo-status', { headers: getAuthHeaders() }),
        fetch('http://35.212.62.247:8000/api/git/branches', { headers: getAuthHeaders() }),
        fetch('http://35.212.62.247:8000/api/git/log', { headers: getAuthHeaders() })
      ])
      
      if (statusRes.ok) setStatus(await statusRes.json())
      if (branchRes.ok) setBranches((await branchRes.json()).branches || [])
      if (logRes.ok) setCommits((await logRes.json()).commits || [])
    } catch (err) {
      console.error('Git fetch error:', err)
    }
    setLoading(false)
  }

  useEffect(() => {
    fetchGitData()
  }, [])

  const handleCommit = async () => {
    if (!commitMessage.trim()) return
    setCommitting(true)
    try {
      await fetch('http://35.212.62.247:8000/api/git/add-all', { 
        method: 'POST', 
        headers: getAuthHeaders() 
      })
      const res = await fetch('http://35.212.62.247:8000/api/git/commit', {
        method: 'POST',
        headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: commitMessage })
      })
      if (res.ok) {
        setCommitMessage('')
        fetchGitData()
      }
    } catch (err) {
      console.error('Commit error:', err)
    }
    setCommitting(false)
  }

  const handlePush = async () => {
    try {
      await fetch('http://35.212.62.247:8000/api/git/push', { 
        method: 'POST', 
        headers: getAuthHeaders() 
      })
      fetchGitData()
    } catch (err) {
      console.error('Push error:', err)
    }
  }

  const handlePull = async () => {
    try {
      await fetch('http://35.212.62.247:8000/api/git/pull', { 
        method: 'POST', 
        headers: getAuthHeaders() 
      })
      fetchGitData()
    } catch (err) {
      console.error('Pull error:', err)
    }
  }

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        <Loader2 className="w-8 h-8 animate-spin text-purple-400" />
      </div>
    )
  }

  return (
    <div className="h-full overflow-y-auto bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-8">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <GitBranch className="w-8 h-8 text-orange-400" />
            <div>
              <h1 className="text-2xl font-bold text-white">Git</h1>
              <p className="text-sm text-slate-400">
                Branch: <span className="text-orange-400">{status?.branch || 'main'}</span>
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={handlePull} className="flex items-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg">
              <Download className="w-4 h-4" /> Pull
            </button>
            <button onClick={handlePush} className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg">
              <Upload className="w-4 h-4" /> Push
            </button>
            <button onClick={fetchGitData} className="p-2 hover:bg-slate-700 rounded-lg">
              <RefreshCw className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          {['status', 'commits', 'branches'].map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-2 rounded-lg font-medium capitalize ${
                tab === t ? 'bg-purple-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Status Tab */}
        {tab === 'status' && (
          <div className="space-y-6">
            {/* Commit Box */}
            <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
              <h3 className="font-semibold mb-4 flex items-center gap-2">
                <GitCommit className="w-5 h-5 text-green-400" /> New Commit
              </h3>
              <textarea
                value={commitMessage}
                onChange={(e) => setCommitMessage(e.target.value)}
                placeholder="Commit message..."
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 mb-3 h-24 resize-none"
              />
              <button
                onClick={handleCommit}
                disabled={committing || !commitMessage.trim()}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-500 disabled:opacity-50 rounded-lg"
              >
                {committing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                Commit All Changes
              </button>
            </div>

            {/* Changed Files */}
            <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
              <h3 className="font-semibold mb-4 flex items-center gap-2">
                <FileText className="w-5 h-5 text-yellow-400" /> 
                Changed Files ({status?.changed_files?.length || 0})
              </h3>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {status?.changed_files?.length ? (
                  status.changed_files.map((file, i) => (
                    <div key={i} className="flex items-center gap-3 p-2 bg-slate-900 rounded">
                      <span className={`px-2 py-0.5 text-xs rounded ${
                        file.status === 'M' ? 'bg-yellow-500/20 text-yellow-400' :
                        file.status === 'A' ? 'bg-green-500/20 text-green-400' :
                        file.status === 'D' ? 'bg-red-500/20 text-red-400' :
                        'bg-slate-700 text-slate-400'
                      }`}>
                        {file.status}
                      </span>
                      <span className="text-sm truncate">{file.path}</span>
                    </div>
                  ))
                ) : (
                  <p className="text-slate-400 text-center py-4">No changes</p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Commits Tab */}
        {tab === 'commits' && (
          <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <History className="w-5 h-5 text-purple-400" /> Recent Commits
            </h3>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {commits.length ? commits.map((c, i) => (
                <div key={i} className="p-3 bg-slate-900 rounded-lg">
                  <div className="flex items-start justify-between">
                    <p className="font-medium">{c.message}</p>
                    <span className="text-xs text-slate-500 font-mono">{c.hash?.slice(0, 7)}</span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">{c.author} • {c.date}</p>
                </div>
              )) : (
                <p className="text-slate-400 text-center py-4">No commits yet</p>
              )}
            </div>
          </div>
        )}

        {/* Branches Tab */}
        {tab === 'branches' && (
          <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <GitBranch className="w-5 h-5 text-orange-400" /> Branches
            </h3>
            <div className="space-y-2">
              {branches.length ? branches.map((b, i) => (
                <div key={i} className={`p-3 rounded-lg flex items-center gap-3 ${
                  b.current ? 'bg-orange-500/20 border border-orange-500/50' : 'bg-slate-900'
                }`}>
                  <GitBranch className={`w-4 h-4 ${b.current ? 'text-orange-400' : 'text-slate-500'}`} />
                  <span>{b.name}</span>
                  {b.current && <span className="text-xs bg-orange-500 px-2 py-0.5 rounded">current</span>}
                </div>
              )) : (
                <p className="text-slate-400 text-center py-4">No branches found</p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
