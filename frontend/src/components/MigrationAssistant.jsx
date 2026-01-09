import { useState, useEffect } from 'react'
import { 
  ArrowRight, Check, X, Loader2, RefreshCw, FileCode,
  Package, Zap, Globe, ChevronRight, ChevronDown, AlertTriangle
} from 'lucide-react'

const PLATFORM_ICONS = {
  shopify: '🛍️',
  wix: '🌐',
  wordpress: '📝',
  squarespace: '⬛',
  nextjs: '▲',
  react: '⚛️',
  static: '📄'
}

export default function MigrationAssistant({ projectPath, onClose }) {
  const [step, setStep] = useState('select') // select, analyze, migrate, complete
  const [migrations, setMigrations] = useState([])
  const [selectedMigration, setSelectedMigration] = useState(null)
  const [analysis, setAnalysis] = useState(null)
  const [migrationResult, setMigrationResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const getAuthHeaders = () => {
    const token = localStorage.getItem('goax_token')
    return token ? { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' } : {}
  }

  useEffect(() => {
    fetchMigrationTypes()
  }, [])

  const fetchMigrationTypes = async () => {
    try {
      const res = await fetch('http://35.212.62.247:8000/api/migration/types')
      const data = await res.json()
      setMigrations(data.migrations || [])
    } catch (err) {
      console.error('Failed to fetch migrations:', err)
    }
  }

  const analyzeSource = async () => {
    if (!selectedMigration || !projectPath) return
    setLoading(true)
    setError(null)
    
    try {
      const res = await fetch('http://35.212.62.247:8000/api/migration/analyze', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          source_path: projectPath,
          platform: selectedMigration.source
        })
      })
      const data = await res.json()
      if (data.error) {
        setError(data.error)
      } else {
        setAnalysis(data)
        setStep('analyze')
      }
    } catch (err) {
      setError(err.message)
    }
    setLoading(false)
  }

  const startMigration = async () => {
    setLoading(true)
    setError(null)
    
    try {
      const res = await fetch('http://35.212.62.247:8000/api/migration/start', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          source_path: projectPath,
          source_platform: selectedMigration.source,
          target_platform: selectedMigration.target
        })
      })
      const data = await res.json()
      if (data.success) {
        setMigrationResult(data)
        setStep('complete')
      } else {
        setError(data.error)
      }
    } catch (err) {
      setError(err.message)
    }
    setLoading(false)
  }

  return (
    <div className="h-full overflow-y-auto bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-8">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <RefreshCw className="w-8 h-8 text-purple-400" />
          <div>
            <h1 className="text-2xl font-bold text-white">AI Migration Assistant</h1>
            <p className="text-sm text-slate-400">Convert your site to modern frameworks</p>
          </div>
          
        </div>

        {/* Progress */}
        <div className="px-6 py-4 border-b border-slate-700">
          <div className="flex items-center gap-4">
            {['select', 'analyze', 'migrate', 'complete'].map((s, i) => (
              <div key={s} className="flex items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                  step === s ? 'bg-purple-600 text-white' :
                  ['select', 'analyze', 'migrate', 'complete'].indexOf(step) > i 
                    ? 'bg-green-600 text-white' : 'bg-slate-700 text-slate-400'
                }`}>
                  {['select', 'analyze', 'migrate', 'complete'].indexOf(step) > i ? <Check className="w-4 h-4" /> : i + 1}
                </div>
                {i < 3 && <ArrowRight className="w-4 h-4 mx-2 text-slate-600" />}
              </div>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
          {error && (
            <div className="mb-4 p-3 bg-red-500/20 border border-red-500/50 rounded-lg text-red-400 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" />
              {error}
            </div>
          )}

          {/* Step 1: Select Migration */}
          {step === 'select' && (
            <div>
              <h2 className="text-lg font-semibold mb-4">Choose Migration Path</h2>
              <div className="grid gap-3">
                {migrations.map(m => (
                  <div
                    key={m.id}
                    onClick={() => setSelectedMigration(m)}
                    className={`flex items-center justify-between p-4 bg-slate-800/50 border rounded-xl cursor-pointer transition-all ${
                      selectedMigration?.id === m.id ? 'border-purple-500 bg-purple-500/10' : 'border-slate-700 hover:border-slate-600'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2 text-2xl">
                        <span>{PLATFORM_ICONS[m.source] || '📦'}</span>
                        <ArrowRight className="w-5 h-5 text-slate-500" />
                        <span>{PLATFORM_ICONS[m.target] || '📦'}</span>
                      </div>
                      <div>
                        <h3 className="font-semibold">{m.name}</h3>
                        <div className="flex gap-3 text-xs text-slate-400">
                          <span>Complexity: {m.complexity}</span>
                          <span>•</span>
                          <span>{m.estimated_time}</span>
                        </div>
                      </div>
                    </div>
                    <ChevronRight className="w-5 h-5 text-slate-500" />
                  </div>
                ))}
              </div>
              
              {selectedMigration && (
                <div className="mt-6">
                  <h3 className="font-medium mb-2">What will be migrated:</h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedMigration.features?.map(f => (
                      <span key={f} className="px-3 py-1 bg-slate-800 rounded-full text-sm">{f}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Step 2: Analysis */}
          {step === 'analyze' && analysis && (
            <div>
              <h2 className="text-lg font-semibold mb-4">Project Analysis</h2>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-slate-800/50 rounded-lg p-4 text-center">
                  <div className="text-2xl font-bold text-blue-400">{analysis.files?.length || 0}</div>
                  <div className="text-xs text-slate-400">Files</div>
                </div>
                <div className="bg-slate-800/50 rounded-lg p-4 text-center">
                  <div className="text-2xl font-bold text-green-400">{analysis.pages?.length || 0}</div>
                  <div className="text-xs text-slate-400">Pages</div>
                </div>
                <div className="bg-slate-800/50 rounded-lg p-4 text-center">
                  <div className="text-2xl font-bold text-purple-400">{analysis.components?.length || 0}</div>
                  <div className="text-xs text-slate-400">Components</div>
                </div>
                <div className="bg-slate-800/50 rounded-lg p-4 text-center">
                  <div className="text-2xl font-bold text-orange-400">{analysis.assets?.length || 0}</div>
                  <div className="text-xs text-slate-400">Assets</div>
                </div>
              </div>

              <div className="bg-slate-800/50 rounded-lg p-4 mb-4">
                <h3 className="font-medium mb-2">Complexity Score</h3>
                <div className="flex items-center gap-3">
                  <div className="flex-1 bg-slate-700 rounded-full h-3">
                    <div 
                      className={`h-3 rounded-full ${
                        analysis.complexity_score < 30 ? 'bg-green-500' :
                        analysis.complexity_score < 60 ? 'bg-yellow-500' : 'bg-red-500'
                      }`}
                      style={{ width: `${analysis.complexity_score}%` }}
                    />
                  </div>
                  <span className="font-bold">{analysis.complexity_score}/100</span>
                </div>
              </div>

              {analysis.recommendations?.length > 0 && (
                <div className="space-y-2">
                  <h3 className="font-medium">Recommendations</h3>
                  {analysis.recommendations.map((r, i) => (
                    <div key={i} className={`p-3 rounded-lg ${
                      r.type === 'warning' ? 'bg-yellow-500/20 text-yellow-400' : 'bg-blue-500/20 text-blue-400'
                    }`}>
                      {r.message}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Step 3: Complete */}
          {step === 'complete' && migrationResult && (
            <div className="text-center py-8">
              <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-green-500/20 flex items-center justify-center">
                <Check className="w-10 h-10 text-green-400" />
              </div>
              <h2 className="text-2xl font-bold mb-2 text-green-400">Migration Complete!</h2>
              <p className="text-slate-400 mb-6">Your project has been converted</p>
              
              <div className="bg-slate-800/50 rounded-lg p-4 text-left max-w-md mx-auto">
                <div className="flex justify-between mb-2">
                  <span className="text-slate-400">Files converted:</span>
                  <span className="font-medium">{migrationResult.files_converted}</span>
                </div>
                <div className="flex justify-between mb-2">
                  <span className="text-slate-400">Assets processed:</span>
                  <span className="font-medium">{migrationResult.assets_processed}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Output:</span>
                  <span className="font-medium text-sm">{migrationResult.target_path}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-700 flex justify-between">
          <button
            onClick={() => {
              if (step === 'analyze') setStep('select')
              else onClose()
            }}
            className="px-4 py-2 text-slate-400 hover:text-white"
          >
            {step === 'select' ? 'Cancel' : 'Back'}
          </button>
          
          {step === 'select' && (
            <button
              onClick={analyzeSource}
              disabled={!selectedMigration || loading}
              className="flex items-center gap-2 px-6 py-2 bg-purple-600 hover:bg-purple-500 rounded-lg font-medium disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
              Analyze Project
            </button>
          )}
          
          {step === 'analyze' && (
            <button
              onClick={startMigration}
              disabled={loading}
              className="flex items-center gap-2 px-6 py-2 bg-green-600 hover:bg-green-500 rounded-lg font-medium"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
              Start Migration
            </button>
          )}
          
          {step === 'complete' && (
            <button onClick={onClose} className="px-6 py-2 bg-purple-600 hover:bg-purple-500 rounded-lg font-medium">
              Done
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
