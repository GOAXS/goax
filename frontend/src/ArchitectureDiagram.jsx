import { useState, useRef, useEffect } from 'react'
import { 
  TrendingUp, Sparkles, DollarSign, Info, MessageSquare, X, Send, Loader, Move, 
  Cloud, Zap, Database, Server, Shield, Globe, BarChart, Settings, ChevronDown,
  Check, AlertCircle, ArrowRight, RefreshCw, Plus, Trash2, Copy
} from 'lucide-react'

export default function ArchitectureDiagram() {
  const [loading, setLoading] = useState(false)
  const [cloudProvider, setCloudProvider] = useState('gcp')
  const [showComparison, setShowComparison] = useState(false)
  const [selectedNode, setSelectedNode] = useState(null)
  const [showExplanation, setShowExplanation] = useState(false)
  const [comment, setComment] = useState('')
  const [nodes, setNodes] = useState([])
  const [dragging, setDragging] = useState(null)
  const [selectedAI, setSelectedAI] = useState('claude')
  const containerRef = useRef(null)

  // Cloud Provider Services Catalog
  const [showServiceCatalog, setShowServiceCatalog] = useState(false)
  const serviceCatalog = {
    gcp: {
      name: 'Google Cloud',
      logo: '☁️',
      color: 'from-blue-500 to-cyan-500',
      services: [
        { id: 'compute-engine', name: 'Compute Engine', icon: '⚙️', category: 'compute', price: '$24/mo', description: 'Virtual machines in the cloud' },
        { id: 'cloud-run', name: 'Cloud Run', icon: '🏃', category: 'compute', price: '$15/mo', description: 'Serverless containers' },
        { id: 'app-engine', name: 'App Engine', icon: '🚀', category: 'compute', price: '$18/mo', description: 'Fully managed app platform' },
        { id: 'cloud-sql', name: 'Cloud SQL', icon: '🗄️', category: 'database', price: '$25/mo', description: 'Managed PostgreSQL, MySQL' },
        { id: 'firestore', name: 'Firestore', icon: '🔥', category: 'database', price: '$10/mo', description: 'NoSQL document database' },
        { id: 'cloud-storage', name: 'Cloud Storage', icon: '💾', category: 'storage', price: '$5/mo', description: 'Object storage' },
        { id: 'cloud-cdn', name: 'Cloud CDN', icon: '🌐', category: 'networking', price: '$8/mo', description: 'Content delivery network' },
        { id: 'load-balancer', name: 'Load Balancer', icon: '⚖️', category: 'networking', price: '$12/mo', description: 'Distribute traffic' },
      ]
    },
    aws: {
      name: 'Amazon AWS',
      logo: '🟧',
      color: 'from-orange-500 to-yellow-500',
      services: [
        { id: 'ec2', name: 'EC2', icon: '💻', category: 'compute', price: '$28/mo', description: 'Virtual servers' },
        { id: 'lambda', name: 'Lambda', icon: 'λ', category: 'compute', price: '$12/mo', description: 'Serverless functions' },
        { id: 'ecs', name: 'ECS', icon: '📦', category: 'compute', price: '$20/mo', description: 'Container orchestration' },
        { id: 'rds', name: 'RDS', icon: '🗄️', category: 'database', price: '$30/mo', description: 'Managed databases' },
        { id: 'dynamodb', name: 'DynamoDB', icon: '⚡', category: 'database', price: '$15/mo', description: 'NoSQL database' },
        { id:'s3', name: 'S3', icon: '🪣', category: 'storage', price: '$6/mo', description: 'Object storage' },
        { id: 'cloudfront', name: 'CloudFront', icon: '🌐', category: 'networking', price: '$10/mo', description: 'CDN service' },
        { id: 'elb', name: 'ELB', icon: '⚖️', category: 'networking', price: '$15/mo', description: 'Load balancing' },
      ]
    },
    azure: {
      name: 'Microsoft Azure',
      logo: '🔷',
      color: 'from-blue-600 to-indigo-600',
      services: [
        { id: 'vm', name: 'Virtual Machines', icon: '💻', category: 'compute', price: '$26/mo', description: 'Cloud VMs' },
        { id: 'functions', name: 'Functions', icon: '⚡', category: 'compute', price: '$10/mo', description: 'Serverless compute' },
        { id: 'aks', name: 'AKS', icon: '☸️', category: 'compute', price: '$22/mo', description: 'Kubernetes service' },
        { id: 'sql-database', name: 'SQL Database', icon: '🗄️', category: 'database', price: '$28/mo', description: 'Managed SQL' },
        { id: 'cosmos-db', name: 'Cosmos DB', icon: '🌌', category: 'database', price: '$20/mo', description: 'Multi-model database' },
        { id: 'blob-storage', name: 'Blob Storage', icon: '💾', category: 'storage', price: '$7/mo', description: 'Object storage' },
        { id: 'cdn', name: 'CDN', icon: '🌐', category: 'networking', price: '$9/mo', description: 'Content delivery' },
        { id: 'load-balancer-az', name: 'Load Balancer', icon: '⚖️', category: 'networking', price: '$14/mo', description: 'Traffic distribution' },
      ]
    }
  }

  // AI Services
  const aiServices = {
    claude: {
      name: 'Claude (Anthropic)',
      icon: '🤖',
      color: 'from-purple-500 to-pink-500',
      strength: 'System design & architecture planning',
      cost: '$15/1M tokens'
    },
    gpt4: {
      name: 'GPT-4 (OpenAI)',
      icon: '🧠',
      color: 'from-green-500 to-emerald-500',
      strength: 'Validation & best practices',
      cost: '$30/1M tokens'
    },
    gemini: {
      name: 'Gemini Pro (Google)',
      icon: '✨',
      color: 'from-blue-500 to-cyan-500',
      strength: 'Cost optimization',
      cost: '$7/1M tokens'
    }
  }

  // Default nodes
  const defaultNodes = [
    {
      id: 'frontend',
      name: 'React Frontend',
      type: 'frontend',
      provider: cloudProvider,
      service: 'cloud-run',
      cost: '$12/mo',
      costBreakdown: { hosting: '$8', cdn: '$4' },
      position: { x: 100, y: 100 },
      color: 'from-purple-500 to-pink-500',
      icon: '⚛️',
      status: 'online'
    },
    {
      id: 'backend',
      name: 'FastAPI Backend',
      type: 'backend',
      provider: cloudProvider,
      service: 'compute-engine',
      cost: '$25/mo',
      costBreakdown: { compute: '$20', storage: '$5' },
      position: { x: 400, y: 100 },
      color: 'from-blue-500 to-cyan-500',
      icon: '🚀',
      status: 'online'
    },
    {
      id: 'database',
      name: 'PostgreSQL DB',
      type: 'database',
      provider: cloudProvider,
      service: 'cloud-sql',
      cost: '$28/mo',
      costBreakdown: { instance: '$20', backups: '$8' },
      position: { x: 400, y: 320 },
      color: 'from-green-500 to-emerald-500',
      icon: '🗄️',
      status: 'online'
    },
    {
      id: 'ai',
      name: 'Claude API',
      type: 'ai',
      provider: 'anthropic',
      service: 'claude',
      cost: '$50/mo',
      costBreakdown: { requests: '$45', cache: '$5' },
      position: { x: 700, y: 100 },
      color: 'from-orange-500 to-red-500',
      icon: '🤖',
      status: 'online'
    },
    {
      id: 'storage',
      name: 'Cloud Storage',
      type: 'storage',
      provider: cloudProvider,
      service: 'cloud-storage',
      cost: '$6/mo',
      costBreakdown: { data: '$4', bandwidth: '$2' },
      position: { x: 700, y: 320 },
      color: 'from-indigo-500 to-purple-500',
      icon: '☁️',
      status: 'online'
    }
  ]

// Load services from backend
useEffect(() => {
  fetch('http://35.212.62.247:8000/api/tools/cloud-services')
    .then(res => res.json())
    .then(data => {
      if (!data.error) {
        setServiceCatalog(data)
        console.log('✅ Loaded services:', Object.keys(data).map(k => `${k}: ${data[k].services.length}`))
      }
    })
    .catch(err => console.log('Using default catalog'))
}, [])

  useEffect(() => {
    setNodes(defaultNodes)
  }, [cloudProvider])

  const addServiceToArchitecture = (service) => {
    const newNode = {
      id: `${service.id}-${Date.now()}`,
      name: service.name,
      type: service.category,
      provider: cloudProvider,
      service: service.id,
      cost: service.price,
      costBreakdown: { service: service.price },
      position: { x: 100 + nodes.length * 150, y: 100 },
      color: serviceCatalog[cloudProvider].color,
      icon: service.icon,
      status: 'online'
    }
    setNodes([...nodes, newNode])
    setShowServiceCatalog(false)
  }

  const removeNode = (nodeId) => {
    setNodes(nodes.filter(n => n.id !== nodeId))
  }

  const duplicateNode = (node) => {
    const newNode = {
      ...node,
      id: `${node.id}-copy-${Date.now()}`,
      position: { x: node.position.x + 50, y: node.position.y + 50 }
    }
    setNodes([...nodes, newNode])
  }

  const submitComment = async () => {
    if (!comment.trim()) return
    alert(`✅ Comment sent to ${aiServices[selectedAI].name} for analysis!`)
    setComment('')
  }

  const handleMouseDown = (e, node) => {
    if (e.target.closest('.node-action-btn')) return
    setDragging({ node, offsetX: e.clientX - node.position.x, offsetY: e.clientY - node.position.y })
  }

  const handleMouseMove = (e) => {
    if (!dragging || !containerRef.current) return
    const container = containerRef.current.getBoundingClientRect()
    const newX = Math.max(0, Math.min(e.clientX - container.left - dragging.offsetX, container.width - 220))
    const newY = Math.max(0, Math.min(e.clientY - container.top - dragging.offsetY, container.height - 180))
    
    setNodes(prev => prev.map(n => 
      n.id === dragging.node.id 
        ? { ...n, position: { x: newX, y: newY } }
        : n
    ))
  }

  const handleMouseUp = () => setDragging(null)

  useEffect(() => {
    if (dragging) {
      window.addEventListener('mousemove', handleMouseMove)
      window.addEventListener('mouseup', handleMouseUp)
      return () => {
        window.removeEventListener('mousemove', handleMouseMove)
        window.removeEventListener('mouseup', handleMouseUp)
      }
    }
  }, [dragging])

  const totalCost = nodes.reduce((sum, node) => {
    const cost = parseFloat(node.cost.replace(/[^0-9.]/g, ''))
    return sum + cost
  }, 0)

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
        <div className="text-center">
          <Loader className="w-16 h-16 text-blue-500 animate-spin mx-auto mb-4" />
          <p className="text-white text-xl">Getting AI Recommendations...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="h-full bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 relative overflow-hidden">
      {/* Header */}
      <div className="absolute top-0 left-0 right-0 bg-slate-900/95 backdrop-blur-xl border-b border-slate-700 px-6 py-4 z-20">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white mb-1 flex items-center gap-2">
              <TrendingUp className="w-6 h-6 text-blue-400" />
              Architecture Designer
            </h1>
            <p className="text-slate-400 text-sm">Drag components • Click for details • Get AI recommendations</p>
          </div>
          
          <div className="flex items-center gap-3">
            {/* Cloud Provider Selector */}
            <div className="relative">
              <select
                value={cloudProvider}
                onChange={(e) => setCloudProvider(e.target.value)}
                className="px-4 py-2 bg-slate-800 border border-slate-600 rounded-lg text-white font-semibold appearance-none cursor-pointer pr-10"
              >
                <option value="gcp">☁️ Google Cloud</option>
                <option value="aws">🟧 AWS</option>
                <option value="azure">🔷 Azure</option>
              </select>
              <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            {/* Total Cost */}
            <div className="bg-slate-800 px-5 py-2 rounded-lg border border-slate-700">
              <div className="text-xs text-slate-400">Monthly Cost</div>
              <div className="text-xl font-bold text-white flex items-center gap-1">
                <DollarSign className="w-4 h-4 text-green-400" />
                {totalCost.toFixed(2)}
              </div>
            </div>

            {/* Actions */}
            <button
              onClick={() => setShowServiceCatalog(true)}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg flex items-center gap-2 transition-all"
            >
              <Plus className="w-4 h-4" />
              Add Service
            </button>

            <button
              onClick={() => setShowComparison(true)}
              className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-lg flex items-center gap-2 transition-all"
            >
              <BarChart className="w-4 h-4" />
              Compare
            </button>
          </div>
        </div>
      </div>

      {/* Canvas */}
      <div 
        ref={containerRef}
        className="absolute inset-0 top-20"
        style={{ 
          backgroundImage: 'radial-gradient(circle, rgba(71, 85, 105, 0.2) 1px, transparent 1px)',
          backgroundSize: '30px 30px'
        }}
      >
        {/* Connection Lines */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ zIndex: 1 }}>
          <defs>
            <marker id="arrowhead" markerWidth="10" markerHeight="10" refX="9" refY="3" orient="auto">
              <polygon points="0 0, 10 3, 0 6" fill="rgba(139, 92, 246, 0.5)" />
            </marker>
          </defs>
          {nodes.length > 1 && nodes.slice(0, -1).map((node, i) => {
            const nextNode = nodes[i + 1]
            if (!nextNode) return null
            return (
              <line
                key={`${node.id}-${nextNode.id}`}
                x1={node.position.x + 110}
                y1={node.position.y + 90}
                x2={nextNode.position.x + 110}
                y2={nextNode.position.y + 90}
                stroke="rgba(139, 92, 246, 0.3)"
                strokeWidth="2"
                strokeDasharray="5,5"
                markerEnd="url(#arrowhead)"
              >
                <animate attributeName="stroke-dashoffset" from="10" to="0" dur="1s" repeatCount="indefinite" />
              </line>
            )
          })}
        </svg>

        {/* Nodes */}
        {nodes.map(node => (
          <div
            key={node.id}
            onMouseDown={(e) => handleMouseDown(e, node)}
            style={{
              position: 'absolute',
              left: node.position.x,
              top: node.position.y,
              cursor: dragging?.node.id === node.id ? 'grabbing' : 'grab',
              zIndex: 10
            }}
            className="w-[220px] group"
          >
            <div className={`bg-gradient-to-br ${node.color} p-[2px] rounded-2xl shadow-2xl transform transition-all duration-200 hover:scale-105`}>
              <div className="bg-slate-900 rounded-2xl p-4 h-full relative">
                <div className="absolute top-2 right-2 flex items-center gap-1">
                  <div className={`w-2 h-2 rounded-full ${node.status === 'online' ? 'bg-green-400 animate-pulse' : 'bg-red-400'}`} />
                  <Move className="w-3 h-3 text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>

                <div className="flex items-start justify-between mb-3">
                  <span className="text-3xl">{node.icon}</span>
                  <button
                    onClick={() => removeNode(node.id)}
                    className="node-action-btn p-1 hover:bg-red-600 rounded opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Trash2 className="w-3 h-3 text-white" />
                  </button>
                </div>
                
                <h3 className="text-white font-bold text-base mb-1">{node.name}</h3>
                <p className="text-xs text-slate-400 mb-3">{serviceCatalog[node.provider]?.name || node.provider}</p>
                
                <div className="flex items-center gap-2 mb-4">
                  <DollarSign className="w-4 h-4 text-green-400" />
                  <span className="text-xl font-bold text-white">{node.cost}</span>
                </div>

                <div className="flex gap-1">
                  <button
                    onClick={() => {
                      setSelectedNode(node)
                      setShowExplanation(true)
                    }}
                    className="node-action-btn flex-1 px-2 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs rounded-lg flex items-center justify-center gap-1 transition-colors"
                  >
                    <Info className="w-3 h-3" />
                    Details
                  </button>
                  <button
                    onClick={() => duplicateNode(node)}
                    className="node-action-btn px-2 py-1.5 bg-purple-600 hover:bg-purple-700 text-white text-xs rounded-lg flex items-center justify-center transition-colors"
                  >
                    <Copy className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Service Catalog Sidebar */}
      {showServiceCatalog && (
        <div className="fixed right-0 top-0 bottom-0 w-96 bg-slate-900 border-l border-slate-700 z-30 overflow-y-auto shadow-2xl">
          <div className="sticky top-0 bg-slate-900 border-b border-slate-700 p-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <span className="text-2xl">{serviceCatalog[cloudProvider].logo}</span>
                {serviceCatalog[cloudProvider].name}
              </h2>
              <button onClick={() => setShowServiceCatalog(false)} className="p-2 hover:bg-slate-800 rounded-lg">
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            <p className="text-sm text-slate-400">Click any service to add to your architecture</p>
          </div>

          <div className="p-4 space-y-3">
            {['compute', 'database', 'storage', 'networking'].map(category => (
              <div key={category}>
                <h3 className="text-sm font-semibold text-slate-400 uppercase mb-2">{category}</h3>
                {serviceCatalog[cloudProvider].services
                  .filter(s => s.category === category)
                  .map(service => (
                    <button
                      key={service.id}
                      onClick={() => addServiceToArchitecture(service)}
                      className="w-full p-3 bg-slate-800 hover:bg-slate-700 rounded-lg text-left transition-colors mb-2"
                    >
                      <div className="flex items-start justify-between mb-1">
                        <div className="flex items-center gap-2">
                          <span className="text-2xl">{service.icon}</span>
                          <span className="text-white font-semibold">{service.name}</span>
                        </div>
                        <span className="text-green-400 font-bold text-sm">{service.price}</span>
                      </div>
                      <p className="text-xs text-slate-400 ml-10">{service.description}</p>
                    </button>
                  ))}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Cloud Comparison Modal */}
      {showComparison && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-8">
          <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-2xl border border-slate-700 shadow-2xl max-w-5xl w-full max-h-[85vh] overflow-hidden">
            <div className="bg-slate-800 px-6 py-4 border-b border-slate-700 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-white">Cloud Provider Comparison</h2>
              <button onClick={() => setShowComparison(false)} className="p-2 hover:bg-slate-700 rounded-lg">
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto max-h-[calc(85vh-80px)]">
              <div className="grid grid-cols-3 gap-4 mb-6">
                {Object.entries(serviceCatalog).map(([key, provider]) => (
                  <div
                    key={key}
                    className={`p-4 rounded-xl border-2 transition-all cursor-pointer ${
                      cloudProvider === key 
                        ? 'bg-blue-900/20 border-blue-500' 
                        : 'bg-slate-800/50 border-slate-700 hover:border-slate-600'
                    }`}
                    onClick={() => {
                      setCloudProvider(key)
                      setShowComparison(false)
                    }}
                  >
                    <div className="text-center">
                      <div className="text-4xl mb-2">{provider.logo}</div>
                      <h3 className="text-white font-bold mb-1">{provider.name}</h3>
                      {cloudProvider === key && (
                        <div className="flex items-center justify-center gap-1 text-blue-400 text-sm">
                          <Check className="w-4 h-4" />
                          Current
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Cost Comparison */}
              <div className="bg-slate-800/50 rounded-xl overflow-hidden">
                <table className="w-full">
                  <thead className="bg-slate-700">
                    <tr>
                      <th className="px-4 py-3 text-left text-white font-semibold">Service Type</th>
                      <th className="px-4 py-3 text-center text-white font-semibold">☁️ GCP</th>
                      <th className="px-4 py-3 text-center text-white font-semibold">🟧 AWS</th>
                      <th className="px-4 py-3 text-center text-white font-semibold">🔷 Azure</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-t border-slate-700">
                      <td className="px-4 py-3 text-slate-300">Compute (VM)</td>
                      <td className="px-4 py-3 text-center text-green-400">$24/mo</td>
                      <td className="px-4 py-3 text-center text-yellow-400">$28/mo</td>
                      <td className="px-4 py-3 text-center text-blue-400">$26/mo</td>
                    </tr>
                    <tr className="border-t border-slate-700">
                      <td className="px-4 py-3 text-slate-300">Managed Database</td>
                      <td className="px-4 py-3 text-center text-green-400">$25/mo</td>
                      <td className="px-4 py-3 text-center text-yellow-400">$30/mo</td>
                      <td className="px-4 py-3 text-center text-blue-400">$28/mo</td>
                    </tr>
                    <tr className="border-t border-slate-700">
                      <td className="px-4 py-3 text-slate-300">Object Storage</td>
                      <td className="px-4 py-3 text-center text-green-400">$5/mo</td>
                      <td className="px-4 py-3 text-center text-yellow-400">$6/mo</td>
                      <td className="px-4 py-3 text-center text-blue-400">$7/mo</td>
                    </tr>
                    <tr className="border-t border-slate-700">
                      <td className="px-4 py-3 text-slate-300">CDN</td>
                      <td className="px-4 py-3 text-center text-green-400">$8/mo</td>
                      <td className="px-4 py-3 text-center text-yellow-400">$10/mo</td>
                      <td className="px-4 py-3 text-center text-blue-400">$9/mo</td>
                    </tr>
                    <tr className="border-t border-slate-700 bg-slate-700/30">
                      <td className="px-4 py-3 text-white font-bold">Total (Basic Stack)</td>
                      <td className="px-4 py-3 text-center text-green-400 font-bold">$62/mo</td>
                      <td className="px-4 py-3 text-center text-yellow-400 font-bold">$74/mo</td>
                      <td className="px-4 py-3 text-center text-blue-400 font-bold">$70/mo</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* AI Recommendation */}
              <div className="mt-6 bg-purple-900/20 border border-purple-500 rounded-xl p-4">
                <div className="flex items-start gap-3">
                  <Sparkles className="w-6 h-6 text-purple-400 flex-shrink-0 mt-1" />
                  <div>
                    <h4 className="text-white font-semibold mb-2">Claude's Recommendation</h4>
                    <p className="text-slate-300 text-sm leading-relaxed">
                      Based on your architecture, <strong>Google Cloud Platform</strong> offers the best value 
                      at 16% lower cost. However, AWS provides broader service selection, and Azure excels in 
                      enterprise integration. Your choice should depend on your team's expertise and specific requirements.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Node Details Modal with Multi-AI */}
      {showExplanation && selectedNode && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-8">
          <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-2xl border border-slate-700 shadow-2xl max-w-3xl w-full max-h-[85vh] overflow-hidden">
            <div className="bg-slate-800 px-6 py-4 border-b border-slate-700 flex items-center justify-between">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <span className="text-2xl">{selectedNode.icon}</span>
                {selectedNode.name}
              </h2>
              <button onClick={() => { setShowExplanation(false); setComment('') }} className="p-2 hover:bg-slate-700 rounded-lg">
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto max-h-[calc(85vh-200px)]">
              {/* Cost Breakdown */}
              <div className="mb-6">
                <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
                  <DollarSign className="w-5 h-5 text-green-400" />
                  Cost Breakdown
                </h3>
                <div className="bg-slate-800/50 rounded-xl p-4 space-y-2">
                  {Object.entries(selectedNode.costBreakdown).map(([key, value]) => (
                    <div key={key} className="flex justify-between items-center">
                      <span className="text-slate-400 capitalize">{key}</span>
                      <span className="text-white font-bold">{value}/mo</span>
                    </div>
                  ))}
                  <div className="pt-2 border-t border-slate-700 flex justify-between items-center">
                    <span className="text-white font-semibold">Total</span>
                    <span className="text-green-400 font-bold text-xl">{selectedNode.cost}</span>
                  </div>
                </div>
              </div>

              {/* Multi-AI Analysis */}
              <div className="mb-6">
                <h3 className="text-white font-semibold mb-3">AI Analysis & Recommendations</h3>
                
                {/* AI Selector */}
                <div className="flex gap-2 mb-4">
                  {Object.entries(aiServices).map(([key, ai]) => (
                    <button
                      key={key}
                      onClick={() => setSelectedAI(key)}
                      className={`flex-1 px-3 py-2 rounded-lg transition-all ${
                        selectedAI === key
                          ? `bg-gradient-to-r ${ai.color} text-white`
                          : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                      }`}
                    >
                      <div className="text-xl mb-1">{ai.icon}</div>
                      <div className="text-xs font-semibold">{ai.name.split(' ')[0]}</div>
                    </button>
                  ))}
                </div>

                {/* Selected AI Analysis */}
                <div className={`bg-gradient-to-br ${aiServices[selectedAI].color} p-[2px] rounded-xl`}>
                  <div className="bg-slate-900 rounded-xl p-4">
                    <div className="flex items-center gap-2 mb-3">
                      <span className="text-2xl">{aiServices[selectedAI].icon}</span>
                      <div>
                        <div className="text-white font-bold">{aiServices[selectedAI].name}</div>
                        <div className="text-xs text-slate-400">{aiServices[selectedAI].strength}</div>
                      </div>
                    </div>
                    <p className="text-slate-300 text-sm leading-relaxed">
                      {selectedAI === 'claude' && `This ${selectedNode.type} component is well-architected. Consider auto-scaling for cost optimization during low-traffic periods.`}
                      {selectedAI === 'gpt4' && `Solid choice. For variable workloads, serverless alternatives could reduce costs by 40-60%.`}
                      {selectedAI === 'gemini' && `Cost optimization: Reduce to ${(parseFloat(selectedNode.cost.replace(/[^0-9.]/g, '')) * 0.7).toFixed(2)}/mo with reserved capacity.`}
                    </p>
                  </div>
                </div>
              </div>

              {/* User Feedback */}
              <div>
                <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
                  <MessageSquare className="w-5 h-5 text-blue-400" />
                  Ask {aiServices[selectedAI].name.split(' ')[0]}
                </h3>
                <div className="bg-slate-800/50 rounded-xl p-4">
                  <textarea
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder={`Ask about scaling, costs, alternatives...`}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500 min-h-[100px] resize-none"
                  />
                  <button
                    onClick={submitComment}
                    disabled={!comment.trim()}
                    className={`mt-3 w-full px-4 py-3 bg-gradient-to-r ${aiServices[selectedAI].color} hover:opacity-90 disabled:opacity-50 text-white font-semibold rounded-lg flex items-center justify-center gap-2 transition-all`}
                  >
                    <Send className="w-4 h-4" />
                    Send to {aiServices[selectedAI].name.split(' ')[0]}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
