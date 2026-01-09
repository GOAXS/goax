import { useState, useEffect } from 'react'
import { FileCode, Loader, RefreshCw, Code, Database, Cloud, Zap, Layers } from 'lucide-react'

const getAuthHeaders = () => {
  const token = localStorage.getItem('goax_token')
  return token ? { 'Authorization': 'Bearer ' + token } : {}
}

export default function CodeArchitecture() {
  const [architecture, setArchitecture] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const analyzeProject = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('http://35.212.62.247:8000/api/tools/architecture', { headers: getAuthHeaders() })
      const data = await res.json()
      if (data.status === 'success') {
        setArchitecture(data.architecture)
      } else {
        setError(data.message || 'Analysis failed')
      }
    } catch (err) {
      setError('Failed to analyze project: ' + err.message)
    }
    setLoading(false)
  }

  useEffect(() => {
    analyzeProject()
  }, [])

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
        <div className="text-center">
          <Loader className="w-16 h-16 text-blue-500 animate-spin mx-auto mb-4" />
          <p className="text-white text-xl">Analyzing your codebase...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="h-full flex items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
        <div className="text-center">
          <FileCode className="w-16 h-16 mx-auto mb-4 text-red-400" />
          <p className="text-white text-xl mb-2">Analysis Failed</p>
          <p className="text-slate-400">{error}</p>
          <button
            onClick={analyzeProject}
            className="mt-4 px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg flex items-center gap-2 mx-auto"
          >
            <RefreshCw className="w-4 h-4" />
            Retry
          </button>
        </div>
      </div>
    )
  }

  if (!architecture) {
    return (
      <div className="h-full flex items-center justify-center bg-slate-900 text-slate-400">
        <div className="text-center">
          <FileCode className="w-16 h-16 mx-auto mb-4 opacity-50" />
          <p>No architecture data available</p>
        </div>
      </div>
    )
  }

  const { architecture_diagram, tech_stack_summary, data_flow, recommendations, scalability_assessment } = architecture

  return (
    <div className="h-full bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-8 overflow-y-auto">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Code Architecture</h1>
            <p className="text-slate-400">Auto-generated from your codebase</p>
          </div>
          <button
            onClick={analyzeProject}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg flex items-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            Re-analyze
          </button>
        </div>

        {/* Architecture Layers */}
        {architecture_diagram?.layers && (
          <div className="bg-slate-900/50 rounded-xl p-8 mb-8 border border-slate-700">
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
              <Layers className="w-6 h-6 text-blue-400" />
              System Architecture
            </h2>
            <div className="space-y-6">
              {architecture_diagram.layers.map((layer, idx) => (
                <div key={idx} className="bg-slate-950 rounded-lg p-6 border border-slate-800">
                  <h3 className="text-xl font-semibold text-blue-400 mb-4">{layer.name}</h3>
                  <div className="space-y-2">
                    {layer.components.map((component, i) => (
                      <div key={i} className="text-slate-300 text-sm font-mono pl-4">
                        {component}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            {architecture_diagram.data_flow && (
              <div className="mt-6 p-4 bg-purple-900/20 border border-purple-500/30 rounded-lg">
                <p className="text-purple-300 text-sm font-semibold">Data Flow:</p>
                <p className="text-slate-300 font-mono text-sm mt-2">{architecture_diagram.data_flow}</p>
              </div>
            )}
          </div>
        )}

        {/* Tech Stack Summary */}
        {tech_stack_summary && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {/* Frontend */}
            {tech_stack_summary.frontend && (
              <div className="bg-slate-900/50 rounded-xl p-6 border border-purple-500/30">
                <div className="flex items-center gap-3 mb-4">
                  <Code className="w-8 h-8 text-purple-400" />
                  <h3 className="text-xl font-bold text-white">Frontend</h3>
                </div>
                <p className="text-purple-300 mb-2 font-semibold">{tech_stack_summary.frontend.primary}</p>
                <p className="text-slate-400 text-sm mb-4">{tech_stack_summary.frontend.build_tool}</p>
                {tech_stack_summary.frontend.key_features && (
                  <div className="space-y-1">
                    {tech_stack_summary.frontend.key_features.slice(0, 5).map((feature, i) => (
                      <div key={i} className="text-sm text-slate-300 flex items-start gap-2">
                        <span className="text-purple-400">•</span>
                        <span>{feature}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Backend */}
            {tech_stack_summary.backend && (
              <div className="bg-slate-900/50 rounded-xl p-6 border border-blue-500/30">
                <div className="flex items-center gap-3 mb-4">
                  <Zap className="w-8 h-8 text-blue-400" />
                  <h3 className="text-xl font-bold text-white">Backend</h3>
                </div>
                <p className="text-blue-300 mb-2 font-semibold">{tech_stack_summary.backend.framework || tech_stack_summary.backend.primary}</p>
                <p className="text-slate-400 text-sm mb-4">{tech_stack_summary.backend.api_style}</p>
                {tech_stack_summary.backend.key_modules && (
                  <div className="space-y-1">
                    {tech_stack_summary.backend.key_modules.slice(0, 5).map((module, i) => (
                      <div key={i} className="text-sm text-slate-300 flex items-start gap-2">
                        <span className="text-blue-400">•</span>
                        <span>{module}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Database */}
            {tech_stack_summary.database && (
              <div className="bg-slate-900/50 rounded-xl p-6 border border-green-500/30">
                <div className="flex items-center gap-3 mb-4">
                  <Database className="w-8 h-8 text-green-400" />
                  <h3 className="text-xl font-bold text-white">Database</h3>
                </div>
                <p className="text-green-300 mb-2 font-semibold">{tech_stack_summary.database.type || tech_stack_summary.database.primary}</p>
                <p className="text-slate-400 text-sm">{tech_stack_summary.database.usage}</p>
              </div>
            )}
          </div>
        )}

        {/* Data Flow */}
        {data_flow && (
          <div className="bg-slate-900/50 rounded-xl p-6 mb-8 border border-slate-700">
            <h2 className="text-2xl font-bold text-white mb-4">Data Flow</h2>
            {data_flow.user_interaction && (
              <div className="mb-4">
                <h3 className="text-lg font-semibold text-blue-400 mb-2">User Interactions</h3>
                <ol className="space-y-2">
                  {data_flow.user_interaction.map((step, i) => (
                    <li key={i} className="text-sm text-slate-300 flex gap-2">
                      <span className="text-blue-400 font-mono">{i + 1}.</span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            )}
            {data_flow.key_flows && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                {Object.entries(data_flow.key_flows).map(([key, flow]) => (
                  <div key={key} className="bg-slate-950 p-3 rounded">
                    <p className="text-xs text-slate-500 uppercase mb-1">{key.replace('_', ' ')}</p>
                    <p className="text-sm text-slate-300 font-mono">{flow}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Recommendations */}
        {recommendations && (
          <div className="bg-slate-900/50 rounded-xl p-6 mb-8 border border-slate-700">
            <h2 className="text-2xl font-bold text-white mb-4">Recommendations</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {recommendations.immediate_improvements && (
                <div>
                  <h3 className="text-lg font-semibold text-yellow-400 mb-3">Immediate Improvements</h3>
                  <div className="space-y-2">
                    {recommendations.immediate_improvements.slice(0, 5).map((item, i) => (
                      <div key={i} className="text-sm text-slate-300 bg-slate-950 p-3 rounded">
                        • {item}
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {recommendations.architecture_enhancements && (
                <div>
                  <h3 className="text-lg font-semibold text-blue-400 mb-3">Architecture Enhancements</h3>
                  <div className="space-y-2">
                    {recommendations.architecture_enhancements.slice(0, 5).map((item, i) => (
                      <div key={i} className="text-sm text-slate-300 bg-slate-950 p-3 rounded">
                        • {item}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Scalability Assessment */}
        {scalability_assessment && (
          <div className="bg-slate-900/50 rounded-xl p-6 border border-slate-700">
            <h2 className="text-2xl font-bold text-white mb-4">Scalability Assessment</h2>
            {scalability_assessment.scalability_score && (
              <div className="mb-4">
                <span className="text-slate-400">Score: </span>
                <span className="text-orange-400 font-bold text-xl">{scalability_assessment.scalability_score}</span>
              </div>
            )}
            {scalability_assessment.reasoning && (
              <p className="text-slate-300 mb-4">{scalability_assessment.reasoning}</p>
            )}
            {scalability_assessment.current_limitations && (
              <div className="mb-4">
                <h3 className="text-lg font-semibold text-red-400 mb-2">Current Limitations</h3>
                <div className="space-y-1">
                  {scalability_assessment.current_limitations.map((limit, i) => (
                    <div key={i} className="text-sm text-slate-300">• {limit}</div>
                  ))}
                </div>
              </div>
            )}
            {scalability_assessment.scaling_recommendations && (
              <div>
                <h3 className="text-lg font-semibold text-green-400 mb-2">Scaling Path</h3>
                <div className="space-y-1">
                  {scalability_assessment.scaling_recommendations.map((rec, i) => (
                    <div key={i} className="text-sm text-slate-300">• {rec}</div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
