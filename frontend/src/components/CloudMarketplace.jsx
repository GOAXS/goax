import { useState, useEffect } from 'react'
import { 
  Cloud, Server, Database, Globe, Zap, DollarSign,
  ChevronRight, Check, X, Loader2, TrendingDown,
  Calculator, Sparkles, ArrowRight, ExternalLink
} from 'lucide-react'

export default function CloudMarketplace({ onClose, onSelectProvider }) {
  const [tab, setTab] = useState('providers') // providers, compare, recommend, calculator
  const [providers, setProviders] = useState([])
  const [selectedProvider, setSelectedProvider] = useState(null)
  const [providerDetails, setProviderDetails] = useState(null)
  const [recommendations, setRecommendations] = useState(null)
  const [loading, setLoading] = useState(false)
  const [requirements, setRequirements] = useState({
    type: 'static',
    visitors: 1000,
    budget: 50,
    current_cost: 0
  })

  useEffect(() => {
    fetchProviders()
  }, [])

  const fetchProviders = async () => {
    try {
      const res = await fetch('http://35.212.62.247:8000/api/marketplace/providers')
      const data = await res.json()
      setProviders(data.providers || [])
    } catch (err) {
      console.error('Failed to fetch providers:', err)
    }
  }

  const fetchProviderDetails = async (providerId) => {
    setLoading(true)
    try {
      const res = await fetch(`http://35.212.62.247:8000/api/marketplace/providers/${providerId}`)
      const data = await res.json()
      setProviderDetails(data)
    } catch (err) {
      console.error('Failed to fetch provider details:', err)
    }
    setLoading(false)
  }

  const getRecommendations = async () => {
    setLoading(true)
    try {
      const res = await fetch('http://35.212.62.247:8000/api/marketplace/recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requirements)
      })
      const data = await res.json()
      setRecommendations(data)
    } catch (err) {
      console.error('Failed to get recommendations:', err)
    }
    setLoading(false)
  }

  const handleProviderClick = async (provider) => {
    setSelectedProvider(provider)
    await fetchProviderDetails(provider.id)
  }

  const TABS = [
    { id: 'providers', label: 'Providers', icon: Cloud },
    { id: 'recommend', label: 'AI Recommend', icon: Sparkles },
    { id: 'calculator', label: 'Cost Calculator', icon: Calculator }
  ]

  const SITE_TYPES = [
    { id: 'static', label: 'Static Website' },
    { id: 'dynamic', label: 'Dynamic Web App' },
    { id: 'ecommerce', label: 'E-commerce' },
    { id: 'api', label: 'API / Backend' }
  ]

  return (
    <div className="h-full overflow-y-auto bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-8">
      <div className="max-w-5xl mx-auto">
        {/* Title */}
        <div className="flex items-center gap-3 mb-6">
          <Cloud className="w-8 h-8 text-blue-400" />
          <h1 className="text-2xl font-bold text-white">Cloud Marketplace</h1>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-slate-700">
          {TABS.map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-2 px-6 py-3 font-medium transition-colors ${
                tab === t.id 
                  ? 'text-purple-400 border-b-2 border-purple-400 bg-purple-500/10' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <t.icon className="w-4 h-4" />
              {t.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="py-4">
          {/* Providers Tab */}
          {tab === 'providers' && !selectedProvider && (
            <div className="grid md:grid-cols-3 gap-4">
              {providers.map(provider => (
                <div
                  key={provider.id}
                  onClick={() => handleProviderClick(provider)}
                  className="bg-slate-800/50 border border-slate-700 rounded-xl p-4 hover:border-purple-500 cursor-pointer transition-all hover:scale-[1.02]"
                >
                  <div className="flex items-center gap-3 mb-3">
                    <span className="text-3xl">{provider.icon}</span>
                    <div>
                      <h3 className="font-semibold">{provider.name}</h3>
                      <p className="text-xs text-slate-400">{provider.regions} regions</p>
                    </div>
                  </div>
                  <p className="text-sm text-slate-400 mb-3">{provider.description}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-500">{provider.total_services} services</span>
                    <ChevronRight className="w-4 h-4 text-slate-500" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Provider Details */}
          {tab === 'providers' && selectedProvider && (
            <div>
              <button
                onClick={() => { setSelectedProvider(null); setProviderDetails(null); }}
                className="flex items-center gap-2 text-slate-400 hover:text-white mb-4"
              >
                <ChevronRight className="w-4 h-4 rotate-180" />
                Back to providers
              </button>

              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="w-8 h-8 animate-spin text-purple-400" />
                </div>
              ) : providerDetails && (
                <div>
                  <div className="flex items-center gap-4 mb-6">
                    <span className="text-5xl">{selectedProvider.icon}</span>
                    <div>
                      <h2 className="text-2xl font-bold">{providerDetails.name}</h2>
                      <p className="text-slate-400">{providerDetails.description}</p>
                    </div>
                  </div>

                  {/* Services by Category */}
                  {Object.entries(providerDetails.services || {}).map(([category, services]) => (
                    <div key={category} className="mb-6">
                      <h3 className="text-lg font-semibold mb-3 capitalize flex items-center gap-2">
                        {category === 'compute' && <Server className="w-5 h-5 text-blue-400" />}
                        {category === 'storage' && <Database className="w-5 h-5 text-green-400" />}
                        {category === 'database' && <Database className="w-5 h-5 text-purple-400" />}
                        {category === 'hosting' && <Globe className="w-5 h-5 text-orange-400" />}
                        {category}
                      </h3>
                      <div className="grid md:grid-cols-2 gap-3">
                        {services.map(service => (
                          <div key={service.id} className="bg-slate-800/50 border border-slate-700 rounded-lg p-4">
                            <div className="flex justify-between items-start mb-2">
                              <h4 className="font-medium">{service.name}</h4>
                              <span className="text-xs px-2 py-1 bg-green-500/20 text-green-400 rounded">
                                ${service.starting_price || 0}
                              </span>
                            </div>
                            <p className="text-sm text-slate-400 mb-2">{service.description}</p>
                            {service.free_tier && (
                              <div className="text-xs text-purple-400">
                                ✨ Free tier: {service.free_tier}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}

                  <button
                    onClick={() => onSelectProvider?.(selectedProvider)}
                    className="w-full py-3 bg-gradient-to-r from-purple-600 to-pink-600 rounded-lg font-medium"
                  >
                    Use {selectedProvider.name} for Deployment
                  </button>
                </div>
              )}
            </div>
          )}

          {/* AI Recommend Tab */}
          {tab === 'recommend' && (
            <div className="max-w-2xl mx-auto">
              <div className="text-center mb-8">
                <Sparkles className="w-12 h-12 mx-auto mb-3 text-purple-400" />
                <h2 className="text-xl font-bold mb-2">AI Stack Recommendation</h2>
                <p className="text-slate-400">Tell us about your project and we'll recommend the best stack</p>
              </div>

              <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6 space-y-4 mb-6">
                <div>
                  <label className="block text-sm font-medium mb-2">Project Type</label>
                  <div className="grid grid-cols-2 gap-2">
                    {SITE_TYPES.map(type => (
                      <button
                        key={type.id}
                        onClick={() => setRequirements(r => ({ ...r, type: type.id }))}
                        className={`p-3 rounded-lg border transition-colors ${
                          requirements.type === type.id
                            ? 'border-purple-500 bg-purple-500/20 text-purple-400'
                            : 'border-slate-600 hover:border-slate-500'
                        }`}
                      >
                        {type.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Monthly Visitors</label>
                  <input
                    type="number"
                    value={requirements.visitors}
                    onChange={(e) => setRequirements(r => ({ ...r, visitors: parseInt(e.target.value) || 0 }))}
                    className="w-full px-4 py-2 bg-slate-900 border border-slate-600 rounded-lg"
                    placeholder="10000"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Monthly Budget ($)</label>
                  <input
                    type="number"
                    value={requirements.budget}
                    onChange={(e) => setRequirements(r => ({ ...r, budget: parseInt(e.target.value) || 0 }))}
                    className="w-full px-4 py-2 bg-slate-900 border border-slate-600 rounded-lg"
                    placeholder="50"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Current Monthly Cost ($) <span className="text-slate-500">(if migrating)</span></label>
                  <input
                    type="number"
                    value={requirements.current_cost}
                    onChange={(e) => setRequirements(r => ({ ...r, current_cost: parseInt(e.target.value) || 0 }))}
                    className="w-full px-4 py-2 bg-slate-900 border border-slate-600 rounded-lg"
                    placeholder="79 (e.g., Shopify plan)"
                  />
                </div>

                <button
                  onClick={getRecommendations}
                  disabled={loading}
                  className="w-full py-3 bg-gradient-to-r from-purple-600 to-pink-600 rounded-lg font-medium flex items-center justify-center gap-2"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                  Get Recommendations
                </button>
              </div>

              {/* Recommendations */}
              {recommendations && (
                <div className="space-y-4">
                  {requirements.current_cost > 0 && (
                    <div className="bg-green-500/20 border border-green-500/50 rounded-xl p-4 text-center">
                      <TrendingDown className="w-8 h-8 mx-auto mb-2 text-green-400" />
                      <p className="text-green-400 font-medium">
                        You could save up to ${requirements.current_cost}/month by migrating!
                      </p>
                    </div>
                  )}

                  {recommendations.recommendations?.map((rec, i) => (
                    <div key={i} className="bg-slate-800/50 border border-slate-700 rounded-xl p-4">
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="font-semibold text-lg">{rec.name}</h3>
                        <div className="text-right">
                          <div className="text-2xl font-bold text-green-400">${rec.monthly_cost}/mo</div>
                          {rec.savings > 0 && (
                            <div className="text-xs text-green-400">Save ${rec.savings}/month</div>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex flex-wrap gap-2 mb-3">
                        {rec.stack?.map((item, j) => (
                          <span key={j} className="flex items-center gap-1 px-2 py-1 bg-slate-700 rounded text-sm">
                            {item.icon} {item.provider} - {item.service}
                          </span>
                        ))}
                      </div>
                      
                      <p className="text-sm text-slate-400 mb-2">Best for: {rec.best_for}</p>
                      
                      {rec.limitations?.length > 0 && (
                        <p className="text-xs text-slate-500">
                          Limitations: {rec.limitations.join(', ')}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Calculator Tab */}
          {tab === 'calculator' && (
            <div className="text-center py-12">
              <Calculator className="w-16 h-16 mx-auto mb-4 text-slate-500" />
              <h2 className="text-xl font-bold mb-2">Cost Calculator</h2>
              <p className="text-slate-400 mb-4">Build your stack and see real-time pricing</p>
              <p className="text-sm text-slate-500">Coming soon - Use AI Recommend for now!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
