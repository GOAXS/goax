import { useState } from 'react'
import { Rocket, Loader2, Check, X, ChevronDown } from 'lucide-react'

export default function DeployButton({ projectId, projectName }) {
  const [isOpen, setIsOpen] = useState(false)
  const [providers, setProviders] = useState([])
  const [loading, setLoading] = useState(false)
  const [deploying, setDeploying] = useState(null)
  const [result, setResult] = useState(null)

  const getAuthHeaders = () => {
    const token = localStorage.getItem('goax_token')
    return token ? { 'Authorization': `Bearer ${token}` } : {}
  }

  const fetchProviders = async () => {
    setLoading(true)
    try {
      const res = await fetch('http://35.212.62.247:8000/api/cloud/providers', {
        headers: getAuthHeaders()
      })
      const data = await res.json()
      // Only show connected providers
      setProviders((data.providers || []).filter(p => p.connected))
    } catch (err) {
      console.error('Failed to fetch providers')
    }
    setLoading(false)
  }

  const handleOpen = () => {
    setIsOpen(true)
    fetchProviders()
  }

  const handleDeploy = async (providerId) => {
    setDeploying(providerId)
    setResult(null)

    try {
      const res = await fetch('http://35.212.62.247:8000/api/cloud/deploy', {
        method: 'POST',
        headers: {
          ...getAuthHeaders(),
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          provider: providerId,
          project_id: projectId,
          options: { prod: true }
        })
      })

      const data = await res.json()
      setResult(data)
    } catch (err) {
      setResult({ success: false, error: 'Deployment failed' })
    }
    setDeploying(null)
  }

  return (
    <div className="relative">
      <button
        onClick={handleOpen}
        className="flex items-center gap-2 px-3 py-2 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 rounded-lg text-sm font-medium transition-all"
      >
        <Rocket className="w-4 h-4" />
        Deploy
        <ChevronDown className="w-3 h-3" />
      </button>

      {isOpen && (
        <>
          {/* Backdrop */}
          <div 
            className="fixed inset-0 z-40" 
            onClick={() => setIsOpen(false)}
          />
          
          {/* Dropdown */}
          <div className="absolute right-0 top-full mt-2 w-64 bg-slate-800 border border-slate-700 rounded-lg shadow-xl z-50">
            <div className="p-3 border-b border-slate-700">
              <div className="text-sm font-medium">Deploy {projectName}</div>
              <div className="text-xs text-slate-400">Select a provider</div>
            </div>

            <div className="p-2">
              {loading ? (
                <div className="flex items-center justify-center py-4">
                  <Loader2 className="w-5 h-5 animate-spin text-purple-400" />
                </div>
              ) : providers.length === 0 ? (
                <div className="text-center py-4 text-sm text-slate-400">
                  No providers connected.
                  <br />
                  <span className="text-purple-400">Connect a provider in Settings</span>
                </div>
              ) : (
                <div className="space-y-1">
                  {providers.map(provider => (
                    <button
                      key={provider.id}
                      onClick={() => handleDeploy(provider.id)}
                      disabled={deploying === provider.id}
                      className="w-full flex items-center justify-between px-3 py-2 hover:bg-slate-700 rounded transition-colors disabled:opacity-50"
                    >
                      <span className="text-sm">{provider.name}</span>
                      {deploying === provider.id ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Rocket className="w-4 h-4 text-slate-400" />
                      )}
                    </button>
                  ))}
                </div>
              )}

              {result && (
                <div className={`mt-2 p-2 rounded text-sm ${
                  result.success 
                    ? 'bg-green-500/20 text-green-400' 
                    : 'bg-red-500/20 text-red-400'
                }`}>
                  {result.success ? (
                    <div className="flex items-center gap-2">
                      <Check className="w-4 h-4" />
                      <div>
                        Deployed!
                        {result.url && (
                          <a 
                            href={result.url} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="block text-xs underline mt-1"
                          >
                            {result.url}
                          </a>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <X className="w-4 h-4" />
                      {result.error}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
