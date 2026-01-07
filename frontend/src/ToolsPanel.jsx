import { useState } from 'react'
import { CheckCircle, TrendingUp, History, AlertTriangle, Info, Sparkles, Save, Download, Clock } from 'lucide-react'
import ArchitectureDiagram from './ArchitectureDiagram'
import RealInfrastructure from './components/RealInfrastructure'
import CodeArchitecture from './components/CodeArchitecture'
import ArchitectureView from './components/ArchitectureView'

export default function ToolsPanel({ tool }) {
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)

  // Quality Check
  const runQualityCheck = async () => {
    setLoading(true)
    setResult(null)
    try {
      const res = await fetch('http://35.212.62.247:8000/api/tools/quality-check', { method: 'POST' })
      const data = await res.json()
      setResult(data)
    } catch (err) {
      setResult({ status: 'error', message: err.message })
    }
    setLoading(false)
  }

  // Version History
  const getVersions = async () => {
    setLoading(true)
    setResult(null)
    try {
      const res = await fetch('http://35.212.62.247:8000/api/tools/versions')
      const data = await res.json()
      setResult(data)
    } catch (err) {
      setResult({ status: 'error', message: err.message })
    }
    setLoading(false)
  }

  const createVersion = async () => {
    const name = prompt('Version name:')
    if (!name) return
    
    const description = prompt('Description (optional):')
    
    setLoading(true)
    try {
      const res = await fetch('http://35.212.62.247:8000/api/tools/versions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, description })
      })
      const data = await res.json()
      alert(`✅ Version created: ${data.version}\nStorage: ${data.storage_mb}MB\nCost: $${data.storage_cost}/month`)
      getVersions()
    } catch (err) {
      alert('❌ Error: ' + err.message)
    }
    setLoading(false)
  }

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-white">Processing...</p>
        </div>
      </div>
    )
  }

  // Show RealInfrastructure Diagram directly
  if (tool === 'infrastructure') {
    return <RealInfrastructure />
  }

  if (tool === 'code-architecture') {
    return <CodeArchitecture />
  }

  if (tool === 'system-architecture') {
    return <ArchitectureView />
  }

  return (
    <div className="h-full overflow-y-auto bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-8">
      <div className="max-w-4xl mx-auto">
        
        {/* Quality Check */}
        {tool === 'quality' && (
          <>
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
                <CheckCircle className="w-8 h-8 text-green-400" />
                Quality Check
              </h1>
              <p className="text-slate-400">AI-powered compliance & security analysis</p>
            </div>

            <button
              onClick={runQualityCheck}
              className="w-full mb-6 px-6 py-4 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg flex items-center justify-center gap-2"
            >
              <Sparkles className="w-5 h-5" />
              Run Quality Check (GPT-4o)
            </button>

            {result && (
              <div className="space-y-4">
                <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
                  <h3 className="text-lg font-semibold text-white mb-4">Analysis Results</h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 bg-green-900/20 border border-green-500 rounded">
                      <span className="text-green-400">Files Analyzed</span>
                      <span className="text-white font-bold">{result.total_files}</span>
                    </div>
                  </div>
                  
                  {result.issues?.map((item, i) => (
                    <div key={i} className="mt-4 p-4 bg-slate-900 rounded-lg">
                      <h4 className="text-white font-semibold mb-2">{item.file}</h4>
                      <pre className="text-xs text-slate-300 overflow-auto">{JSON.stringify(JSON.parse(item.issues), null, 2)}</pre>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}

        {/* Version History */}
        {tool === 'versions' && (
          <>
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
                <History className="w-8 h-8 text-orange-400" />
                Version History
              </h1>
              <p className="text-slate-400">Snapshot and restore previous versions</p>
            </div>

            <div className="flex gap-4 mb-6">
              <button
                onClick={getVersions}
                className="flex-1 px-6 py-4 bg-orange-600 hover:bg-orange-700 text-white font-semibold rounded-lg flex items-center justify-center gap-2"
              >
                <History className="w-5 h-5" />
                Load Versions
              </button>
              <button
                onClick={createVersion}
                className="flex-1 px-6 py-4 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg flex items-center justify-center gap-2"
              >
                <Save className="w-5 h-5" />
                Create Snapshot
              </button>
            </div>

            {result && (
              <div className="space-y-4">
                <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-white">Storage Usage</h3>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-blue-400">{result.total_storage_gb} GB</div>
                      <div className="text-sm text-slate-400">${result.monthly_cost}/month</div>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  {result.versions?.map((v, i) => (
                    <div key={i} className="bg-slate-800/50 border border-slate-700 rounded-xl p-4 hover:border-orange-500 transition-colors">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="text-white font-semibold">{v.name}</h4>
                          <p className="text-sm text-slate-400">{v.description}</p>
                          <div className="flex items-center gap-4 mt-2 text-xs text-slate-500">
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {v.created}
                            </span>
                            <span>{v.tag}</span>
                          </div>
                        </div>
                        <button
                          onClick={async () => {
                            if (confirm(`Restore to ${v.name}?`)) {
                              const res = await fetch('http://35.212.62.247:8000/api/tools/versions/restore', {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ tag: v.tag })
                              })
                              const data = await res.json()
                              alert(data.status === 'success' ? '✅ Restored!' : '❌ Error')
                            }
                          }}
                          className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white text-sm rounded-lg flex items-center gap-2"
                        >
                          <Download className="w-4 h-4" />
                          Restore
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
