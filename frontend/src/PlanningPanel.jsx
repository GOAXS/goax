import { useState, useEffect } from 'react'
import { CheckCircle, Circle, Plus, Trash2, Edit3, Save } from 'lucide-react'

export default function PlanningPanel() {
  const [projectName, setProjectName] = useState('GOAX Platform')
  const [features, setFeatures] = useState([])
  const [decisions, setDecisions] = useState([])
  const [newFeature, setNewFeature] = useState('')
  const [newDecision, setNewDecision] = useState('')

  // Load from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('projectPlan')
    if (saved) {
      const plan = JSON.parse(saved)
      setProjectName(plan.projectName || 'GOAX Platform')
      setFeatures(plan.features || [])
      setDecisions(plan.decisions || [])
    }
  }, [])

  // Save to localStorage
  const savePlan = () => {
    localStorage.setItem('projectPlan', JSON.stringify({
      projectName,
      features,
      decisions
    }))
  }

  useEffect(() => {
    savePlan()
  }, [features, decisions, projectName])

  const addFeature = () => {
    if (!newFeature.trim()) return
    setFeatures([...features, { id: Date.now(), text: newFeature, status: 'planned' }])
    setNewFeature('')
  }

  const toggleFeatureStatus = (id) => {
    setFeatures(features.map(f => {
      if (f.id === id) {
        const statuses = ['planned', 'in-progress', 'done']
        const currentIndex = statuses.indexOf(f.status)
        const nextStatus = statuses[(currentIndex + 1) % statuses.length]
        return { ...f, status: nextStatus }
      }
      return f
    }))
  }

  const deleteFeature = (id) => {
    setFeatures(features.filter(f => f.id !== id))
  }

  const addDecision = () => {
    if (!newDecision.trim()) return
    setDecisions([...decisions, { id: Date.now(), text: newDecision }])
    setNewDecision('')
  }

  const deleteDecision = (id) => {
    setDecisions(decisions.filter(d => d.id !== id))
  }

  const getStatusIcon = (status) => {
    if (status === 'done') return <CheckCircle className="w-5 h-5 text-green-400" />
    if (status === 'in-progress') return <Circle className="w-5 h-5 text-yellow-400 fill-yellow-400" />
    return <Circle className="w-5 h-5 text-slate-500" />
  }

  const getStatusText = (status) => {
    if (status === 'done') return 'Done'
    if (status === 'in-progress') return 'In Progress'
    return 'Planned'
  }

  return (
    <div className="h-full bg-slate-950 text-white p-8 overflow-y-auto">
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Project Header */}
        <div className="bg-gradient-to-r from-purple-900/30 to-blue-900/30 border border-purple-500/30 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-slate-400 mb-1">Project</div>
              <input 
                type="text" 
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                className="text-3xl font-bold bg-transparent border-none outline-none text-white"
              />
            </div>
            <div className="text-right">
              <div className="text-sm text-slate-400">Progress</div>
              <div className="text-2xl font-bold text-green-400">
                {features.length > 0 ? Math.round(features.filter(f => f.status === 'done').length / features.length * 100) : 0}%
              </div>
            </div>
          </div>
        </div>

        {/* Features Section */}
        <div className="bg-slate-900 border border-slate-700 rounded-xl p-6">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            📋 Features & Tasks
          </h2>
          
          <div className="space-y-2 mb-4">
            {features.map(feature => (
              <div key={feature.id} className="flex items-center gap-3 bg-slate-800 p-3 rounded-lg group">
                <button onClick={() => toggleFeatureStatus(feature.id)} className="flex-shrink-0">
                  {getStatusIcon(feature.status)}
                </button>
                <div className="flex-1">
                  <div className={`${feature.status === 'done' ? 'line-through text-slate-500' : 'text-white'}`}>
                    {feature.text}
                  </div>
                  <div className="text-xs text-slate-400 mt-1">{getStatusText(feature.status)}</div>
                </div>
                <button 
                  onClick={() => deleteFeature(feature.id)}
                  className="opacity-0 group-hover:opacity-100 p-2 hover:bg-slate-700 rounded"
                >
                  <Trash2 className="w-4 h-4 text-red-400" />
                </button>
              </div>
            ))}
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={newFeature}
              onChange={(e) => setNewFeature(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && addFeature()}
              placeholder="Add new feature or task..."
              className="flex-1 px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button onClick={addFeature} className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg flex items-center gap-2">
              <Plus className="w-4 h-4" /> Add
            </button>
          </div>
        </div>

        {/* Decisions Section */}
        <div className="bg-slate-900 border border-slate-700 rounded-xl p-6">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            💡 Decisions & Notes
          </h2>
          
          <div className="space-y-2 mb-4">
            {decisions.map(decision => (
              <div key={decision.id} className="flex items-start gap-3 bg-slate-800 p-3 rounded-lg group">
                <div className="text-2xl">•</div>
                <div className="flex-1 text-slate-300">{decision.text}</div>
                <button 
                  onClick={() => deleteDecision(decision.id)}
                  className="opacity-0 group-hover:opacity-100 p-2 hover:bg-slate-700 rounded"
                >
                  <Trash2 className="w-4 h-4 text-red-400" />
                </button>
              </div>
            ))}
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={newDecision}
              onChange={(e) => setNewDecision(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && addDecision()}
              placeholder="Add decision or note..."
              className="flex-1 px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button onClick={addDecision} className="px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg flex items-center gap-2">
              <Plus className="w-4 h-4" /> Add
            </button>
          </div>
        </div>

      </div>
    </div>
  )
}
