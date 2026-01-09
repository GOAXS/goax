import { useState, useEffect } from 'react'
import { 
  Rocket, Cloud, Server, Database, Globe, Zap,
  Check, X, Loader2, ChevronRight,
  ExternalLink, Trash2
} from 'lucide-react'

const PROVIDER_ICONS = {
  aws: '🟠', gcp: '🔵', azure: '🟦', digitalocean: '💧',
  vercel: '▲', netlify: '🌐', supabase: '🟩', cloudflare: '🟧', oracle: '🔴'
}

const PROVIDERS = [
  { id: 'vercel', name: 'Vercel', desc: 'Best for React/Next.js', cost: '$0-20/mo' },
  { id: 'netlify', name: 'Netlify', desc: 'Great for static sites', cost: '$0-19/mo' },
  { id: 'cloudflare', name: 'Cloudflare Pages', desc: 'Fast edge hosting', cost: '$0-20/mo' },
  { id: 'aws', name: 'AWS', desc: 'Full cloud infrastructure', cost: '$5-50/mo' },
  { id: 'gcp', name: 'Google Cloud', desc: 'Google infrastructure', cost: '$5-50/mo' },
  { id: 'digitalocean', name: 'DigitalOcean', desc: 'Simple cloud', cost: '$4-24/mo' },
  { id: 'supabase', name: 'Supabase', desc: 'Backend + Database', cost: '$0-25/mo' },
  { id: 'oracle', name: 'Oracle Cloud', desc: 'Free forever tier!', cost: '$0' }
]

