import { useState, useEffect } from 'react'
import { Shield, Activity, AlertTriangle, Clock, Camera, RefreshCw, CheckCircle, XCircle, Eye, FileWarning, Bug, Zap, Database } from 'lucide-react'

const API_URL = 'http://35.212.62.247:8000'

export default function GuardianDashboard() {
  const [dashboard, setDashboard] = useState(null)
  const [browserTests, setBrowserTests] = useState(null)
  const [learnedMistakes, setLearnedMistakes] = useState(null)
  const [deploymentErrors, setDeploymentErrors] = useState(null)
  const [preDeployResults, setPreDeployResults] = useState(null)
  const [fileWatcher, setFileWatcher] = useState(null)
  const [disconnected, setDisconnected] = useState(null)
  const [loading, setLoading] = useState(true)
  const [testRunning, setTestRunning] = useState(false)

  const fetchDashboard = async () => {
    try {
      const res = await fetch(`${API_URL}/api/guardian-proxy/dashboard`)
      setDashboard(await res.json())
    } catch (err) {
      console.error('Dashboard error:', err)
    }
  }

  const fetchBrowserTests = async () => {
    try {
      const res = await fetch(`${API_URL}/api/guardian-proxy/browser-tests`)
      setBrowserTests(await res.json())
    } catch (err) {
      console.error('Browser test error:', err)
    }
  }

  const fetchLearnedMistakes = async () => {
    try {
      const res = await fetch(`${API_URL}/api/guardian-proxy/learned-mistakes`)
      setLearnedMistakes(await res.json())
    } catch (err) {
      console.error('Learned mistakes error:', err)
    }
  }

  const fetchDeploymentErrors = async () => {
    try {
      const res = await fetch('http://35.212.62.247:8000/api/guardian-proxy/test/known-errors')
      setDeploymentErrors(await res.json())
    } catch (err) {
      console.error('Deployment errors error:', err)
    }
  }

  const runPreDeployTest = async () => {
    try {
      const res = await fetch('http://35.212.62.247:8000/api/guardian-proxy/test/pre-deploy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ project_path: '/home/appdev/claudebuild' })
      })
      setPreDeployResults(await res.json())
    } catch (err) {
      console.error('Pre-deploy test error:', err)
    }
  }

  const fetchFileWatcher = async () => {
    try {
      const res = await fetch(`${API_URL}/api/guardian-proxy/file-changes`)
      setFileWatcher(await res.json())
    } catch (err) {
      console.error('File watcher error:', err)
    }
  }

  const fetchDisconnected = async () => {
    try {
      const res = await fetch(`${API_URL}/api/guardian-proxy/disconnected-features`)
      setDisconnected(await res.json())
    } catch (err) {
      console.error('Disconnected features error:', err)
    }
  }

  const createSnapshot = async () => {
    try {
      const res = await fetch(`${API_URL}/api/guardian-proxy/snapshot`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: 'manual-' + Date.now(), description: 'Manual snapshot from dashboard' })
      })
      const data = await res.json()
      alert(`Snapshot created: ${data.name}`)
      fetchDashboard()
    } catch (err) {
      alert('Snapshot failed')
    }
  }

  const runBrowserTests = async () => {
    setTestRunning(true)
    try {
      const res = await fetch(`${API_URL}/api/guardian-proxy/browser-tests`)
      setBrowserTests(await res.json())
    } catch (err) {
      console.error('Test error:', err)
    }
    setTestRunning(false)
  }

  const refreshAll = async () => {
    setLoading(true)
    await Promise.all([
      fetchDashboard(),
      fetchBrowserTests(),
      fetchLearnedMistakes(),
      fetchDeploymentErrors(),
      fetchFileWatcher(),
      fetchDisconnected(),
      runPreDeployTest()
    ])
    setLoading(false)
  }

  useEffect(() => {
    refreshAll()
    const interval = setInterval(refreshAll, 30000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="p-6 space-y-6 bg-slate-950 min-h-screen overflow-y-auto pb-20">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-3">
          <Shield className="w-8 h-8 text-blue-400" />
          <h1 className="text-2xl font-bold text-white">Guardian Dashboard</h1>
          {fileWatcher?.watching && (
            <span className="px-2 py-1 bg-green-500/20 text-green-400 rounded text-xs flex items-center gap-1">
              <Eye className="w-3 h-3" /> Watching Files
            </span>
          )}
        </div>
        <div className="flex gap-2">
          <button onClick={refreshAll} className="px-3 py-2 bg-slate-700 rounded hover:bg-slate-600 text-white text-sm flex items-center gap-2">
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} /> Refresh
          </button>
          <button onClick={createSnapshot} className="px-3 py-2 bg-blue-600 rounded hover:bg-blue-500 text-white text-sm">
            Create Snapshot
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        <div className="bg-slate-800 rounded-lg p-4">
          <div className="text-slate-400 text-sm">Files Monitored</div>
          <div className="text-2xl font-bold text-white">{dashboard?.file_stats?.total || 0}</div>
        </div>
        <div className="bg-slate-800 rounded-lg p-4">
          <div className="text-slate-400 text-sm">Broken Files</div>
          <div className={`text-2xl font-bold ${dashboard?.file_stats?.broken > 0 ? 'text-red-400' : 'text-green-400'}`}>
            {dashboard?.file_stats?.broken || 0}
          </div>
        </div>
        <div className="bg-slate-800 rounded-lg p-4">
          <div className="text-slate-400 text-sm">API Health</div>
          <div className="text-2xl font-bold text-green-400">
            {dashboard?.health?.filter(h => h.status === 'up' || h.status === 'passed').length || 0}/{dashboard?.health?.length || 0}
          </div>
        </div>
        <div className="bg-slate-800 rounded-lg p-4">
          <div className="text-slate-400 text-sm">Learned Mistakes</div>
          <div className="text-2xl font-bold text-yellow-400">{learnedMistakes?.total || 0}</div>
        </div>
        <div className="bg-slate-800 rounded-lg p-4">
          <div className="text-slate-400 text-sm">Deploy Patterns</div>
          <div className="text-2xl font-bold text-purple-400">{deploymentErrors?.total || 0}</div>
        </div>
        <div className="bg-slate-800 rounded-lg p-4">
          <div className="text-slate-400 text-sm">Disconnected</div>
          <div className={`text-2xl font-bold ${disconnected?.high_priority > 0 ? 'text-orange-400' : 'text-green-400'}`}>
            {disconnected?.total_disconnected || 0}
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Pre-Deploy Test Results */}
        <div className="bg-slate-800 rounded-lg p-4">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-white flex items-center gap-2">
              <Zap className="w-5 h-5 text-yellow-400" />Pre-Deploy Test
            </h2>
            <button onClick={runPreDeployTest} className="px-2 py-1 bg-yellow-600 rounded text-xs hover:bg-yellow-500 text-white">
              Run Test
            </button>
          </div>
          {preDeployResults ? (
            <div>
              <div className={`text-lg font-bold mb-2 ${preDeployResults.status === 'pass' ? 'text-green-400' : 'text-red-400'}`}>
                {preDeployResults.status === 'pass' ? '✅ All Tests Passed' : '❌ Issues Found'}
              </div>
              {preDeployResults.errors?.length > 0 && (
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {preDeployResults.errors.slice(0, 10).map((err, i) => (
                    <div key={i} className="text-sm bg-red-500/10 border border-red-500/30 rounded p-2">
                      <div className="text-red-400">{err.message}</div>
                      <div className="text-slate-400 text-xs mt-1">Fix: {err.fix}</div>
                    </div>
                  ))}
                </div>
              )}
              {preDeployResults.warnings?.length > 0 && (
                <div className="mt-2 space-y-1">
                  {preDeployResults.warnings.map((w, i) => (
                    <div key={i} className="text-xs text-yellow-400">⚠️ {w.message}</div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="text-slate-400">Click "Run Test" to check deployment readiness</div>
          )}
        </div>

        {/* Learned Mistakes */}
        <div className="bg-slate-800 rounded-lg p-4">
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Bug className="w-5 h-5 text-red-400" />Learned Mistakes (Claude Avoids)
          </h2>
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {learnedMistakes?.mistakes?.map((m, i) => (
              <div key={i} className="text-sm bg-slate-700 rounded p-2">
                <div className="flex justify-between">
                  <span className="text-red-400 font-mono">❌ {m.pattern}</span>
                  <span className="text-slate-500 text-xs">×{m.count}</span>
                </div>
                <div className="text-green-400 font-mono text-xs mt-1">✅ {m.fix}</div>
              </div>
            ))}
            {!learnedMistakes?.mistakes?.length && (
              <div className="text-slate-400">No learned mistakes yet</div>
            )}
          </div>
        </div>

        {/* Browser Tests */}
        <div className="bg-slate-800 rounded-lg p-4">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-white flex items-center gap-2">
              <Camera className="w-5 h-5 text-blue-400" />Browser Tests
            </h2>
            <button onClick={runBrowserTests} disabled={testRunning} className="px-2 py-1 bg-blue-600 rounded text-xs hover:bg-blue-500 disabled:opacity-50 text-white">
              {testRunning ? 'Running...' : 'Run Tests'}
            </button>
          </div>
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {browserTests?.results?.map((t, i) => (
              <div key={i} className="flex items-center justify-between text-sm bg-slate-700 rounded p-2">
                <span className="text-white">{t.test_id}</span>
                <span className={t.status === 'passed' ? 'text-green-400' : 'text-red-400'}>
                  {t.status === 'passed' ? <CheckCircle className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                </span>
              </div>
            ))}
          </div>
          {browserTests && (
            <div className="mt-2 text-sm text-slate-400">
              Passed: {browserTests.passed}/{browserTests.total}
            </div>
          )}
        </div>

        {/* API Health */}
        <div className="bg-slate-800 rounded-lg p-4">
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Activity className="w-5 h-5 text-green-400" />API Health
          </h2>
          <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto">
            {dashboard?.health?.map((h, i) => (
              <div key={i} className="flex items-center gap-2 text-sm">
                <span className={`w-2 h-2 rounded-full ${h.status === 'up' || h.status === 'passed' ? 'bg-green-400' : 'bg-red-400'}`} />
                <span className="text-slate-300 truncate">{h.feature_name}</span>
              </div>
            ))}
          </div>
        </div>

        {/* File Watcher / Recent Changes */}
        <div className="bg-slate-800 rounded-lg p-4">
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Eye className="w-5 h-5 text-cyan-400" />
            File Watcher
            {fileWatcher?.watching && <span className="text-xs bg-green-500/20 text-green-400 px-2 py-0.5 rounded">ACTIVE</span>}
          </h2>
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {fileWatcher?.recent_changes?.length > 0 ? (
              fileWatcher.recent_changes.slice(-10).reverse().map((c, i) => (
                <div key={i} className="text-sm bg-slate-700 rounded p-2">
                  <div className="flex justify-between">
                    <span className="text-slate-300 truncate">{c.file.split('/').pop()}</span>
                    <span className={c.valid ? 'text-green-400' : 'text-red-400'}>
                      {c.valid ? '✓' : '✗'}
                    </span>
                  </div>
                  <div className="text-xs text-slate-500">{c.timestamp?.split('T')[1]?.split('.')[0]}</div>
                  {c.error && <div className="text-xs text-red-400 mt-1">{c.error}</div>}
                </div>
              ))
            ) : (
              <div className="text-slate-400 text-sm">No recent file changes detected</div>
            )}
          </div>
        </div>

        {/* Disconnected Features */}
        <div className="bg-slate-800 rounded-lg p-4">
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <FileWarning className="w-5 h-5 text-orange-400" />
            Disconnected Features
            {disconnected?.high_priority > 0 && (
              <span className="text-xs bg-orange-500/20 text-orange-400 px-2 py-0.5 rounded">
                {disconnected.high_priority} HIGH
              </span>
            )}
          </h2>
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {disconnected?.features?.slice(0, 8).map((f, i) => (
              <div key={i} className="text-sm bg-slate-700 rounded p-2">
                <div className="flex justify-between">
                  <span className="text-slate-300 truncate">{f.file}</span>
                  <span className={`text-xs px-1.5 py-0.5 rounded ${
                    f.priority === 'high' ? 'bg-red-500/20 text-red-400' :
                    f.priority === 'medium' ? 'bg-yellow-500/20 text-yellow-400' :
                    'bg-slate-600 text-slate-400'
                  }`}>
                    {f.priority}
                  </span>
                </div>
                <div className="text-xs text-slate-500 mt-1">{f.suggestion}</div>
              </div>
            ))}
            {!disconnected?.features?.length && (
              <div className="text-green-400 text-sm">✓ All features connected</div>
            )}
          </div>
        </div>

        {/* Deployment Error Patterns */}
        <div className="bg-slate-800 rounded-lg p-4">
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Database className="w-5 h-5 text-purple-400" />
            Deployment Error Database ({deploymentErrors?.total || 0})
          </h2>
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {deploymentErrors?.errors?.slice(0, 8).map((e, i) => (
              <div key={i} className="text-sm bg-slate-700 rounded p-2">
                <div className="flex justify-between">
                  <span className="text-slate-300">{e.pattern}</span>
                  <span className="text-xs bg-purple-500/20 text-purple-400 px-1.5 py-0.5 rounded">
                    {e.type}
                  </span>
                </div>
                <div className="text-xs text-green-400 mt-1">Fix: {e.fix}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Snapshots */}
        <div className="bg-slate-800 rounded-lg p-4">
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Clock className="w-5 h-5 text-blue-400" />Snapshots
          </h2>
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {dashboard?.snapshots?.slice(0, 6).map((s, i) => (
              <div key={i} className="flex items-center justify-between text-sm bg-slate-700 rounded p-2">
                <span className="text-white truncate">{s.name}</span>
                <span className={s.health_status === 'healthy' ? 'text-green-400' : 'text-yellow-400'}>
                  {s.file_count || 0} files
                </span>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  )
}
