import { useState, useEffect } from 'react'
import { Cloud, Check, X, ChevronDown, ChevronUp, Loader2, ExternalLink } from 'lucide-react'

const PROVIDER_ICONS = {
  aws: '🟠',
  gcp: '🔵',
  azure: '🟦',
  vercel: '▲',
  netlify: '🟢',
  supabase: '🟩',
  digitalocean: '💧',
  heroku: '🟣',
  cloudflare: '🟧',
  shopify: '🛒',
}

export default function CloudProviderSettings({ isOpen, onClose }) {
  const [providers, setProviders] = useState([])
  const [loading, setLoading] = useState(true)
  const [expandedProvider, setExpandedProvider] = useState(null)
  const [credentials, setCredentials] = useState({})
  const [connecting, setConnecting] = useState(null)
  const [error, setError] = useState(null)

  const getAuthHeaders = () => {
    const token = localStorage.getItem('goax_token')
    return token ? { 'Authorization': `Bearer ${token}` } : {}
  }

  useEffect(() => {
    if (isOpen) {
      fetchProviders()
    }
  }, [isOpen])

  const fetchProviders = async () => {
    setLoading(true)
    try {
      const res = await fetch('http://35.212.62.247:8000/api/cloud/providers', {
        headers: getAuthHeaders()
      })
      const data = await res.json()
      setProviders(data.providers || [])
    } catch (err) {
      setError('Failed to load providers')
    }
    setLoading(false)
  }

  const handleConnect = async (providerId) => {
    setConnecting(providerId)
    setError(null)
    
    try {
      const res = await fetch(`http://35.212.62.247:8000/api/cloud/providers/${providerId}/connect`, {
        method: 'POST',
        headers: {
          ...getAuthHeaders(),
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ credentials: credentials[providerId] || {} })
      })
      
      const data = await res.json()
      if (data.success) {
        await fetchProviders()
        setExpandedProvider(null)
      } else {
        setError(data.error || 'Connection failed')
      }
    } catch (err) {
      setError('Connection failed')
    }
    setConnecting(null)
  }

  const handleDisconnect = async (providerId) => {
    try {
      await fetch(`http://35.212.62.247:8000/api/cloud/providers/${providerId}/disconnect`, {
        method: 'POST',
        headers: getAuthHeaders()
      })
      await fetchProviders()
    } catch (err) {
      setError('Disconnect failed')
    }
  }

  const updateCredential = (providerId, key, value) => {
    setCredentials(prev => ({
      ...prev,
      [providerId]: {
        ...(prev[providerId] || {}),
        [key]: value
      }
    }))
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-slate-800 rounded-xl w-full max-w-2xl max-h-[80vh] overflow-hidden border border-slate-700">
        {/* Header */}
        <div className="p-4 border-b border-slate-700 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Cloud className="w-5 h-5 text-purple-400" />
            <h2 className="text-lg font-semibold">Cloud Providers</h2>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-slate-700 rounded">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 overflow-y-auto max-h-[60vh]">
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="w-6 h-6 animate-spin text-purple-400" />
            </div>
          ) : (
            <div className="space-y-2">
              {providers.map(provider => (
                <div 
                  key={provider.id}
                  className="border border-slate-700 rounded-lg overflow-hidden"
                >
                  {/* Provider Header */}
                  <div 
                    className="flex items-center justify-between p-3 hover:bg-slate-700/50 cursor-pointer"
                    onClick={() => setExpandedProvider(expandedProvider === provider.id ? null : provider.id)}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-xl">{PROVIDER_ICONS[provider.id] || '☁️'}</span>
                      <div>
                        <div className="font-medium">{provider.name}</div>
                        <div className="text-xs text-slate-400">
                          {provider.services.slice(0, 3).join(', ')}
                          {provider.services.length > 3 && '...'}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {provider.connected ? (
                        <span className="flex items-center gap-1 text-green-400 text-sm">
                          <Check className="w-4 h-4" /> Connected
                        </span>
                      ) : (
                        <span className="text-slate-500 text-sm">Not connected</span>
                      )}
                      {expandedProvider === provider.id ? (
                        <ChevronUp className="w-4 h-4 text-slate-400" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-slate-400" />
                      )}
                    </div>
                  </div>

                  {/* Expanded Content */}
                  {expandedProvider === provider.id && (
                    <div className="p-3 border-t border-slate-700 bg-slate-900/50">
                      {provider.connected ? (
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-slate-400">
                            Connected and ready for deployment
                          </span>
                          <button
                            onClick={() => handleDisconnect(provider.id)}
                            className="px-3 py-1 text-sm text-red-400 hover:bg-red-500/20 rounded"
                          >
                            Disconnect
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {provider.config_required.map(key => (
                            <div key={key}>
                              <label className="block text-xs text-slate-400 mb-1">
                                {key.replace(/_/g, ' ')}
                              </label>
                              <input
                                type={key.toLowerCase().includes('secret') || key.toLowerCase().includes('key') ? 'password' : 'text'}
                                value={credentials[provider.id]?.[key] || ''}
                                onChange={(e) => updateCredential(provider.id, key, e.target.value)}
                                className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded text-sm focus:outline-none focus:border-purple-500"
                                placeholder={`Enter ${key.replace(/_/g, ' ').toLowerCase()}`}
                              />
                            </div>
                          ))}
                          
                          {error && (
                            <div className="text-red-400 text-sm">{error}</div>
                          )}
                          
                          <button
                            onClick={() => handleConnect(provider.id)}
                            disabled={connecting === provider.id}
                            className="w-full py-2 bg-purple-600 hover:bg-purple-500 rounded font-medium disabled:opacity-50 flex items-center justify-center gap-2"
                          >
                            {connecting === provider.id ? (
                              <>
                                <Loader2 className="w-4 h-4 animate-spin" />
                                Connecting...
                              </>
                            ) : (
                              'Connect'
                            )}
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-700 text-center">
          <a 
            href="https://docs.goax.ai/cloud-providers" 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-sm text-purple-400 hover:text-purple-300 inline-flex items-center gap-1"
          >
            Learn more about cloud deployments
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>
    </div>
  )
}
