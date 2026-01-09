import { useState, useEffect } from 'react'
import { DollarSign } from 'lucide-react'

const getAuthHeaders = () => {
  const token = localStorage.getItem('goax_token')
  return token ? { 'Authorization': 'Bearer ' + token } : {}
}

export default function CostTracker({ isExpanded, onToggle }) {
  const [costs, setCosts] = useState({
    currentSession: 0,
    totalMonth: 0,
    totalAllTime: 0
  })

  // Fetch costs from API
  useEffect(() => {
    const fetchCosts = async () => {
      try {
        const res = await fetch('http://35.212.62.247:8000/api/analytics/costs', { headers: getAuthHeaders() })
        const data = await res.json()
        setCosts({
          currentSession: data.ai_requests || 0,
          totalMonth: data.total_month || 0,
          totalAllTime: data.total_all_time || 0
        })
      } catch (err) {
        console.error('Failed to fetch costs:', err)
      }
    }

    fetchCosts()
    // Refresh every 5 seconds
    const interval = setInterval(fetchCosts, 5000)
    return () => clearInterval(interval)
  }, [])

  if (!isExpanded) {
    return (
      <div className="fixed bottom-4 right-4 z-50">
        <button
          onClick={onToggle}
          className="bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 hover:bg-slate-800 transition-colors shadow-xl"
        >
          <div className="flex items-center gap-2">
            <DollarSign className="w-5 h-5 text-green-400" />
            <div className="text-left">
              <div className="text-xs text-slate-400">Session</div>
              <div className="text-sm font-semibold text-white">${costs.currentSession.toFixed(4)}</div>
            </div>
          </div>
        </button>
      </div>
    )
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 bg-slate-900 border border-slate-700 rounded-lg p-4 shadow-2xl w-64">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <DollarSign className="w-5 h-5 text-green-400" />
          <h3 className="text-sm font-semibold text-white">AI Costs</h3>
        </div>
        <button onClick={onToggle} className="text-slate-400 hover:text-white text-xl">×</button>
      </div>

      <div className="space-y-2">
        <div className="bg-green-900/20 border border-green-500/30 rounded p-2">
          <div className="text-xs text-green-400">AI Requests (This Month)</div>
          <div className="text-lg font-bold text-green-300">${costs.currentSession.toFixed(4)}</div>
        </div>

        <div className="bg-blue-900/20 border border-blue-500/30 rounded p-2">
          <div className="text-xs text-blue-400">Total This Month</div>
          <div className="text-sm font-semibold text-blue-300">${costs.totalMonth.toFixed(4)}</div>
        </div>

        <div className="bg-purple-900/20 border border-purple-500/30 rounded p-2">
          <div className="text-xs text-purple-400">All Time</div>
          <div className="text-sm font-semibold text-purple-300">${costs.totalAllTime.toFixed(4)}</div>
        </div>
      </div>
    </div>
  )
}
