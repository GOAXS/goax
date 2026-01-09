import { useState, useEffect } from 'react'
import { 
  Shield, CheckCircle, AlertTriangle, Play, ArrowRight, 
  FileCode, RefreshCw, Eye, ThumbsUp, Rocket, RotateCcw,
  Loader2, X, ChevronDown, ChevronUp
} from 'lucide-react'

const STAGES = [
  { id: 'imported', label: 'Imported', icon: FileCode },
  { id: 'analyzing', label: 'Analyzing', icon: RefreshCw },
  { id: 'analyzed', label: 'Analyzed', icon: Eye },
  { id: 'staged', label: 'Staged', icon: FileCode },
  { id: 'tested', label: 'Tested', icon: CheckCircle },
  { id: 'approved', label: 'Approved', icon: ThumbsUp },
  { id: 'deployed', label: 'Deployed', icon: Rocket }
]

export default function CodeProtectionFlow({ projectId, onClose }) {
  const [cycle, setCycle] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [expandedSection, setExpandedSection] = useState('report')

  const getAuthHeaders = () => {
    const token = localStorage.getItem('goax_token')
    return token ? { 
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    } : {}
  }

  const startCycle = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('http://35.212.62.247:8000/api/protection/start', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ project_id: projectId })
      })
      const data = await res.json()
      if (data.success) {
        setCycle({ id: data.cycle_id, stage: data.stage })
        // Auto-start analysis
        await runAnalysis(data.cycle_id)
      } else {
        setError(data.error)
      }
    } catch (err) {
      setError(err.message)
    }
    setLoading(false)
  }

  const runAnalysis = async (cycleId) => {
    setLoading(true)
    try {
      const res = await fetch(`http://35.212.62.247:8000/api/protection/${cycleId}/analyze`, {
        method: 'POST',
        headers: getAuthHeaders()
      })
      const data = await res.json()
      if (data.success) {
        setCycle(prev => ({ ...prev, stage: data.stage, report: data.report }))
      }
    } catch (err) {
      setError(err.message)
    }
    setLoading(false)
  }

  const createPlan = async () => {
    setLoading(true)
    try {
      const res = await fetch(`http://35.212.62.247:8000/api/protection/${cycle.id}/plan`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({})
      })
      const data = await res.json()
      if (data.success) {
        setCycle(prev => ({ ...prev, plan: data.plan }))
      }
    } catch (err) {
      setError(err.message)
    }
    setLoading(false)
  }

  const applyImprovements = async () => {
    setLoading(true)
    try {
      const res = await fetch(`http://35.212.62.247:8000/api/protection/${cycle.id}/apply`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({})
      })
      const data = await res.json()
      if (data.success) {
        setCycle(prev => ({ ...prev, stage: data.stage, diff: data.diff_summary }))
      }
    } catch (err) {
      setError(err.message)
    }
    setLoading(false)
  }

  const runTests = async () => {
    setLoading(true)
    try {
      const res = await fetch(`http://35.212.62.247:8000/api/protection/${cycle.id}/test`, {
        method: 'POST',
        headers: getAuthHeaders()
      })
      const data = await res.json()
      if (data.success) {
        setCycle(prev => ({ ...prev, stage: data.stage, testResults: data.test_results }))
      }
    } catch (err) {
      setError(err.message)
    }
    setLoading(false)
  }

  const approve = async () => {
    setLoading(true)
    try {
      const res = await fetch(`http://35.212.62.247:8000/api/protection/${cycle.id}/approve`, {
        method: 'POST',
        headers: getAuthHeaders()
      })
      const data = await res.json()
      if (data.success) {
        setCycle(prev => ({ ...prev, stage: data.stage }))
      }
    } catch (err) {
      setError(err.message)
    }
    setLoading(false)
  }

  const deploy = async () => {
    setLoading(true)
    try {
      const res = await fetch(`http://35.212.62.247:8000/api/protection/${cycle.id}/deploy`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({})
      })
      const data = await res.json()
      if (data.success) {
        setCycle(prev => ({ ...prev, stage: data.stage }))
      }
    } catch (err) {
      setError(err.message)
    }
    setLoading(false)
  }

  const rollback = async () => {
    if (!confirm('Are you sure you want to rollback?')) return
    setLoading(true)
    try {
      const res = await fetch(`http://35.212.62.247:8000/api/protection/${cycle.id}/rollback`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({})
      })
      const data = await res.json()
      if (data.success) {
        setCycle(prev => ({ ...prev, stage: 'rolled_back' }))
      }
    } catch (err) {
      setError(err.message)
    }
    setLoading(false)
  }

  const getCurrentStageIndex = () => {
    if (!cycle) return -1
    return STAGES.findIndex(s => s.id === cycle.stage)
  }

  const getNextAction = () => {
    if (!cycle) return { label: 'Start Protection', action: startCycle }
    switch (cycle.stage) {
      case 'imported': return { label: 'Run Analysis', action: () => runAnalysis(cycle.id) }
      case 'analyzed': return { label: 'Create Plan', action: createPlan }
      case 'planned': return { label: 'Apply Changes', action: applyImprovements }
      case 'staged': return { label: 'Run Tests', action: runTests }
      case 'tested': return { label: 'Approve Changes', action: approve }
      case 'approved': return { label: 'Deploy', action: deploy }
      case 'deployed': return { label: 'Complete!', action: null }
      default: return { label: 'Continue', action: null }
    }
  }

  const nextAction = getNextAction()

  return (
    <div className="h-full overflow-y-auto bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-8">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="flex items-center gap-3">
            <Shield className="w-6 h-6 text-green-400" />
            <div>
              <h1 className="text-lg font-semibold">Code Protection</h1>
              <p className="text-xs text-slate-400">Your code is protected at every step</p>
            </div>
          </div>
          
        </div>

        {/* Progress Steps */}
        <div className="mb-6 overflow-x-auto">
          <div className="flex items-center gap-2 min-w-max">
            {STAGES.map((stage, i) => {
              const Icon = stage.icon
              const currentIndex = getCurrentStageIndex()
              const isComplete = i < currentIndex
              const isCurrent = i === currentIndex
              
              return (
                <div key={stage.id} className="flex items-center">
                  <div className={`flex items-center gap-2 px-3 py-2 rounded-lg ${
                    isComplete ? 'bg-green-500/20 text-green-400' :
                    isCurrent ? 'bg-purple-500/20 text-purple-400' :
                    'bg-slate-800 text-slate-500'
                  }`}>
                    {isComplete ? (
                      <CheckCircle className="w-4 h-4" />
                    ) : isCurrent && loading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Icon className="w-4 h-4" />
                    )}
                    <span className="text-sm font-medium">{stage.label}</span>
                  </div>
                  {i < STAGES.length - 1 && (
                    <ArrowRight className={`w-4 h-4 mx-1 ${isComplete ? 'text-green-400' : 'text-slate-600'}`} />
                  )}
                </div>
              )
            })}
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-250px)]">
          {error && (
            <div className="mb-4 p-3 bg-red-500/20 border border-red-500/50 rounded-lg text-red-400 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" />
              {error}
            </div>
          )}

          {!cycle ? (
            <div className="text-center py-12">
              <Shield className="w-16 h-16 mx-auto mb-4 text-green-400 opacity-50" />
              <h2 className="text-xl font-bold mb-2">Start Code Protection</h2>
              <p className="text-slate-400 mb-6 max-w-md mx-auto">
                Your production code will NEVER be modified directly. 
                All changes go through staging, testing, and require your approval.
              </p>
              <div className="flex justify-center gap-4 text-sm text-slate-400">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-400" />
                  AI Analysis
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-400" />
                  Automated Tests
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-400" />
                  Instant Rollback
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Analysis Report */}
              {cycle.report && (
                <div className="bg-slate-800/50 border border-slate-700 rounded-xl overflow-hidden">
                  <button
                    onClick={() => setExpandedSection(expandedSection === 'report' ? null : 'report')}
                    className="w-full p-4 flex items-center justify-between hover:bg-slate-800"
                  >
                    <h3 className="font-semibold flex items-center gap-2">
                      <Eye className="w-4 h-4 text-blue-400" />
                      Analysis Report
                    </h3>
                    {expandedSection === 'report' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>
                  {expandedSection === 'report' && (
                    <div className="p-4 pt-0 space-y-4">
                      {/* Scores */}
                      <div className="grid grid-cols-3 gap-4">
                        {Object.entries(cycle.report.scores || {}).slice(0, 3).map(([key, value]) => (
                          <div key={key} className="bg-slate-900 rounded-lg p-3 text-center">
                            <div className={`text-2xl font-bold ${
                              value >= 80 ? 'text-green-400' : value >= 60 ? 'text-yellow-400' : 'text-red-400'
                            }`}>
                              {value}%
                            </div>
                            <div className="text-xs text-slate-400 capitalize">{key.replace('_', ' ')}</div>
                          </div>
                        ))}
                      </div>
                      
                      {/* Issues */}
                      {cycle.report.issues?.critical?.length > 0 && (
                        <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3">
                          <h4 className="font-medium text-red-400 mb-2">Critical Issues ({cycle.report.issues.critical.length})</h4>
                          <ul className="text-sm space-y-1">
                            {cycle.report.issues.critical.map((issue, i) => (
                              <li key={i} className="text-slate-300">• {issue.title}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Improvement Plan */}
              {cycle.plan && (
                <div className="bg-slate-800/50 border border-slate-700 rounded-xl overflow-hidden">
                  <button
                    onClick={() => setExpandedSection(expandedSection === 'plan' ? null : 'plan')}
                    className="w-full p-4 flex items-center justify-between hover:bg-slate-800"
                  >
                    <h3 className="font-semibold flex items-center gap-2">
                      <FileCode className="w-4 h-4 text-purple-400" />
                      Improvement Plan
                    </h3>
                    {expandedSection === 'plan' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>
                  {expandedSection === 'plan' && (
                    <div className="p-4 pt-0 space-y-3">
                      {cycle.plan.phases?.map((phase, i) => (
                        <div key={i} className="flex gap-3">
                          <div className="w-8 h-8 rounded-full bg-purple-600 flex items-center justify-center text-sm font-bold shrink-0">
                            {phase.phase}
                          </div>
                          <div>
                            <h4 className="font-medium">{phase.name}</h4>
                            <p className="text-xs text-slate-400">{phase.time}</p>
                            <ul className="mt-1 text-sm text-slate-300">
                              {phase.items?.map((item, j) => (
                                <li key={j}>• {item}</li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Test Results */}
              {cycle.testResults && (
                <div className="bg-slate-800/50 border border-slate-700 rounded-xl overflow-hidden">
                  <button
                    onClick={() => setExpandedSection(expandedSection === 'tests' ? null : 'tests')}
                    className="w-full p-4 flex items-center justify-between hover:bg-slate-800"
                  >
                    <h3 className="font-semibold flex items-center gap-2">
                      <CheckCircle className={`w-4 h-4 ${cycle.testResults.passed ? 'text-green-400' : 'text-red-400'}`} />
                      Test Results ({cycle.testResults.summary?.passed}/{cycle.testResults.summary?.total} passed)
                    </h3>
                    {expandedSection === 'tests' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>
                  {expandedSection === 'tests' && (
                    <div className="p-4 pt-0 space-y-2">
                      {cycle.testResults.tests?.map((test, i) => (
                        <div key={i} className={`flex items-center justify-between p-2 rounded ${
                          test.passed ? 'bg-green-500/10' : 'bg-red-500/10'
                        }`}>
                          <span>{test.name}</span>
                          {test.passed ? (
                            <CheckCircle className="w-4 h-4 text-green-400" />
                          ) : (
                            <AlertTriangle className="w-4 h-4 text-red-400" />
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Deployed */}
              {cycle.stage === 'deployed' && (
                <div className="bg-green-500/20 border border-green-500/50 rounded-xl p-6 text-center">
                  <Rocket className="w-12 h-12 mx-auto mb-3 text-green-400" />
                  <h3 className="text-xl font-bold text-green-400 mb-2">Successfully Deployed!</h3>
                  <p className="text-slate-300">Your improvements are now live.</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-slate-700 flex items-center justify-between">
          <div>
            {cycle && cycle.stage !== 'deployed' && (
              <button
                onClick={rollback}
                disabled={loading}
                className="flex items-center gap-2 px-4 py-2 text-red-400 hover:bg-red-500/20 rounded-lg transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                Rollback
              </button>
            )}
          </div>
          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors"
            >
              Close
            </button>
            {nextAction.action && (
              <button
                onClick={nextAction.action}
                disabled={loading}
                className="flex items-center gap-2 px-6 py-2 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 rounded-lg font-medium transition-all"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Play className="w-4 h-4" />
                )}
                {nextAction.label}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
