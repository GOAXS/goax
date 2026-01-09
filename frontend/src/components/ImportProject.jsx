import { useState, useEffect } from 'react'
import { 
  Server, Cloud, Download, FolderOpen, 
  Check, X, Loader2, ChevronRight,
  AlertTriangle, Shield, Zap, FileCode, ArrowLeft,
  Plus, Trash2, RefreshCw, GitBranch, HardDrive,
  DollarSign, TrendingDown
} from 'lucide-react'

export default function ImportProject({ onProjectImported, onClose }) {
  const [step, setStep] = useState('categories') // categories, providers, add, servers, projects, analyze
  const [selectedCategory, setSelectedCategory] = useState(null)
  const [providers, setProviders] = useState({})
  const [servers, setServers] = useState([])
  const [selectedProvider, setSelectedProvider] = useState(null)
  const [selectedServer, setSelectedServer] = useState(null)
  const [config, setConfig] = useState({})
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)
  const [discoveredProjects, setDiscoveredProjects] = useState([])
  const [analysis, setAnalysis] = useState(null)
  const [analyzing, setAnalyzing] = useState(false)

  const getAuthHeaders = () => {
    const token = localStorage.getItem('goax_token')
    return token ? { 'Authorization': `Bearer ${token}` } : {}
  }

  useEffect(() => {
    fetchProviders()
    fetchServers()
  }, [])

  const fetchProviders = async () => {
    try {
      const res = await fetch('http://35.212.62.247:8000/api/external-servers/providers')
      const data = await res.json()
      setProviders(data || {})
    } catch (err) {
      console.error('Failed to fetch providers:', err)
    }
  }

  const fetchServers = async () => {
    try {
      const res = await fetch('http://35.212.62.247:8000/api/external-servers', {
        headers: getAuthHeaders()
      })
      const data = await res.json()
      setServers(data.servers || [])
    } catch (err) {
      console.error('Failed to fetch servers:', err)
    }
  }

  const handleAddServer = async () => {
    if (!config.name || !selectedProvider) return
    
    setLoading(true)
    setError(null)

    try {
      const res = await fetch('http://35.212.62.247:8000/api/external-servers', {
        method: 'POST',
        headers: {
          ...getAuthHeaders(),
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: config.name,
          type: selectedProvider.id,
          config: config
        })
      })

      const data = await res.json()
      if (data.success) {
        setSuccess('Connected successfully!')
        fetchServers()
        
        // Test connection to discover projects
        if (data.server_id) {
          await testAndDiscover(data.server_id)
        }
        
        setTimeout(() => {
          setStep('servers')
          setSelectedProvider(null)
          setConfig({})
          setSuccess(null)
        }, 1500)
      } else {
        setError(data.error || 'Failed to connect')
      }
    } catch (err) {
      setError(err.message)
    }
    setLoading(false)
  }

  const testAndDiscover = async (serverId) => {
    setLoading(true)
    try {
      const res = await fetch(`http://35.212.62.247:8000/api/external-servers/${serverId}/test`, {
        method: 'POST',
        headers: getAuthHeaders()
      })
      const data = await res.json()
      
      if (data.success) {
        setDiscoveredProjects(
          data.projects || data.sites || data.repos || 
          data.themes || data.resources || data.buckets || []
        )
        setSuccess(data.message)
      }
    } catch (err) {
      console.error('Test failed:', err)
    }
    setLoading(false)
  }

  const handleSelectServer = async (server) => {
    setSelectedServer(server)
    await testAndDiscover(server.id)
    setStep('projects')
  }

  const handleDeleteServer = async (serverId, e) => {
    e.stopPropagation()
    if (!confirm('Delete this connection?')) return

    try {
      await fetch(`http://35.212.62.247:8000/api/external-servers/${serverId}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      })
      fetchServers()
    } catch (err) {
      setError(err.message)
    }
  }

  const CATEGORY_INFO = {
    website_builders: {
      title: "Website Builders",
      subtitle: "Import from platforms you're currently using",
      icon: <Server className="w-8 h-8" />,
      color: "from-pink-500 to-rose-500",
      description: "Connect your Shopify, Wix, Squarespace, or other website builder account to import and improve your site with AI."
    },
    cloud_providers: {
      title: "Cloud Providers", 
      subtitle: "Connect your cloud infrastructure",
      icon: <Cloud className="w-8 h-8" />,
      color: "from-blue-500 to-cyan-500",
      description: "Import projects from AWS, Google Cloud, Azure, and other cloud platforms."
    },
    traditional_hosting: {
      title: "Traditional Hosting",
      subtitle: "SFTP, FTP, cPanel access",
      icon: <HardDrive className="w-8 h-8" />,
      color: "from-green-500 to-emerald-500",
      description: "Connect via SSH/SFTP to any server or cPanel hosting."
    },
    git_providers: {
      title: "Git Repositories",
      subtitle: "Import from version control",
      icon: <GitBranch className="w-8 h-8" />,
      color: "from-purple-500 to-violet-500",
      description: "Clone and analyze repositories from GitHub, GitLab, or Bitbucket."
    }
  }

  // Render category selection
  const renderCategories = () => (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold mb-2">Import Your Project</h2>
        <p className="text-slate-400">Connect your existing website or app to improve it with AI</p>
      </div>

      {/* Connected servers quick access */}
      {servers.length > 0 && (
        <div className="mb-6">
          <h3 className="text-sm font-medium text-slate-400 mb-3">Your Connected Platforms</h3>
          <div className="flex flex-wrap gap-2">
            {servers.map(server => (
              <button
                key={server.id}
                onClick={() => handleSelectServer(server)}
                className="flex items-center gap-2 px-3 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors"
              >
                <span>{server.icon}</span>
                <span className="text-sm">{server.name}</span>
                <ChevronRight className="w-4 h-4 text-slate-500" />
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-4">
        {Object.entries(CATEGORY_INFO).map(([key, info]) => (
          <div
            key={key}
            onClick={() => { setSelectedCategory(key); setStep('providers'); }}
            className="bg-slate-800/50 border border-slate-700 rounded-xl p-6 hover:border-slate-500 cursor-pointer transition-all hover:scale-[1.02] group"
          >
            <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${info.color} flex items-center justify-center mb-4 text-white group-hover:scale-110 transition-transform`}>
              {info.icon}
            </div>
            <h3 className="text-lg font-semibold mb-1">{info.title}</h3>
            <p className="text-sm text-slate-400 mb-3">{info.subtitle}</p>
            <div className="text-xs text-slate-500">
              {providers[key]?.length || 0} providers available
            </div>
          </div>
        ))}
      </div>

      {/* Savings calculator teaser */}
      <div className="mt-8 p-4 bg-gradient-to-r from-green-500/10 to-emerald-500/10 border border-green-500/30 rounded-xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-green-500/20 flex items-center justify-center">
            <TrendingDown className="w-5 h-5 text-green-400" />
          </div>
          <div>
            <h4 className="font-medium text-green-400">Paying too much for hosting?</h4>
            <p className="text-sm text-slate-400">Import your site and we'll show you how to save 50-90% by migrating to cloud</p>
          </div>
        </div>
      </div>
    </div>
  )

  // Render provider selection
  const renderProviders = () => {
    const categoryInfo = CATEGORY_INFO[selectedCategory]
    const categoryProviders = providers[selectedCategory] || []

    return (
      <div className="space-y-6">
        <button
          onClick={() => { setStep('categories'); setSelectedCategory(null); }}
          className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>

        <div>
          <h2 className="text-xl font-bold mb-1">{categoryInfo.title}</h2>
          <p className="text-slate-400 text-sm">{categoryInfo.description}</p>
        </div>

        <div className="grid gap-3">
          {categoryProviders.map(provider => (
            <div
              key={provider.id}
              onClick={() => { setSelectedProvider(provider); setStep('add'); }}
              className="flex items-center gap-4 p-4 bg-slate-800/50 border border-slate-700 rounded-xl hover:border-purple-500 cursor-pointer transition-all"
            >
              <span className="text-3xl">{provider.icon}</span>
              <div className="flex-1">
                <h3 className="font-semibold">{provider.name}</h3>
                <p className="text-sm text-slate-400">{provider.description}</p>
                {provider.avg_cost && (
                  <span className="inline-block mt-1 text-xs px-2 py-0.5 bg-red-500/20 text-red-400 rounded">
                    {provider.avg_cost}
                  </span>
                )}
                {provider.potential_savings && (
                  <span className="inline-block mt-1 text-xs px-2 py-0.5 bg-green-500/20 text-green-400 rounded">
                    Save {provider.potential_savings}
                  </span>
                )}
              </div>
              <ChevronRight className="w-5 h-5 text-slate-500" />
            </div>
          ))}
        </div>
      </div>
    )
  }

  // Render add connection form
  const renderAddForm = () => (
    <div className="space-y-6">
      <button
        onClick={() => { setStep('providers'); setSelectedProvider(null); setConfig({}); }}
        className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back
      </button>

      <div className="flex items-center gap-4 mb-6">
        <span className="text-4xl">{selectedProvider.icon}</span>
        <div>
          <h2 className="text-xl font-bold">{selectedProvider.name}</h2>
          <p className="text-sm text-slate-400">{selectedProvider.description}</p>
        </div>
      </div>

      <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6 space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1">
            Connection Name *
          </label>
          <input
            type="text"
            value={config.name || ''}
            onChange={(e) => setConfig({ ...config, name: e.target.value })}
            placeholder={`My ${selectedProvider.name} Account`}
            className="w-full px-3 py-2 bg-slate-900 border border-slate-600 rounded-lg text-white focus:border-purple-500 outline-none"
          />
        </div>

        {selectedProvider.fields?.map(field => (
          <div key={field}>
            <label className="block text-sm font-medium text-slate-300 mb-1 capitalize">
              {field.replace(/_/g, ' ')}
            </label>
            {field.includes('json') || field.includes('key') && field.includes('private') ? (
              <textarea
                value={config[field] || ''}
                onChange={(e) => setConfig({ ...config, [field]: e.target.value })}
                rows={4}
                className="w-full px-3 py-2 bg-slate-900 border border-slate-600 rounded-lg text-white focus:border-purple-500 outline-none font-mono text-sm"
                placeholder={`Paste your ${field.replace(/_/g, ' ')}`}
              />
            ) : (
              <input
                type={field.includes('password') || field.includes('token') || field.includes('secret') || field.includes('key') ? 'password' : 'text'}
                value={config[field] || ''}
                onChange={(e) => setConfig({ ...config, [field]: e.target.value })}
                placeholder={field === 'port' ? selectedProvider.default_port?.toString() : ''}
                className="w-full px-3 py-2 bg-slate-900 border border-slate-600 rounded-lg text-white focus:border-purple-500 outline-none"
              />
            )}
          </div>
        ))}

        <button
          onClick={handleAddServer}
          disabled={loading || !config.name}
          className="w-full py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 disabled:from-slate-600 disabled:to-slate-600 rounded-lg font-medium transition-all flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Connecting...
            </>
          ) : (
            <>
              <Plus className="w-4 h-4" />
              Connect {selectedProvider.name}
            </>
          )}
        </button>
      </div>
    </div>
  )

  // Render discovered projects
  const renderProjects = () => (
    <div className="space-y-6">
      <button
        onClick={() => { setStep('categories'); setSelectedServer(null); setDiscoveredProjects([]); }}
        className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back
      </button>

      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold">
            {selectedServer?.icon} {selectedServer?.name}
          </h2>
          <p className="text-sm text-slate-400">{selectedServer?.provider_name}</p>
        </div>
        <button
          onClick={() => testAndDiscover(selectedServer.id)}
          disabled={loading}
          className="p-2 hover:bg-slate-800 rounded-lg transition-colors"
        >
          <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <Loader2 className="w-8 h-8 mx-auto mb-4 animate-spin text-purple-400" />
          <p>Discovering projects...</p>
        </div>
      ) : discoveredProjects.length === 0 ? (
        <div className="text-center py-12 text-slate-400">
          <FolderOpen className="w-12 h-12 mx-auto mb-4 opacity-50" />
          <p>No projects found</p>
          <p className="text-sm">Click refresh to scan again</p>
        </div>
      ) : (
        <div className="space-y-2">
          {discoveredProjects.map((project, i) => (
            <div
              key={i}
              className="flex items-center justify-between p-4 bg-slate-800/50 border border-slate-700 rounded-xl hover:border-purple-500 cursor-pointer transition-all"
            >
              <div className="flex items-center gap-3">
                <FileCode className="w-5 h-5 text-blue-400" />
                <div>
                  <h4 className="font-medium">{project.name || project.full_name || 'Project'}</h4>
                  <p className="text-xs text-slate-400">
                    {project.framework || project.role || project.type || ''}
                  </p>
                </div>
              </div>
              <button className="px-4 py-2 bg-purple-600 hover:bg-purple-500 rounded-lg text-sm transition-colors">
                Import
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Delete connection option */}
      <div className="pt-4 border-t border-slate-700">
        <button
          onClick={(e) => handleDeleteServer(selectedServer.id, e)}
          className="text-sm text-red-400 hover:text-red-300 flex items-center gap-2"
        >
          <Trash2 className="w-4 h-4" />
          Remove this connection
        </button>
      </div>
    </div>
  )

  return (
    <div className="h-full overflow-y-auto bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-8">
      <div className="max-w-5xl mx-auto">
        {/* Title */}
        <div className="flex items-center gap-3 mb-6">
          <Download className="w-8 h-8 text-purple-400" />
          <h1 className="text-2xl font-bold text-white">Import Project</h1>
        </div>
        {/* Content */}
        <div>
          {/* Messages */}
          {error && (
            <div className="mb-4 p-3 bg-red-500/20 border border-red-500/50 rounded-lg text-red-400 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 flex-shrink-0" />
              <span className="flex-1">{error}</span>
              <button onClick={() => setError(null)}><X className="w-4 h-4" /></button>
            </div>
          )}

          {success && (
            <div className="mb-4 p-3 bg-green-500/20 border border-green-500/50 rounded-lg text-green-400 flex items-center gap-2">
              <Check className="w-4 h-4" />
              {success}
            </div>
          )}

          {/* Step Content */}
          {step === 'categories' && renderCategories()}
          {step === 'providers' && renderProviders()}
          {step === 'add' && renderAddForm()}
          {step === 'projects' && renderProjects()}
        </div>
      </div>
    </div>
  )
}
