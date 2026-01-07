import { useState, useEffect } from 'react'
import { Cloud, Rocket, CheckCircle, ExternalLink, Key, Sparkles } from 'lucide-react'

export default function DeployPanel() {
  const [providers, setProviders] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedProvider, setSelectedProvider] = useState(null)
  const [token, setToken] = useState('')
  const [deploying, setDeploying] = useState(false)
  const [result, setResult] = useState(null)

  useEffect(() => {
    setTimeout(() => {
      fetch('http://35.212.62.247:8000/api/deploy/providers')
        .then(res => res.json())
        .then(data => {
          setProviders(data.providers)
          setLoading(false)
        })
        .catch(() => setLoading(false))
    }, 800)
  }, [])

  const handleDeploy = async () => {
    if (!token) return alert('Enter token')
    setDeploying(true)
    try {
      const res = await fetch(`http://35.212.62.247:8000/api/deploy/${selectedProvider.id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token })
      })
      setResult(await res.json())
    } catch (err) {
      setResult({ status: 'error', message: err.message })
    }
    setDeploying(false)
  }

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        <div className="text-center">
          <div className="relative w-32 h-32 mx-auto mb-8">
            {/* Spinning rings */}
            <div className="absolute inset-0 border-4 border-blue-500/20 rounded-full animate-ping" />
            <div className="absolute inset-2 border-4 border-purple-500/30 rounded-full animate-spin" />
            <div className="absolute inset-4 border-4 border-cyan-500/40 rounded-full animate-pulse" />
            
            {/* Center icon */}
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
      <div className="max-w-4xl mx-auto">
        <div className="mb-8 animate-fade-in">
          <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
            <Cloud className="w-8 h-8 text-blue-400" />
            Deploy to Production
          </h1>
          <p className="text-slate-400">Deploy in minutes</p>
        </div>

        {!selectedProvider ? (
          <div className="grid md:grid-cols-2 gap-6">
            {providers.map((p, i) => (
              <div 
                key={p.id} 
                onClick={() => setSelectedProvider(p)} 
                className="bg-slate-800/50 border border-slate-700 rounded-xl p-6 hover:border-blue-500 hover:scale-105 cursor-pointer transition-all duration-300 animate-slide-up"
                style={{ animationDelay: `${i * 100}ms` }}
              >
                <h3 className="text-xl font-bold text-white mb-2">{p.name}</h3>
                <p className="text-slate-400 text-sm mb-4">{p.description}</p>
                {p.features.map(f => (
                  <div key={f} className="flex items-center gap-2 text-sm text-slate-300 mb-2">
                    <CheckCircle className="w-4 h-4 text-green-400" />
                    {f}
                  </div>
                ))}
                <div className="text-xs text-slate-500 mt-4">{p.cost}</div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-8 animate-fade-in">
            <button onClick={() => setSelectedProvider(null)} className="text-slate-400 hover:text-white mb-6 transition-colors">← Back</button>
            <h2 className="text-2xl font-bold text-white mb-6">Deploy to {selectedProvider.name}</h2>
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2 flex items-center gap-2">
                  <Key className="w-4 h-4" />API Token
                </label>
                <input 
                  type="password" 
                  value={token} 
                  onChange={e => setToken(e.target.value)} 
                  placeholder="Enter token" 
                  className="w-full px-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-white focus:ring-2 focus:ring-blue-500 transition-all" 
                />
              </div>
              <button 
                onClick={handleDeploy} 
                disabled={deploying || !token} 
                className="w-full px-6 py-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 disabled:from-gray-600 disabled:to-gray-600 text-white font-semibold rounded-lg flex items-center justify-center gap-2 transition-all transform hover:scale-105 active:scale-95"
              >
                {deploying ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Deploying to {selectedProvider.name}...
                  </>
                ) : (
                  <>
                    <Rocket className="w-5 h-5" />
                    Deploy Now
                  </>
                )}
              </button>
              {result && (
                <div className={`p-4 rounded-lg animate-slide-up ${result.status === 'success' ? 'bg-green-900/20 border border-green-500' : 'bg-red-900/20 border border-red-500'}`}>
                  <p className="text-white font-semibold">{result.message}</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