export default function ManagedDeploy({ projectId, projectName, onClose }) {
  const [step, setStep] = useState('templates')
  const [templates, setTemplates] = useState({})
  const [selectedTemplate, setSelectedTemplate] = useState(null)
  const [selectedProvider, setSelectedProvider] = useState(null)
  const [deployments, setDeployments] = useState([])
  const [currentDeployment, setCurrentDeployment] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [useOwnAccount, setUseOwnAccount] = useState(false)
  const [credentials, setCredentials] = useState({})

  const getAuthHeaders = () => {
    const token = localStorage.getItem('goax_token')
    return token ? { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' } : {}
  }

  useEffect(() => {
    fetchTemplates()
    fetchDeployments()
  }, [])

  const fetchTemplates = async () => {
    try {
      const res = await fetch('http://35.212.62.247:8000/api/infrastructure/templates')
      const data = await res.json()
      setTemplates(data.templates || {})
    } catch (err) {
      console.error('Failed to fetch templates:', err)
    }
  }

  const fetchDeployments = async () => {
    try {
      const res = await fetch('http://35.212.62.247:8000/api/infrastructure/deployments', {
        headers: getAuthHeaders()
      })
      const data = await res.json()
      setDeployments(data.deployments || [])
    } catch (err) {
      console.error('Failed to fetch deployments:', err)
    }
  }

  const createDeployment = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('http://35.212.62.247:8000/api/infrastructure/create', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          project_id: projectId,
          provider: selectedProvider,
          template: selectedTemplate,
          options: { use_own_account: useOwnAccount, credentials: useOwnAccount ? credentials : undefined }
        })
      })
      const data = await res.json()
      if (data.success) {
        setCurrentDeployment(data)
        setStep('deploying')
        await deployCode(data.deployment_id)
      } else {
        setError(data.error)
      }
    } catch (err) {
      setError(err.message)
    }
    setLoading(false)
  }

  const deployCode = async (deploymentId) => {
    try {
      const res = await fetch(`http://35.212.62.247:8000/api/infrastructure/${deploymentId}/deploy`, {
        method: 'POST',
        headers: getAuthHeaders()
      })
      const data = await res.json()
      if (data.success) {
        setCurrentDeployment(prev => ({ ...prev, ...data }))
        setStep('done')
      }
    } catch (err) {
      setError(err.message)
    }
  }

  const deleteDeployment = async (deploymentId) => {
    if (!confirm('Delete this deployment?')) return
    try {
      await fetch(`http://35.212.62.247:8000/api/infrastructure/${deploymentId}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      })
      fetchDeployments()
    } catch (err) {
      console.error('Failed to delete:', err)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden">
        <div className="p-4 border-b border-slate-700 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Rocket className="w-6 h-6 text-orange-400" />
            <div>
              <h1 className="text-lg font-semibold">Deploy to Cloud</h1>
              <p className="text-xs text-slate-400">No SSH, no IPs - we handle everything</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-800 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
          {error && (
            <div className="mb-4 p-3 bg-red-500/20 border border-red-500/50 rounded-lg text-red-400">{error}</div>
          )}

          {deployments.length > 0 && step === 'templates' && (
            <div className="mb-6">
              <h3 className="text-sm font-medium text-slate-400 mb-3">Your Deployments</h3>
              <div className="space-y-2">
                {deployments.map(d => (
                  <div key={d.id} className="flex items-center justify-between p-3 bg-slate-800/50 border border-slate-700 rounded-lg">
                    <div className="flex items-center gap-3">
                      <span className="text-xl">{PROVIDER_ICONS[d.provider] || '☁️'}</span>
                      <div>
                        <div className="font-medium">{d.project_name || 'Project'}</div>
                        <div className="text-xs text-slate-400">{d.provider} • {d.status}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {d.deployment_url && (
                        <a href={d.deployment_url} target="_blank" rel="noopener noreferrer" className="p-2 hover:bg-slate-700 rounded-lg text-blue-400">
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      )}
                      <button onClick={() => deleteDeployment(d.id)} className="p-2 hover:bg-slate-700 rounded-lg text-red-400">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {step === 'templates' && (
            <div>
              <h2 className="text-lg font-semibold mb-4">What are you deploying?</h2>
              <div className="grid gap-3">
                {Object.entries(templates).map(([id, template]) => (
                  <div
                    key={id}
                    onClick={() => { setSelectedTemplate(id); setStep('providers'); }}
                    className="flex items-center justify-between p-4 bg-slate-800/50 border border-slate-700 rounded-xl cursor-pointer hover:border-slate-600"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                        {id === 'static_site' && <Globe className="w-6 h-6" />}
                        {id === 'react_app' && <Zap className="w-6 h-6" />}
                        {id === 'full_stack' && <Server className="w-6 h-6" />}
                        {id === 'ecommerce' && <Database className="w-6 h-6" />}
                        {id === 'api_backend' && <Cloud className="w-6 h-6" />}
                      </div>
                      <div>
                        <h3 className="font-semibold">{template.name}</h3>
                        <p className="text-sm text-slate-400">{template.description}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-green-400 font-medium">{template.estimated_cost}</div>
                      <ChevronRight className="w-5 h-5 text-slate-500 mt-1 ml-auto" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {step === 'providers' && (
            <div>
              <button onClick={() => setStep('templates')} className="flex items-center gap-2 text-slate-400 hover:text-white mb-4">
                <ChevronRight className="w-4 h-4 rotate-180" /> Back
              </button>
              <h2 className="text-lg font-semibold mb-4">Choose a Cloud Provider</h2>
              <div className="grid md:grid-cols-2 gap-3 mb-6">
                {PROVIDERS.map(provider => (
                  <div
                    key={provider.id}
                    onClick={() => { setSelectedProvider(provider.id); setStep('configure'); }}
                    className="flex items-center gap-3 p-4 bg-slate-800/50 border border-slate-700 rounded-xl cursor-pointer hover:border-slate-600"
                  >
                    <span className="text-2xl">{PROVIDER_ICONS[provider.id]}</span>
                    <div className="flex-1">
                      <h3 className="font-semibold">{provider.name}</h3>
                      <p className="text-xs text-slate-400">{provider.desc}</p>
                    </div>
                    <div className="text-sm text-green-400">{provider.cost}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {step === 'configure' && (
            <div>
              <button onClick={() => setStep('providers')} className="flex items-center gap-2 text-slate-400 hover:text-white mb-4">
                <ChevronRight className="w-4 h-4 rotate-180" /> Back
              </button>
              <div className="flex items-center gap-3 mb-6">
                <span className="text-4xl">{PROVIDER_ICONS[selectedProvider]}</span>
                <div>
                  <h2 className="text-lg font-semibold">Deploy to {PROVIDERS.find(p => p.id === selectedProvider)?.name}</h2>
                  <p className="text-sm text-slate-400">Configure your deployment</p>
                </div>
              </div>
              <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6 space-y-4">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input type="checkbox" checked={!useOwnAccount} onChange={() => setUseOwnAccount(false)} className="w-4 h-4" />
                  <div>
                    <div className="font-medium">GOAX Managed (Recommended)</div>
                    <div className="text-xs text-slate-400">We create and manage everything for you</div>
                  </div>
                </label>
                <label className="flex items-center gap-3 cursor-pointer">
                  <input type="checkbox" checked={useOwnAccount} onChange={() => setUseOwnAccount(true)} className="w-4 h-4" />
                  <div>
                    <div className="font-medium">Use My Own Account</div>
                    <div className="text-xs text-slate-400">Connect your existing cloud account</div>
                  </div>
                </label>
                {useOwnAccount && (
                  <div className="mt-4 pt-4 border-t border-slate-700">
                    <label className="block text-sm font-medium mb-1">API Key / Token</label>
                    <input
                      type="password"
                      value={credentials.api_key || ''}
                      onChange={(e) => setCredentials(c => ({ ...c, api_key: e.target.value }))}
                      className="w-full px-3 py-2 bg-slate-900 border border-slate-600 rounded-lg"
                      placeholder="Enter your API key"
                    />
                  </div>
                )}
                <div className="mt-4 pt-4 border-t border-slate-700">
                  <h4 className="text-sm font-medium mb-2">What we'll set up:</h4>
                  <div className="text-sm text-slate-400 space-y-1">
                    <div className="flex items-center gap-2"><Check className="w-4 h-4 text-green-400" /> Hosting infrastructure</div>
                    <div className="flex items-center gap-2"><Check className="w-4 h-4 text-green-400" /> SSL certificate (HTTPS)</div>
                    <div className="flex items-center gap-2"><Check className="w-4 h-4 text-green-400" /> CDN for fast loading</div>
                    <div className="flex items-center gap-2"><Check className="w-4 h-4 text-green-400" /> Automatic deployments</div>
                  </div>
                </div>
              </div>
              <button
                onClick={createDeployment}
                disabled={loading}
                className="w-full mt-6 py-3 bg-gradient-to-r from-orange-500 to-pink-500 rounded-lg font-medium flex items-center justify-center gap-2"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Rocket className="w-5 h-5" />}
                Deploy Now
              </button>
            </div>
          )}

          {step === 'deploying' && (
            <div className="text-center py-8">
              <Loader2 className="w-16 h-16 mx-auto mb-4 animate-spin text-orange-400" />
              <h2 className="text-xl font-bold mb-2">Deploying Your App</h2>
              <p className="text-slate-400">Setting up infrastructure and deploying code...</p>
              {currentDeployment?.provisioning_steps && (
                <div className="max-w-md mx-auto text-left mt-6">
                  {currentDeployment.provisioning_steps.map((s, i) => (
                    <div key={i} className="flex items-center gap-3 py-2">
                      {s.status === 'complete' ? <Check className="w-5 h-5 text-green-400" /> : <Loader2 className="w-5 h-5 animate-spin text-orange-400" />}
                      <span className={s.status === 'complete' ? 'text-slate-400' : 'text-white'}>{s.step}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {step === 'done' && (
            <div className="text-center py-8">
              <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-green-500/20 flex items-center justify-center">
                <Check className="w-10 h-10 text-green-400" />
              </div>
              <h2 className="text-2xl font-bold mb-2 text-green-400">Deployed!</h2>
              <p className="text-slate-400 mb-6">Your app is now live</p>
              {currentDeployment?.url && (
                <a href={currentDeployment.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-500 rounded-lg font-medium">
                  <ExternalLink className="w-5 h-5" /> Visit Your Site
                </a>
              )}
              <div className="mt-6">
                <button onClick={() => { setStep('templates'); fetchDeployments(); }} className="text-slate-400 hover:text-white">
                  Deploy Another Project
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
