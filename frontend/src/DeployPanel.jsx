import { useState, useEffect } from 'react'
import { Cloud, Rocket, CheckCircle, ExternalLink, Key, Sparkles, Settings, X, Loader2 } from 'lucide-react'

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
}

export default function DeployPanel() {
  const [providers, setProviders] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedProvider, setSelectedProvider] = useState(null)
  const [credentials, setCredentials] = useState({})
  const [deploying, setDeploying] = useState(false)
  const [connecting, setConnecting] = useState(false)
  const [result, setResult] = useState(null)
  const [projects, setProjects] = useState([])
  const [selectedProject, setSelectedProject] = useState(null)

  const getAuthHeaders = () => {
    const token = localStorage.getItem('goax_token')
    return token ? { 'Authorization': `Bearer ${token}` } : {}
  }

  useEffect(() => {
    fetchProviders()
    fetchProjects()
  }, [])

  const fetchProviders = async () => {
    try {
      const res = await fetch('http://35.212.62.247:8000/api/cloud/providers', {
        headers: getAuthHeaders()
      })
      const data = await res.json()
      setProviders(data.providers || [])
    } catch (err) {
      console.error('Failed to load providers:', err)
    }
    setLoading(false)
  }

  const fetchProjects = async () => {
    try {
      const res = await fetch('http://35.212.62.247:8000/api/projects', {
        headers: getAuthHeaders()
      })
      const data = await res.json()
      setProjects(data.projects || [])
      if (data.projects?.length > 0) {
        setSelectedProject(data.projects[0])
      }
    } catch (err) {
      console.error('Failed to load projects:', err)
    }
  }

  const handleConnect = async () => {
    if (!selectedProvider) return
    setConnecting(true)
    setResult(null)

    try {
      const res = await fetch(`http://35.212.62.247:8000/api/cloud/providers/${selectedProvider.id}/connect`, {
        method: 'POST',
        headers: {
          ...getAuthHeaders(),
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ credentials })
      })
      const data = await res.json()
      
      if (data.success) {
        setResult({ status: 'success', message: `Connected to ${selectedProvider.name}!` })
        fetchProviders() // Refresh to show connected status
      } else {
        setResult({ status: 'error', message: data.error || 'Connection failed' })
      }
    } catch (err) {
      setResult({ status: 'error', message: err.message })
    }
    setConnecting(false)
  }

  const handleDeploy = async () => {
    if (!selectedProject || !selectedProvider) return
    setDeploying(true)
    setResult(null)

    try {
      const res = await fetch('http://35.212.62.247:8000/api/cloud/deploy', {
        method: 'POST',
        headers: {
          ...getAuthHeaders(),
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          provider: selectedProvider.id,
          project_id: selectedProject.id,
          options: { prod: true }
        })
      })
      const data = await res.json()
      
      if (data.success) {
        setResult({ 
          status: 'success', 
          message: `Deployed to ${selectedProvider.name}!`,
          url: data.url 
        })
      } else {
        setResult({ status: 'error', message: data.error || 'Deployment failed' })
      }
    } catch (err) {
      setResult({ status: 'error', message: err.message })
    }
    setDeploying(false)
  }

  const updateCredential = (key, value) => {
    setCredentials(prev => ({ ...prev, [key]: value }))
  }

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        <div className="text-center">
          <div className="relative w-32 h-32 mx-auto mb-8">
            <div className="absolute inset-0 border-4 border-blue-500/20 rounded-full animate-ping" />
            <div className="absolute inset-2 border-4 border-purple-500/30 rounded-full animate-spin" />
            <div className="absolute inset-4 border-4 border-cyan-500/40 rounded-full animate-pulse" />
            <div className="absolute inset-0 flex items-center justify-center">
              <Cloud className="w-12 h-12 text-blue-400 animate-bounce" />
            </div>
          </div>
          <h3 className="text-2xl font-bold text-white mb-2 flex items-center justify-center gap-2">
            <Sparkles className="w-6 h-6 text-yellow-400 animate-pulse" />
            Loading Cloud Providers
            <Sparkles className="w-6 h-6 text-yellow-400 animate-pulse" />
          </h3>
          <p className="text-slate-400 animate-pulse">Preparing deployment options...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="h-full overflow-y-auto bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-8">
      <div className="max-w-5xl mx-auto">
        <div className="mb-8 animate-fade-in">
          <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
            <Cloud className="w-8 h-8 text-blue-400" />
            Deploy to Production
          </h1>
          <p className="text-slate-400">Connect your cloud providers and deploy in minutes</p>
        </div>

        {!selectedProvider ? (
          <>
            {/* Project Selector */}
            <div className="mb-6 p-4 bg-slate-800/50 rounded-xl border border-slate-700">
              <label className="block text-sm font-medium text-slate-300 mb-2">Select Project to Deploy</label>
              <select
                value={selectedProject?.id || ''}
                onChange={(e) => {
                  const proj = projects.find(p => p.id === parseInt(e.target.value))
                  setSelectedProject(proj)
                }}
                className="w-full px-4 py-2 bg-slate-900 border border-slate-600 rounded-lg text-white"
              >
                {projects.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>

            {/* Provider Grid */}
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {providers.map((p, i) => (
                <div
                  key={p.id}
                  onClick={() => setSelectedProvider(p)}
                  className={`bg-slate-800/50 border rounded-xl p-5 hover:scale-105 cursor-pointer transition-all duration-300 animate-slide-up ${
                    p.connected ? 'border-green-500/50 hover:border-green-400' : 'border-slate-700 hover:border-blue-500'
                  }`}
                  style={{ animationDelay: `${i * 50}ms` }}
                >
                  <div className="flex items-center gap-3 mb-3">
                    <span className="text-2xl">{PROVIDER_ICONS[p.id] || '☁️'}</span>
                    <div>
                      <h3 className="text-lg font-bold text-white">{p.name}</h3>
                      {p.connected && (
                        <span className="text-xs text-green-400 flex items-center gap-1">
                          <CheckCircle className="w-3 h-3" /> Connected
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1 mb-3">
                    {p.services.slice(0, 3).map(s => (
                      <span key={s} className="text-xs px-2 py-1 bg-slate-700 rounded text-slate-300">
                        {s}
                      </span>
                    ))}
                    {p.services.length > 3 && (
                      <span className="text-xs px-2 py-1 bg-slate-700 rounded text-slate-400">
                        +{p.services.length - 3}
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-slate-500">
                    {p.connected ? 'Click to deploy' : 'Click to connect'}
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-8 animate-fade-in">
            <button 
              onClick={() => {
                setSelectedProvider(null)
                setCredentials({})
                setResult(null)
              }} 
              className="text-slate-400 hover:text-white mb-6 transition-colors"
            >
              ← Back to providers
            </button>
            
            <div className="flex items-center gap-4 mb-6">
              <span className="text-4xl">{PROVIDER_ICONS[selectedProvider.id] || '☁️'}</span>
              <div>
                <h2 className="text-2xl font-bold text-white">{selectedProvider.name}</h2>
                <p className="text-slate-400 text-sm">
                  {selectedProvider.connected ? 'Ready to deploy' : 'Connect your account'}
                </p>
              </div>
            </div>

            {selectedProvider.connected ? (
              /* Deploy Section */
              <div className="space-y-6">
                <div className="p-4 bg-green-500/10 border border-green-500/30 rounded-lg">
                  <div className="flex items-center gap-2 text-green-400">
                    <CheckCircle className="w-5 h-5" />
                    <span className="font-medium">Account Connected</span>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Deploying Project
                  </label>
                  <div className="px-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-white">
                    {selectedProject?.name || 'No project selected'}
                  </div>
                </div>

                <button
                  onClick={handleDeploy}
                  disabled={deploying || !selectedProject}
                  className="w-full px-6 py-4 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 disabled:from-gray-600 disabled:to-gray-600 text-white font-semibold rounded-lg flex items-center justify-center gap-2 transition-all transform hover:scale-105 active:scale-95"
                >
                  {deploying ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Deploying to {selectedProvider.name}...
                    </>
                  ) : (
                    <>
                      <Rocket className="w-5 h-5" />
                      Deploy to {selectedProvider.name}
                    </>
                  )}
                </button>
              </div>
            ) : (
              /* Connect Section */
              <div className="space-y-6">
                <div className="p-4 bg-blue-500/10 border border-blue-500/30 rounded-lg">
                  <p className="text-blue-400 text-sm">
                    Enter your {selectedProvider.name} credentials to connect your account.
                  </p>
                </div>

                {selectedProvider.config_required?.map(key => (
                  <div key={key}>
                    <label className="block text-sm font-medium text-slate-300 mb-2 flex items-center gap-2">
                      <Key className="w-4 h-4" />
                      {key.replace(/_/g, ' ')}
                    </label>
                    <input
                      type={key.toLowerCase().includes('secret') || key.toLowerCase().includes('key') || key.toLowerCase().includes('token') ? 'password' : 'text'}
                      value={credentials[key] || ''}
                      onChange={e => updateCredential(key, e.target.value)}
                      placeholder={`Enter ${key.replace(/_/g, ' ').toLowerCase()}`}
                      className="w-full px-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-white focus:ring-2 focus:ring-blue-500 transition-all"
                    />
                  </div>
                ))}

                <button
                  onClick={handleConnect}
                  disabled={connecting}
                  className="w-full px-6 py-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 disabled:from-gray-600 disabled:to-gray-600 text-white font-semibold rounded-lg flex items-center justify-center gap-2 transition-all transform hover:scale-105 active:scale-95"
                >
                  {connecting ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Connecting...
                    </>
                  ) : (
                    <>
                      <Settings className="w-5 h-5" />
                      Connect {selectedProvider.name}
                    </>
                  )}
                </button>
              </div>
            )}

            {/* Result Message */}
            {result && (
              <div className={`mt-6 p-4 rounded-lg animate-slide-up ${
                result.status === 'success' 
                  ? 'bg-green-900/20 border border-green-500' 
                  : 'bg-red-900/20 border border-red-500'
              }`}>
                <p className="text-white font-semibold">{result.message}</p>
                {result.url && (
                  <a 
                    href={result.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-400 hover:text-blue-300 text-sm flex items-center gap-1 mt-2"
                  >
                    <ExternalLink className="w-4 h-4" />
                    {result.url}
                  </a>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
