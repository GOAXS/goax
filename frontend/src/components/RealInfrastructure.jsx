import { useState, useEffect } from 'react'

const getAuthHeaders = () => {
  const token = localStorage.getItem('goax_token')
  return token ? { 'Authorization': 'Bearer ' + token } : {}
}

export default function RealInfrastructure() {
  const [resources, setResources] = useState([])
  const [totalCost, setTotalCost] = useState(0)
  const [projectId, setProjectId] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('http://35.212.62.247:8000/api/infrastructure/discover', { headers: getAuthHeaders() })
      .then(res => res.json())
      .then(data => {
        if (data.status === 'success') {
          setResources(data.resources)
          setTotalCost(data.total_cost)
          setProjectId(data.project_id)
        }
        setLoading(false)
      })
      .catch(err => {
        console.error('Failed to load infrastructure:', err)
        setLoading(false)
      })
  }, [])

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
        <div className="text-white">Loading real infrastructure...</div>
      </div>
    )
  }

  return (
    <div className="h-full bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-8 overflow-y-auto">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Your Real Infrastructure</h1>
          <p className="text-slate-400">Live data from Google Cloud Platform</p>
          {projectId && <p className="text-sm text-blue-400 mt-1">Project: {projectId}</p>}
        </div>

        {/* Cost Summary */}
        <div className="bg-gradient-to-r from-green-900/20 to-emerald-900/20 border border-green-500/30 rounded-xl p-6 mb-8">
          <div className="text-sm text-green-400 mb-1">Total Monthly Cost</div>
          <div className="text-4xl font-bold text-white">${totalCost.toFixed(2)}</div>
        </div>

        {/* Resources Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {resources.map(resource => (
            <div
              key={resource.id}
              className={`bg-gradient-to-br ${resource.color} p-[2px] rounded-xl`}
            >
              <div className="bg-slate-900 rounded-xl p-6 h-full">
                <div className="flex items-start justify-between mb-4">
                  <span className="text-4xl">{resource.icon}</span>
                  <div className={`w-2 h-2 rounded-full ${
                    resource.status === 'online' ? 'bg-green-400 animate-pulse' : 'bg-red-400'
                  }`} />
                </div>
                
                <h3 className="text-white font-bold text-lg mb-1">{resource.name}</h3>
                <p className="text-xs text-slate-400 mb-4">{resource.provider}</p>
                
                <div className="space-y-2 mb-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-400">Cost</span>
                    <span className="text-green-400 font-bold">{resource.cost}</span>
                  </div>
                  {resource.details && (
                    <>
                      {resource.details.machine_type && (
                        <div className="flex justify-between text-xs">
                          <span className="text-slate-500">Machine</span>
                          <span className="text-slate-300">{resource.details.machine_type}</span>
                        </div>
                      )}
                      {resource.details.zone && (
                        <div className="flex justify-between text-xs">
                          <span className="text-slate-500">Zone</span>
                          <span className="text-slate-300">{resource.details.zone}</span>
                        </div>
                      )}
                      {resource.details.external_ip && (
                        <div className="flex justify-between text-xs">
                          <span className="text-slate-500">IP</span>
                          <span className="text-slate-300">{resource.details.external_ip}</span>
                        </div>
                      )}
                    </>
                  )}
                </div>

                {/* Cost Breakdown */}
                {resource.costBreakdown && (
                  <div className="border-t border-slate-700 pt-3">
                    <div className="text-xs text-slate-400 mb-2">Breakdown</div>
                    {Object.entries(resource.costBreakdown).map(([key, value]) => (
                      <div key={key} className="flex justify-between text-xs mb-1">
                        <span className="text-slate-500 capitalize">{key}</span>
                        <span className="text-slate-300">{value}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
