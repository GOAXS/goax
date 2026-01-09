import { useState, useEffect } from 'react'
import { 
  DollarSign, TrendingUp, TrendingDown, Bell, AlertTriangle,
  Plus, X, Loader2, RefreshCw, PieChart, BarChart3, Target, Lightbulb
} from 'lucide-react'

export default function CostMonitor({ onClose }) {
  const [tab, setTab] = useState('overview') // overview, budgets, alerts, optimize
  const [summary, setSummary] = useState(null)
  const [budgets, setBudgets] = useState([])
  const [alerts, setAlerts] = useState([])
  const [suggestions, setSuggestions] = useState([])
  const [loading, setLoading] = useState(true)
  const [showAddBudget, setShowAddBudget] = useState(false)
  const [newBudget, setNewBudget] = useState({ name: '', monthly_limit: 50, alert_threshold: 80 })

  const getAuthHeaders = () => {
    const token = localStorage.getItem('goax_token')
    return token ? { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' } : {}
  }

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    setLoading(true)
    try {
      const [summaryRes, budgetsRes, alertsRes, suggestionsRes] = await Promise.all([
        fetch('http://35.212.62.247:8000/api/costs/summary', { headers: getAuthHeaders() }),
        fetch('http://35.212.62.247:8000/api/costs/budgets', { headers: getAuthHeaders() }),
        fetch('http://35.212.62.247:8000/api/costs/alerts', { headers: getAuthHeaders() }),
        fetch('http://35.212.62.247:8000/api/costs/suggestions', { headers: getAuthHeaders() })
      ])
      
      const [summaryData, budgetsData, alertsData, suggestionsData] = await Promise.all([
        summaryRes.json(), budgetsRes.json(), alertsRes.json(), suggestionsRes.json()
      ])
      
      setSummary(summaryData)
      setBudgets(budgetsData.budgets || [])
      setAlerts(alertsData.alerts || [])
      setSuggestions(suggestionsData.suggestions || [])
    } catch (err) {
      console.error('Failed to fetch cost data:', err)
    }
    setLoading(false)
  }

  const createBudget = async () => {
    try {
      await fetch('http://35.212.62.247:8000/api/costs/budget', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(newBudget)
      })
      setShowAddBudget(false)
      setNewBudget({ name: '', monthly_limit: 50, alert_threshold: 80 })
      fetchData()
    } catch (err) {
      console.error('Failed to create budget:', err)
    }
  }

  const acknowledgeAlert = async (alertId) => {
    try {
      await fetch(`http://35.212.62.247:8000/api/costs/alerts/${alertId}/acknowledge`, {
        method: 'POST',
        headers: getAuthHeaders()
      })
      fetchData()
    } catch (err) {
      console.error('Failed to acknowledge alert:', err)
    }
  }

  const TABS = [
    { id: 'overview', label: 'Overview', icon: PieChart },
    { id: 'budgets', label: 'Budgets', icon: Target },
    { id: 'alerts', label: 'Alerts', icon: Bell, badge: alerts.filter(a => !a.acknowledged).length },
    { id: 'optimize', label: 'Optimize', icon: Lightbulb }
  ]

  return (
    <div className="h-full overflow-y-auto bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-8">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <DollarSign className="w-8 h-8 text-green-400" />
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-white">Cost Monitor</h1>
            <p className="text-sm text-slate-400">Track spending across all cloud providers</p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={fetchData} className="p-2 hover:bg-slate-800 rounded-lg">
              <RefreshCw className={`w-5 h-5 ${loading ? "animate-spin" : ""}`} />
            </button>
            
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          {TABS.map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-2 px-6 py-3 font-medium transition-colors relative ${
                tab === t.id ? 'text-green-400 bg-green-500/20 border border-green-500/50 rounded-lg' : 'text-slate-400 hover:text-white bg-slate-800/50 border border-slate-700 rounded-lg'
              }`}
            >
              <t.icon className="w-4 h-4" />
              {t.label}
              {t.badge > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full text-xs flex items-center justify-center">
                  {t.badge}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="py-6">
          {loading && !summary ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-green-400" />
            </div>
          ) : (
            <>
              {/* Overview Tab */}
              {tab === 'overview' && summary && (
                <div className="space-y-6">
                  {/* Summary Cards */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
                      <div className="text-sm text-slate-400 mb-1">Total ({summary.period})</div>
                      <div className="text-2xl font-bold text-green-400">${summary.total}</div>
                    </div>
                    <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
                      <div className="text-sm text-slate-400 mb-1">Daily Average</div>
                      <div className="text-2xl font-bold">${summary.daily_average}</div>
                    </div>
                    <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
                      <div className="text-sm text-slate-400 mb-1">Projected Monthly</div>
                      <div className="text-2xl font-bold text-yellow-400">${summary.projected_monthly || 0}</div>
                    </div>
                    <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
                      <div className="text-sm text-slate-400 mb-1">Days Tracked</div>
                      <div className="text-2xl font-bold">{summary.days_tracked}</div>
                    </div>
                  </div>

                  {/* Cost by Service */}
                  {summary.by_service?.length > 0 && (
                    <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
                      <h3 className="font-medium mb-4 flex items-center gap-2">
                        <BarChart3 className="w-4 h-4" />
                        Cost by Service
                      </h3>
                      <div className="space-y-3">
                        {summary.by_service.map((s, i) => (
                          <div key={i}>
                            <div className="flex justify-between text-sm mb-1">
                              <span>{s.service}</span>
                              <span className="font-medium">${s.cost}</span>
                            </div>
                            <div className="bg-slate-700 rounded-full h-2">
                              <div 
                                className="bg-green-500 rounded-full h-2"
                                style={{ width: `${(s.cost / summary.total) * 100}%` }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {summary.total === 0 && (
                    <div className="text-center py-8 text-slate-400">
                      <DollarSign className="w-12 h-12 mx-auto mb-3 opacity-50" />
                      <p>No cost data yet. Connect your cloud billing accounts to start tracking.</p>
                    </div>
                  )}
                </div>
              )}

              {/* Budgets Tab */}
              {tab === 'budgets' && (
                <div>
                  <div className="flex justify-between items-center mb-4">
                    <h2 className="text-lg font-semibold">Your Budgets</h2>
                    <button
                      onClick={() => setShowAddBudget(true)}
                      className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-500 rounded-lg"
                    >
                      <Plus className="w-4 h-4" />
                      Add Budget
                    </button>
                  </div>

                  {budgets.length === 0 ? (
                    <div className="text-center py-8 text-slate-400">
                      <Target className="w-12 h-12 mx-auto mb-3 opacity-50" />
                      <p>No budgets yet. Create one to get alerts when you approach your limits.</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {budgets.map(b => (
                        <div key={b.id} className="bg-slate-800/50 rounded-xl p-4">
                          <div className="flex justify-between items-start mb-3">
                            <div>
                              <h3 className="font-medium">{b.name}</h3>
                              {b.provider && <span className="text-xs text-slate-400">{b.provider}</span>}
                            </div>
                            <div className="text-right">
                              <div className="font-bold">${b.current_spending} / ${b.monthly_limit}</div>
                              <div className="text-xs text-slate-400">${b.remaining} remaining</div>
                            </div>
                          </div>
                          <div className="bg-slate-700 rounded-full h-3 mb-2">
                            <div 
                              className={`h-3 rounded-full transition-all ${
                                b.percentage_used >= 100 ? 'bg-red-500' :
                                b.percentage_used >= b.alert_threshold ? 'bg-yellow-500' : 'bg-green-500'
                              }`}
                              style={{ width: `${Math.min(100, b.percentage_used)}%` }}
                            />
                          </div>
                          <div className="flex justify-between text-xs text-slate-400">
                            <span>{b.percentage_used}% used</span>
                            <span>Alert at {b.alert_threshold}%</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Add Budget Modal */}
                  {showAddBudget && (
                    <div className="h-full overflow-y-auto bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-8">
                      <div className="bg-slate-800 rounded-xl p-6 w-full max-w-md">
                        <h3 className="text-lg font-semibold mb-4">Create Budget</h3>
                        <div className="space-y-4">
                          <div>
                            <label className="block text-sm mb-1">Budget Name</label>
                            <input
                              type="text"
                              value={newBudget.name}
                              onChange={(e) => setNewBudget(b => ({ ...b, name: e.target.value }))}
                              className="w-full px-3 py-2 bg-slate-900 border border-slate-600 rounded-lg"
                              placeholder="e.g., AWS Monthly"
                            />
                          </div>
                          <div>
                            <label className="block text-sm mb-1">Monthly Limit ($)</label>
                            <input
                              type="number"
                              value={newBudget.monthly_limit}
                              onChange={(e) => setNewBudget(b => ({ ...b, monthly_limit: parseFloat(e.target.value) }))}
                              className="w-full px-3 py-2 bg-slate-900 border border-slate-600 rounded-lg"
                            />
                          </div>
                          <div>
                            <label className="block text-sm mb-1">Alert Threshold (%)</label>
                            <input
                              type="number"
                              value={newBudget.alert_threshold}
                              onChange={(e) => setNewBudget(b => ({ ...b, alert_threshold: parseInt(e.target.value) }))}
                              className="w-full px-3 py-2 bg-slate-900 border border-slate-600 rounded-lg"
                            />
                          </div>
                        </div>
                        <div className="flex justify-end gap-3 mt-6">
                          <button onClick={() => setShowAddBudget(false)} className="px-4 py-2 text-slate-400">Cancel</button>
                          <button onClick={createBudget} className="px-4 py-2 bg-green-600 rounded-lg">Create</button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Alerts Tab */}
              {tab === 'alerts' && (
                <div>
                  <h2 className="text-lg font-semibold mb-4">Cost Alerts</h2>
                  {alerts.length === 0 ? (
                    <div className="text-center py-8 text-slate-400">
                      <Bell className="w-12 h-12 mx-auto mb-3 opacity-50" />
                      <p>No alerts. You're within all budget limits!</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {alerts.map(a => (
                        <div key={a.id} className={`p-4 rounded-xl flex items-start justify-between ${
                          a.type === 'exceeded' ? 'bg-red-500/20 border border-red-500/50' :
                          'bg-yellow-500/20 border border-yellow-500/50'
                        }`}>
                          <div className="flex items-start gap-3">
                            <AlertTriangle className={`w-5 h-5 mt-0.5 ${
                              a.type === 'exceeded' ? 'text-red-400' : 'text-yellow-400'
                            }`} />
                            <div>
                              <p className="font-medium">{a.message}</p>
                              <p className="text-xs text-slate-400 mt-1">{a.sent_at}</p>
                            </div>
                          </div>
                          {!a.acknowledged && (
                            <button
                              onClick={() => acknowledgeAlert(a.id)}
                              className="text-xs px-3 py-1 bg-slate-800 rounded hover:bg-slate-700"
                            >
                              Dismiss
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Optimize Tab */}
              {tab === 'optimize' && (
                <div>
                  <h2 className="text-lg font-semibold mb-4">Optimization Suggestions</h2>
                  {suggestions.length === 0 ? (
                    <div className="text-center py-8 text-slate-400">
                      <Lightbulb className="w-12 h-12 mx-auto mb-3 opacity-50" />
                      <p>No suggestions yet. Add cost data to get optimization tips.</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {suggestions.map((s, i) => (
                        <div key={i} className="bg-slate-800/50 rounded-xl p-4">
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex items-center gap-2">
                              <Lightbulb className="w-5 h-5 text-yellow-400" />
                              <h3 className="font-medium">{s.title}</h3>
                            </div>
                            <span className={`text-xs px-2 py-1 rounded ${
                              s.priority === 'high' ? 'bg-red-500/20 text-red-400' :
                              s.priority === 'medium' ? 'bg-yellow-500/20 text-yellow-400' :
                              'bg-blue-500/20 text-blue-400'
                            }`}>
                              {s.priority}
                            </span>
                          </div>
                          <p className="text-sm text-slate-400 mb-2">{s.description}</p>
                          {s.potential_savings && (
                            <div className="flex items-center gap-2 text-green-400">
                              <TrendingDown className="w-4 h-4" />
                              <span>Potential savings: ${s.potential_savings}/month</span>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
