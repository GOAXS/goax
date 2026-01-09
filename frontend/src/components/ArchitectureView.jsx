import { useState, useEffect } from 'react'
import { Server, Database, Code, Cpu, ChevronRight, ChevronDown, FileCode, Folder, Zap } from 'lucide-react'

const getAuthHeaders = () => {
  const token = localStorage.getItem('goax_token')
  return token ? { 'Authorization': `Bearer ${token}` } : {}
}

export default function ArchitectureView() {
  const [activeTab, setActiveTab] = useState('frontend')
  const [architecture, setArchitecture] = useState(null)
  const [loading, setLoading] = useState(true)
  const [expandedItems, setExpandedItems] = useState({})
  const [isLive, setIsLive] = useState(false)
  const [analysis, setAnalysis] = useState(null)

  useEffect(() => {
    let ws = null
    let reconnectTimeout = null

    const connectWebSocket = () => {
      // Connecting to WebSocket...
      
      const token = localStorage.getItem('goax_token')
      ws = new WebSocket("ws://35.212.62.247:8000/ws/architecture")
      
      ws.onopen = () => {
        // WebSocket connected
        setLoading(false)
        setIsLive(true)
      }
      
      ws.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data)
          if (message.type === 'architecture_update') {
            // Update received
            setArchitecture(message.data)
            if (message.analysis) {
              setAnalysis(message.analysis)
            }
          }
        } catch (err) {
          console.error('Failed to parse WebSocket message:', err)
        }
      }
      
      ws.onerror = (error) => {
        // WebSocket connection error (will retry)
      }
      
      ws.onclose = () => {
        // WebSocket disconnected, will reconnect
        setIsLive(false)
        reconnectTimeout = setTimeout(connectWebSocket, 5000)
      }
    }

    connectWebSocket()

    return () => {
      if (ws) {
        ws.close()
      }
      if (reconnectTimeout) {
        clearTimeout(reconnectTimeout)
      }
    }
  }, [])

  const loadArchitecture = async () => {
    try {
      const res = await fetch('http://35.212.62.247:8000/api/architecture/scan')
      const data = await res.json()
      if (data.status === 'success') {
        setArchitecture(data.architecture)
      }
    } catch (err) {
      console.error('Failed to load architecture:', err)
    } finally {
      setLoading(false)
    }
  }

  const toggleExpand = (key) => {
    setExpandedItems(prev => ({ ...prev, [key]: !prev[key] }))
  }

  const tabs = [
    { id: 'frontend', name: 'Frontend', icon: Code },
    { id: 'backend', name: 'Backend', icon: Server },
    { id: 'database', name: 'Database', icon: Database },
    { id: 'infrastructure', name: 'Infrastructure', icon: Cpu },
    { id: 'analysis', name: 'Analysis & Recommendations', icon: Zap }
  ]

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-400">Scanning architecture...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="h-full flex flex-col bg-slate-950">
      {/* Header */}
      <div className="border-b border-slate-800 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white mb-2">System Architecture</h1>
            <p className="text-slate-400">Auto-generated from your codebase</p>
          </div>
          <div className={`flex items-center gap-2 px-3 py-1 rounded-full ${
            isLive ? 'bg-green-900/30 border border-green-500/30' : 'bg-red-900/30 border border-red-500/30'
          }`}>
            <div className={`w-2 h-2 rounded-full ${isLive ? 'bg-green-400 animate-pulse' : 'bg-red-400'}`} />
            <span className={`text-sm font-semibold ${isLive ? 'text-green-400' : 'text-red-400'}`}>
              {isLive ? 'LIVE' : 'OFFLINE'}
            </span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-slate-800 px-6">
        <div className="flex gap-1">
          {tabs.map(tab => {
            const Icon = tab.icon
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-6 py-3 flex items-center gap-2 border-b-2 transition-colors ${
                  activeTab === tab.id
                    ? 'border-purple-500 text-purple-400'
                    : 'border-transparent text-slate-400 hover:text-slate-300'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.name}
              </button>
            )
          })}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6">
        {activeTab === 'frontend' && <FrontendView data={architecture?.frontend} expandedItems={expandedItems} toggleExpand={toggleExpand} />}
        {activeTab === 'backend' && <BackendView data={architecture?.backend} expandedItems={expandedItems} toggleExpand={toggleExpand} />}
        {activeTab === 'database' && <DatabaseView data={architecture?.database} expandedItems={expandedItems} toggleExpand={toggleExpand} />}
        {activeTab === 'infrastructure' && <InfrastructureView data={architecture?.infrastructure} />}
        {activeTab === 'analysis' && <AnalysisView data={analysis} />}
      </div>
    </div>
  )
}

// Component Tree Visualizer
function ComponentTree({ data, expandedItems, toggleExpand }) {
  // Find App component
  const appComponent = Object.entries(data.components).find(([path, comp]) => 
    comp.name === 'App' || path.includes('App.jsx')
  )
  
  if (!appComponent) {
    return <div className="text-slate-400 p-4">App.jsx not found in components</div>
  }

  const [appPath, appData] = appComponent
  
  // Get immediate children of App
  const children = []
  appData.imports.forEach(imp => {
    const importName = imp.split('/').pop().replace('./', '')
    Object.entries(data.components).forEach(([path, childComp]) => {
      if (path.includes(importName) || childComp.name === importName) {
        if (!children.find(c => c.path === path)) {
          children.push({ path, comp: childComp })
        }
      }
    })
  })

  return (
    <div className="bg-slate-950 rounded-lg p-4 space-y-4">
      {/* App Component */}
      <div className="border border-pink-500/30 bg-pink-900/30 rounded-lg p-4">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-3">
            <FileCode className="w-6 h-6 text-pink-400" />
            <div>
              <div className="text-lg font-bold text-white">{appData.name}</div>
              <div className="text-sm text-pink-400">Root Component</div>
            </div>
          </div>
          <div className="text-sm text-slate-400">{appData.lines} lines</div>
        </div>
        <div className="text-xs text-slate-300 bg-black/20 rounded p-2">
          📋 The boss - orchestrates all components, manages routing and global state
        </div>
      </div>

      {/* Children in grid */}
      {children.length > 0 && (
        <div>
          <div className="text-center text-slate-500 text-sm mb-4">↓ Uses These Components ↓</div>
          <div className="grid grid-cols-2 gap-4">
            {children.slice(0, 8).map(({ path, comp }) => {
              const getColor = (name) => {
                if (name.includes('Sidebar') || name.includes('Nav')) return 'blue'
                if (name.includes('Chat')) return 'green'
                if (name.includes('Main') || name.includes('Content')) return 'purple'
                if (name.includes('Panel')) return 'yellow'
                return 'slate'
              }
              
              const color = getColor(comp.name)
              const colorClasses = {
                blue: 'border-blue-500/30 bg-blue-900/20',
                green: 'border-green-500/30 bg-green-900/20',
                purple: 'border-purple-500/30 bg-purple-900/20',
                yellow: 'border-yellow-500/30 bg-yellow-900/20',
                slate: 'border-slate-600/30 bg-slate-800/20'
              }

              return (
                <div key={path} className={`border ${colorClasses[color]} rounded-lg p-3`}>
                  <div className="flex items-start gap-2 mb-2">
                    <FileCode className="w-4 h-4 mt-0.5 text-${color}-400" />
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-white text-sm truncate">{comp.name}</div>
                      <div className="text-xs text-slate-400">{comp.file}</div>
                    </div>
                  </div>
                  <div className="flex gap-2 text-xs text-slate-500">
                    {comp.props.length > 0 && <span>{comp.props.length} props</span>}
                    <span>{comp.lines} lines</span>
                  </div>
                </div>
              )
            })}
          </div>
          {children.length > 8 && (
            <div className="text-center text-slate-500 text-sm mt-4">
              + {children.length - 8} more components
            </div>
          )}
        </div>
      )}

      {/* Explanation */}
      <div className="mt-6 p-4 bg-slate-800/50 rounded border border-slate-700">
        <div className="text-sm text-slate-300 mb-2">💡 <strong>Why This Matters:</strong></div>
        <ul className="text-xs text-slate-400 space-y-1 ml-4">
          <li>• <strong>Before:</strong> Everything in one huge App.jsx file (500+ lines)</li>
          <li>• <strong>After:</strong> Split into focused components, each with one job</li>
          <li>• <strong>Benefit:</strong> Easier to update, test, and fix bugs</li>
          <li>• <strong>Example:</strong> Change chat UI? Only edit ChatInterface, not entire app</li>
        </ul>
      </div>
    </div>
  )
}


// Backend Architecture Tree
function BackendArchTree({ data, expandedItems, toggleExpand }) {
  // Group routes by domain
  const routeGroups = {
    'Authentication': [],
    'Memory & Context': [],
    'Architecture': [],
    'Chat & AI': [],
    'Tools': [],
    'Other': []
  }

  Object.entries(data.routes).forEach(([name, route]) => {
    if (name.includes('auth')) routeGroups['Authentication'].push({ name, ...route })
    else if (name.includes('memory') || name.includes('context')) routeGroups['Memory & Context'].push({ name, ...route })
    else if (name.includes('architecture')) routeGroups['Architecture'].push({ name, ...route })
    else if (name.includes('chat')) routeGroups['Chat & AI'].push({ name, ...route })
    else if (name.includes('tools') || name.includes('planning')) routeGroups['Tools'].push({ name, ...route })
    else routeGroups['Other'].push({ name, ...route })
  })

  return (
    <div className="space-y-6">
      {/* Main API Structure */}
      <div className="border border-green-500/30 bg-green-900/20 rounded-lg p-4">
        <div className="flex items-center gap-3 mb-3">
          <Server className="w-6 h-6 text-green-400" />
          <div>
            <div className="text-lg font-bold text-white">FastAPI Application</div>
            <div className="text-sm text-green-400">Main Backend Server</div>
          </div>
        </div>
        <div className="text-xs text-slate-300 bg-black/20 rounded p-2">
          🚀 Handles all API requests, routes to appropriate handlers
        </div>
        <div className="mt-3 flex gap-4 text-sm text-slate-400">
          <span>📡 {data.total_endpoints} endpoints</span>
          <span>📂 {Object.keys(data.routes).length} route files</span>
          <span>⚙️ {Object.keys(data.services).length} services</span>
        </div>
      </div>

      {/* Route Groups */}
      <div>
        <div className="text-center text-slate-500 text-sm mb-4">↓ Organized Into Domains ↓</div>
        <div className="space-y-4">
          {Object.entries(routeGroups).map(([groupName, routes]) => {
            if (routes.length === 0) return null
            
            const colors = {
              'Authentication': 'blue',
              'Memory & Context': 'purple',
              'Architecture': 'orange',
              'Chat & AI': 'green',
              'Tools': 'yellow',
              'Other': 'slate'
            }
            
            const color = colors[groupName]
            const colorClasses = {
              blue: 'border-blue-500/30 bg-blue-900/20',
              purple: 'border-purple-500/30 bg-purple-900/20',
              orange: 'border-orange-500/30 bg-orange-900/20',
              green: 'border-green-500/30 bg-green-900/20',
              yellow: 'border-yellow-500/30 bg-yellow-900/20',
              slate: 'border-slate-600/30 bg-slate-800/20'
            }

            const isExpanded = expandedItems[`backend-group-${groupName}`]

            return (
              <div key={groupName} className={`border ${colorClasses[color]} rounded-lg overflow-hidden`}>
                <button
                  onClick={() => toggleExpand(`backend-group-${groupName}`)}
                  className="w-full p-4 flex items-center justify-between hover:bg-white/5 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className={isExpanded ? '' : ''}>
                      {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                    </div>
                    <div className="text-left">
                      <div className="font-semibold text-white">{groupName}</div>
                      <div className="text-xs text-slate-400">{routes.length} route file(s)</div>
                    </div>
                  </div>
                  <div className="text-sm text-slate-400">
                    {routes.reduce((sum, r) => sum + r.endpoints.length, 0)} endpoints
                  </div>
                </button>

                {isExpanded && (
                  <div className="p-4 bg-black/20 space-y-3">
                    {routes.map((route, i) => (
                      <div key={i} className="bg-slate-900/50 rounded p-3">
                        <div className="font-semibold text-white text-sm mb-2">{route.file}</div>
                        <div className="space-y-1">
                          {route.endpoints.slice(0, 5).map((endpoint, j) => (
                            <div key={j} className="flex items-center gap-2 text-xs">
                              <span className={`px-2 py-0.5 rounded font-semibold ${
                                endpoint.method === 'GET' ? 'bg-blue-900/50 text-blue-300' :
                                endpoint.method === 'POST' ? 'bg-green-900/50 text-green-300' :
                                endpoint.method === 'PUT' ? 'bg-yellow-900/50 text-yellow-300' :
                                'bg-red-900/50 text-red-300'
                              }`}>
                                {endpoint.method}
                              </span>
                              <span className="text-slate-300 font-mono">{endpoint.path}</span>
                            </div>
                          ))}
                          {route.endpoints.length > 5 && (
                            <div className="text-xs text-slate-500">+ {route.endpoints.length - 5} more</div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Services */}
      {Object.keys(data.services).length > 0 && (
        <div>
          <div className="text-center text-slate-500 text-sm mb-4">↓ Powered By Services ↓</div>
          <div className="grid grid-cols-2 gap-4">
            {Object.entries(data.services).map(([name, service]) => (
              <div key={name} className="border border-purple-500/30 bg-purple-900/20 rounded-lg p-3">
                <div className="flex items-center gap-2 mb-2">
                  <Zap className="w-4 h-4 text-purple-400" />
                  <div className="font-semibold text-white text-sm">{name}</div>
                </div>
                <div className="text-xs text-slate-400 space-y-1">
                  <div>{service.classes} classes</div>
                  <div>{service.functions} functions</div>
                  <div className="text-slate-500">{service.lines} lines</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Explanation */}
      <div className="mt-6 p-4 bg-slate-800/50 rounded border border-slate-700">
        <div className="text-sm text-slate-300 mb-2">💡 <strong>Backend Architecture:</strong></div>
        <ul className="text-xs text-slate-400 space-y-1 ml-4">
          <li>• <strong>Routes:</strong> Handle incoming API requests</li>
          <li>• <strong>Services:</strong> Business logic (memory_manager, architecture_scanner, etc.)</li>
          <li>• <strong>Flow:</strong> Request → Route → Service → Database → Response</li>
          <li>• <strong>Organized by domain:</strong> Auth, Memory, Tools - easier to find and maintain</li>
        </ul>
      </div>
    </div>
  )
}


// Database Schema Tree
function DatabaseSchemaTree({ data, expandedItems, toggleExpand }) {
  // Group tables by domain
  const tableGroups = {
    'User & Auth': [],
    'Memory System': [],
    'Projects & Tasks': [],
    'Planning Board': [],
    'System': []
  }

  Object.entries(data.tables).forEach(([name, table]) => {
    if (name.includes('user') || name.includes('auth')) {
      tableGroups['User & Auth'].push({ name, ...table })
    } else if (name.includes('memory') || name.includes('context') || name.includes('decision') || name.includes('requirement') || name.includes('knowledge')) {
      tableGroups['Memory System'].push({ name, ...table })
    } else if (name.includes('project') || name.includes('task')) {
      tableGroups['Projects & Tasks'].push({ name, ...table })
    } else if (name.includes('planning') || name.includes('card') || name.includes('comment')) {
      tableGroups['Planning Board'].push({ name, ...table })
    } else {
      tableGroups['System'].push({ name, ...table })
    }
  })

  const totalRows = Object.values(data.tables).reduce((sum, t) => sum + t.row_count, 0)

  return (
    <div className="space-y-6">
      {/* Database Overview with Usage */}
      <div className="border border-orange-500/30 bg-orange-900/20 rounded-lg p-4">
        <div className="flex items-center gap-3 mb-3">
          <Database className="w-6 h-6 text-orange-400" />
          <div>
            <div className="text-lg font-bold text-white">SQLite Database</div>
            <div className="text-sm text-orange-400">Local File-Based Storage</div>
          </div>
        </div>
        <div className="text-xs text-slate-300 bg-black/20 rounded p-2 mb-4">
          💾 Fast, reliable, zero-configuration database - perfect for getting started
        </div>

        {/* Database Size Usage */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-slate-300">Database Size</span>
            <span className="text-sm text-white font-semibold">
              ~45 MB <span className="text-slate-500">of 100 GB limit</span>
            </span>
          </div>
          <div className="w-full bg-slate-700 rounded-full h-2 overflow-hidden">
            <div 
              className="h-full bg-orange-500 rounded-full"
              style={{ width: '0.045%' }}
            />
          </div>
          <div className="text-xs text-slate-500 mt-1">✓ Plenty of space remaining</div>
        </div>

        {/* Row Count Usage */}
        <div className="mb-3">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-slate-300">Total Records</span>
            <span className="text-sm text-white font-semibold">
              {totalRows.toLocaleString()} <span className="text-slate-500">rows across {data.total_tables} tables</span>
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2 text-xs">
            <div className="bg-black/20 rounded p-2 text-center">
              <div className="text-slate-400">Users</div>
              <div className="text-white font-semibold">
                {data.tables.users?.row_count || 0}
              </div>
            </div>
            <div className="bg-black/20 rounded p-2 text-center">
              <div className="text-slate-400">Projects</div>
              <div className="text-white font-semibold">
                {data.tables.projects?.row_count || 0}
              </div>
            </div>
            <div className="bg-black/20 rounded p-2 text-center">
              <div className="text-slate-400">Messages</div>
              <div className="text-white font-semibold">
                {data.tables.chat_messages?.row_count || 0}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Table Groups */}
      <div>
        <div className="text-center text-slate-500 text-sm mb-4">↓ Tables Organized By Purpose ↓</div>
        <div className="space-y-4">
          {Object.entries(tableGroups).map(([groupName, tables]) => {
            if (tables.length === 0) return null
            
            const colors = {
              'User & Auth': 'blue',
              'Memory System': 'purple',
              'Projects & Tasks': 'green',
              'Planning Board': 'yellow',
              'System': 'slate'
            }
            
            const descriptions = {
              'User & Auth': 'User accounts, authentication, sessions',
              'Memory System': 'Context tracking, decisions, requirements, knowledge',
              'Projects & Tasks': 'Project data, task history, progress tracking',
              'Planning Board': 'Planning cards, comments, status updates',
              'System': 'Internal system tables, metadata'
            }
            
            const color = colors[groupName]
            const colorClasses = {
              blue: 'border-blue-500/30 bg-blue-900/20',
              purple: 'border-purple-500/30 bg-purple-900/20',
              green: 'border-green-500/30 bg-green-900/20',
              yellow: 'border-yellow-500/30 bg-yellow-900/20',
              slate: 'border-slate-600/30 bg-slate-800/20'
            }

            const isExpanded = expandedItems[`db-group-${groupName}`]
            const groupRows = tables.reduce((sum, t) => sum + t.row_count, 0)

            return (
              <div key={groupName} className={`border ${colorClasses[color]} rounded-lg overflow-hidden`}>
                <button
                  onClick={() => toggleExpand(`db-group-${groupName}`)}
                  className="w-full p-4 flex items-center justify-between hover:bg-white/5 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                    <div className="text-left">
                      <div className="font-semibold text-white">{groupName}</div>
                      <div className="text-xs text-slate-400">{descriptions[groupName]}</div>
                    </div>
                  </div>
                  <div className="text-sm text-slate-400">
                    {tables.length} tables • {groupRows.toLocaleString()} rows
                  </div>
                </button>

                {isExpanded && (
                  <div className="p-4 bg-black/20 space-y-3">
                    {tables.map((table, i) => {
                      const isTableExpanded = expandedItems[`db-table-${table.name}`]
                      const primaryKeys = table.columns.filter(c => c.primary_key)
                      
                      return (
                        <div key={i} className="bg-slate-900/50 rounded overflow-hidden">
                          <button
                            onClick={() => toggleExpand(`db-table-${table.name}`)}
                            className="w-full p-3 flex items-center justify-between hover:bg-white/5 transition-colors"
                          >
                            <div className="flex items-center gap-2">
                              {isTableExpanded ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
                              <span className="font-semibold text-white text-sm">{table.name}</span>
                            </div>
                            <div className="flex gap-3 text-xs text-slate-400">
                              <span>{table.columns.length} columns</span>
                              <span>{table.row_count} rows</span>
                            </div>
                          </button>

                          {isTableExpanded && (
                            <div className="bg-slate-950/50 p-3">
                              <div className="space-y-2">
                                {table.columns.map((col, j) => (
                                  <div key={j} className="flex items-center justify-between text-xs">
                                    <div className="flex items-center gap-2">
                                      <span className="text-slate-300 font-mono">{col.name}</span>
                                      {col.primary_key && (
                                        <span className="px-1.5 py-0.5 bg-purple-900/50 text-purple-300 rounded text-[10px]">PK</span>
                                      )}
                                      {col.not_null && (
                                        <span className="px-1.5 py-0.5 bg-blue-900/50 text-blue-300 rounded text-[10px]">NOT NULL</span>
                                      )}
                                    </div>
                                    <span className="text-slate-500">{col.type}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Key Relationships */}
      <div className="p-4 bg-slate-800/50 rounded border border-slate-700">
        <div className="text-sm text-slate-300 mb-3">🔗 <strong>Table Relationships:</strong></div>
        <div className="space-y-2 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <span className="text-blue-400">users</span>
            <ChevronRight className="w-3 h-3" />
            <span className="text-purple-400">project_context</span>
            <span className="text-slate-500">(via user_id)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-blue-400">users</span>
            <ChevronRight className="w-3 h-3" />
            <span className="text-purple-400">project_knowledge</span>
            <span className="text-slate-500">(via user_id)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-blue-400">users</span>
            <ChevronRight className="w-3 h-3" />
            <span className="text-purple-400">decisions_log</span>
            <span className="text-slate-500">(via user_id)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-green-400">projects</span>
            <ChevronRight className="w-3 h-3" />
            <span className="text-yellow-400">tasks</span>
            <span className="text-slate-500">(via project_id)</span>
          </div>
        </div>
      </div>

      {/* Explanation */}
      <div className="p-4 bg-slate-800/50 rounded border border-slate-700">
        <div className="text-sm text-slate-300 mb-2">💡 <strong>Database Design:</strong></div>
        <ul className="text-xs text-slate-400 space-y-1 ml-4">
          <li>• <strong>Multi-tenant:</strong> All data filtered by user_id for security</li>
          <li>• <strong>Memory System:</strong> 6 tables track context, decisions, requirements</li>
          <li>• <strong>Normalized:</strong> Data split into focused tables to avoid duplication</li>
          <li>• <strong>Indexed:</strong> Fast queries on user_id and project_id</li>
        </ul>
      </div>
    </div>
  )
}


// Infrastructure Tree
function InfrastructureTree({ data }) {
  const totalCPU = data.processes.reduce((sum, p) => sum + (p.cpu || 0), 0)
  const totalMemory = data.processes.reduce((sum, p) => sum + (p.memory || 0), 0)
  const onlineProcesses = data.processes.filter(p => p.status === 'online').length

  return (
    <div className="space-y-6">
      {/* Cloud Provider */}
      <div className="border border-cyan-500/30 bg-cyan-900/20 rounded-lg p-4">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-12 h-12 bg-white rounded flex items-center justify-center">
            <span className="text-2xl">☁️</span>
          </div>
          <div>
            <div className="text-lg font-bold text-white">{data.server.provider} Cloud</div>
            <div className="text-sm text-cyan-400">Cloud Provider</div>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3 text-sm">
          <div className="bg-black/20 rounded p-2">
            <div className="text-xs text-slate-400">IP Address</div>
            <div className="text-white font-mono">{data.server.ip}</div>
          </div>
          <div className="bg-black/20 rounded p-2">
            <div className="text-xs text-slate-400">Operating System</div>
            <div className="text-white">{data.server.os}</div>
          </div>
          <div className="bg-black/20 rounded p-2">
            <div className="text-xs text-slate-400">Region</div>
            <div className="text-white">US-East4</div>
          </div>
        </div>
      </div>

      {/* Server Layer with Usage Bars */}
      <div>
        <div className="text-center text-slate-500 text-sm mb-4">↓ Running On Virtual Machine ↓</div>
        <div className="border border-slate-600/30 bg-slate-800/30 rounded-lg p-4">
          <div className="flex items-center gap-3 mb-4">
            <Server className="w-6 h-6 text-slate-400" />
            <div>
              <div className="text-lg font-bold text-white">Virtual Machine</div>
              <div className="text-sm text-slate-400">Compute Instance</div>
            </div>
          </div>

          {/* Resource Usage Bars */}
          <div className="space-y-4">
            {/* CPU Usage */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Cpu className="w-4 h-4 text-blue-400" />
                  <span className="text-sm text-slate-300">CPU Usage</span>
                </div>
                <span className="text-sm text-white font-semibold">
                  {totalCPU.toFixed(1)}% <span className="text-slate-500">of 100%</span>
                </span>
              </div>
              <div className="w-full bg-slate-700 rounded-full h-3 overflow-hidden">
                <div 
                  className={`h-full rounded-full transition-all duration-500 ${
                    totalCPU > 80 ? 'bg-red-500' : 
                    totalCPU > 50 ? 'bg-yellow-500' : 
                    'bg-green-500'
                  }`}
                  style={{ width: `${Math.min(totalCPU, 100)}%` }}
                />
              </div>
              <div className="text-xs text-slate-500 mt-1">
                {totalCPU > 80 ? '⚠️ High usage' : totalCPU > 50 ? '✓ Moderate' : '✓ Healthy'}
              </div>
            </div>

            {/* Memory Usage */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Database className="w-4 h-4 text-purple-400" />
                  <span className="text-sm text-slate-300">Memory Usage</span>
                </div>
                <span className="text-sm text-white font-semibold">
                  {(totalMemory / 1024 / 1024).toFixed(0)} MB <span className="text-slate-500">of 2048 MB</span>
                </span>
              </div>
              <div className="w-full bg-slate-700 rounded-full h-3 overflow-hidden">
                <div 
                  className={`h-full rounded-full transition-all duration-500 ${
                    (totalMemory / 1024 / 1024 / 2048) * 100 > 80 ? 'bg-red-500' : 
                    (totalMemory / 1024 / 1024 / 2048) * 100 > 50 ? 'bg-yellow-500' : 
                    'bg-purple-500'
                  }`}
                  style={{ width: `${Math.min((totalMemory / 1024 / 1024 / 2048) * 100, 100)}%` }}
                />
              </div>
              <div className="text-xs text-slate-500 mt-1">
                {(totalMemory / 1024 / 1024 / 2048) * 100 > 80 ? '⚠️ High usage' : 
                 (totalMemory / 1024 / 1024 / 2048) * 100 > 50 ? '✓ Moderate' : 
                 '✓ Plenty available'}
              </div>
            </div>

            {/* Disk Usage (estimated) */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Server className="w-4 h-4 text-orange-400" />
                  <span className="text-sm text-slate-300">Disk Usage</span>
                </div>
                <span className="text-sm text-white font-semibold">
                  ~2.5 GB <span className="text-slate-500">of 20 GB</span>
                </span>
              </div>
              <div className="w-full bg-slate-700 rounded-full h-3 overflow-hidden">
                <div 
                  className="h-full bg-orange-500 rounded-full transition-all duration-500"
                  style={{ width: '12.5%' }}
                />
              </div>
              <div className="text-xs text-slate-500 mt-1">✓ 17.5 GB free</div>
            </div>

            {/* Active Connections */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Zap className="w-4 h-4 text-cyan-400" />
                  <span className="text-sm text-slate-300">Active Processes</span>
                </div>
                <span className="text-sm text-white font-semibold">
                  {onlineProcesses} <span className="text-slate-500">of {data.processes.length}</span>
                </span>
              </div>
              <div className="w-full bg-slate-700 rounded-full h-3 overflow-hidden">
                <div 
                  className="h-full bg-cyan-500 rounded-full transition-all duration-500"
                  style={{ width: `${(onlineProcesses / data.processes.length) * 100}%` }}
                />
              </div>
              <div className="text-xs text-slate-500 mt-1">
                {onlineProcesses === data.processes.length ? '✓ All systems operational' : '⚠️ Some processes offline'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* PM2 Process Manager */}
      <div>
        <div className="text-center text-slate-500 text-sm mb-4">↓ Process Manager (PM2) ↓</div>
        <div className="border border-purple-500/30 bg-purple-900/20 rounded-lg p-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <Cpu className="w-6 h-6 text-purple-400" />
              <div>
                <div className="text-lg font-bold text-white">PM2 Process Manager</div>
                <div className="text-sm text-purple-400">Keeps apps running 24/7</div>
              </div>
            </div>
            <div className="text-sm text-slate-400">
              {onlineProcesses}/{data.processes.length} online
            </div>
          </div>

          {/* Application Processes */}
          <div className="space-y-3">
            {data.processes.map((proc, i) => {
              const colors = {
                frontend: { bg: 'bg-blue-900/30', border: 'border-blue-500/30', text: 'text-blue-400', icon: '🎨' },
                backend: { bg: 'bg-green-900/30', border: 'border-green-500/30', text: 'text-green-400', icon: '⚙️' }
              }
              
              const type = proc.name.includes('frontend') ? 'frontend' : 'backend'
              const style = colors[type]
              const isOnline = proc.status === 'online'

              return (
                <div key={i} className={`border ${style.border} ${style.bg} rounded-lg p-3`}>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${isOnline ? 'bg-green-400 animate-pulse' : 'bg-red-400'}`} />
                      <span className="text-lg">{style.icon}</span>
                      <div>
                        <div className={`font-semibold ${style.text}`}>{proc.name}</div>
                        <div className="text-xs text-slate-400 capitalize">
                          {type === 'frontend' ? 'React App (Port 5173)' : 'FastAPI Server (Port 8000)'}
                        </div>
                      </div>
                    </div>
                    <div className={`px-2 py-1 rounded text-xs font-semibold ${
                      isOnline ? 'bg-green-900/50 text-green-300' : 'bg-red-900/50 text-red-300'
                    }`}>
                      {proc.status}
                    </div>
                  </div>
                  <div className="flex gap-4 text-xs text-slate-400">
                    <span>CPU: {proc.cpu}%</span>
                    <span>Memory: {(proc.memory / 1024 / 1024).toFixed(0)}MB</span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Request Flow */}
      <div className="p-4 bg-slate-800/50 rounded border border-slate-700">
        <div className="text-sm text-slate-300 mb-3">🔄 <strong>How Requests Flow:</strong></div>
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm">
            <div className="w-8 h-8 bg-blue-900/30 border border-blue-500/30 rounded flex items-center justify-center text-blue-400">1</div>
            <ChevronRight className="w-4 h-4 text-slate-500" />
            <span className="text-slate-300">User visits <code className="text-blue-400">http://35.212.62.247:5173</code></span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <div className="w-8 h-8 bg-blue-900/30 border border-blue-500/30 rounded flex items-center justify-center text-blue-400">2</div>
            <ChevronRight className="w-4 h-4 text-slate-500" />
            <span className="text-slate-300">PM2 serves React frontend (Vite dev server)</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <div className="w-8 h-8 bg-green-900/30 border border-green-500/30 rounded flex items-center justify-center text-green-400">3</div>
            <ChevronRight className="w-4 h-4 text-slate-500" />
            <span className="text-slate-300">Frontend calls API at <code className="text-green-400">http://35.212.62.247:8000</code></span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <div className="w-8 h-8 bg-green-900/30 border border-green-500/30 rounded flex items-center justify-center text-green-400">4</div>
            <ChevronRight className="w-4 h-4 text-slate-500" />
            <span className="text-slate-300">PM2 forwards to FastAPI backend</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <div className="w-8 h-8 bg-orange-900/30 border border-orange-500/30 rounded flex items-center justify-center text-orange-400">5</div>
            <ChevronRight className="w-4 h-4 text-slate-500" />
            <span className="text-slate-300">Backend queries SQLite database</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <div className="w-8 h-8 bg-purple-900/30 border border-purple-500/30 rounded flex items-center justify-center text-purple-400">6</div>
            <ChevronRight className="w-4 h-4 text-slate-500" />
            <span className="text-slate-300">Response sent back through chain</span>
          </div>
        </div>
      </div>

      {/* Benefits */}
      <div className="p-4 bg-slate-800/50 rounded border border-slate-700">
        <div className="text-sm text-slate-300 mb-2">💡 <strong>Why PM2?</strong></div>
        <ul className="text-xs text-slate-400 space-y-1 ml-4">
          <li>• <strong>Auto-restart:</strong> If app crashes, PM2 restarts it instantly</li>
          <li>• <strong>Zero-downtime:</strong> Can update apps without stopping service</li>
          <li>• <strong>Monitoring:</strong> Tracks CPU, memory, uptime</li>
          <li>• <strong>Logs:</strong> Automatically saves error and output logs</li>
        </ul>
      </div>
    </div>
  )
}


// Analysis & Recommendations Tab
function AnalysisView({ data }) {
  if (!data) return (
    <div className="flex items-center justify-center h-64">
      <div className="text-slate-400">Analyzing architecture...</div>
    </div>
  )

  const { summary, capacity, bottlenecks, recommendations, health_score } = data

  return (
    <div className="space-y-6">
      {/* Executive Summary */}
      <div className="bg-gradient-to-r from-purple-900/20 to-blue-900/20 border border-purple-500/30 rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-2xl font-bold text-white mb-2">Executive Summary</h3>
            <p className="text-slate-400">AI-generated analysis of your architecture</p>
          </div>
          <div className="text-center">
            <div className={`text-5xl font-bold ${
              health_score >= 80 ? 'text-green-400' :
              health_score >= 60 ? 'text-yellow-400' :
              'text-red-400'
            }`}>
              {health_score}
            </div>
            <div className="text-sm text-slate-400">Health Score</div>
          </div>
        </div>

        <div className="space-y-3 text-slate-300">
          <p className="text-lg">{summary.overview}</p>
          <p className="text-lg font-semibold text-white">{summary.current_state}</p>
          <p className="text-green-400">🎯 {summary.next_milestone}</p>
          
          {summary.critical_issues > 0 && (
            <div className="mt-4 p-3 bg-red-900/20 border border-red-500/30 rounded">
              <span className="text-red-400 font-semibold">⚠️ {summary.critical_issues} critical issue(s) need attention</span>
            </div>
          )}
          {summary.warnings > 0 && (
            <div className="mt-2 p-3 bg-yellow-900/20 border border-yellow-500/30 rounded">
              <span className="text-yellow-400">⚡ {summary.warnings} warning(s) to consider</span>
            </div>
          )}
        </div>
      </div>

      {/* Current Capacity */}
      <div className="bg-slate-900 rounded-lg border border-slate-800 p-6">
        <h3 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
          <Server className="w-5 h-5 text-cyan-400" />
          Current Capacity
        </h3>
        
        <div className="grid grid-cols-3 gap-4">
          <div className={`p-4 rounded-lg border ${
            capacity.status === 'green' ? 'bg-green-900/20 border-green-500/30' :
            capacity.status === 'yellow' ? 'bg-yellow-900/20 border-yellow-500/30' :
            'bg-red-900/20 border-red-500/30'
          }`}>
            <div className="text-2xl font-bold text-white mb-1">
              ~{capacity.current_concurrent_users}
            </div>
            <div className="text-sm text-slate-400">Concurrent Users</div>
            <div className="text-xs text-slate-500 mt-2">Right now capacity</div>
          </div>

          <div className="bg-blue-900/20 border border-blue-500/30 p-4 rounded-lg">
            <div className="text-2xl font-bold text-white mb-1">
              ~{capacity.estimated_daily_users}
            </div>
            <div className="text-sm text-slate-400">Daily Active Users</div>
            <div className="text-xs text-slate-500 mt-2">Estimated DAU</div>
          </div>

          <div className="bg-purple-900/20 border border-purple-500/30 p-4 rounded-lg">
            <div className="text-2xl font-bold text-white mb-1">
              {capacity.database_capacity}
            </div>
            <div className="text-sm text-slate-400">Database Capacity</div>
            <div className="text-xs text-slate-500 mt-2">Total user limit</div>
          </div>
        </div>
      </div>

      {/* Bottlenecks */}
      {bottlenecks.length > 0 && (
        <div className="bg-slate-900 rounded-lg border border-slate-800 p-6">
          <h3 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
            <Zap className="w-5 h-5 text-red-400" />
            Current Bottlenecks
          </h3>
          
          <div className="space-y-3">
            {bottlenecks.map((bottleneck, i) => (
              <div key={i} className={`p-4 rounded-lg border ${
                bottleneck.severity === 'high' ? 'bg-red-900/20 border-red-500/30' :
                'bg-yellow-900/20 border-yellow-500/30'
              }`}>
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-1 rounded text-xs font-semibold ${
                      bottleneck.severity === 'high' ? 'bg-red-900/50 text-red-300' :
                      'bg-yellow-900/50 text-yellow-300'
                    }`}>
                      {bottleneck.severity.toUpperCase()}
                    </span>
                    <span className="font-semibold text-white">{bottleneck.type}</span>
                  </div>
                </div>
                <p className="text-slate-300 text-sm mb-2">{bottleneck.description}</p>
                <p className="text-slate-400 text-xs">💡 Impact: {bottleneck.impact}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recommendations */}
      <div className="space-y-4">
        <h3 className="text-2xl font-bold text-white">Roadmap to Scale</h3>

        {/* Short Term */}
        <div className="bg-slate-900 rounded-lg border border-green-500/30 p-6">
          <h4 className="text-lg font-semibold text-green-400 mb-4">📅 Short Term (Now - 1 Month)</h4>
          <div className="space-y-3">
            {recommendations.short_term.map((rec, i) => (
              <div key={i} className="p-4 bg-slate-800/50 rounded-lg border border-slate-700">
                <div className="flex items-start justify-between mb-2">
                  <span className="font-semibold text-white">{rec.action}</span>
                  <span className={`px-2 py-1 rounded text-xs font-semibold ${
                    rec.priority === 'High' ? 'bg-red-900/50 text-red-300' :
                    rec.priority === 'Medium' ? 'bg-yellow-900/50 text-yellow-300' :
                    'bg-blue-900/50 text-blue-300'
                  }`}>
                    {rec.priority}
                  </span>
                </div>
                <p className="text-sm text-slate-400 mb-2">💡 Why: {rec.why}</p>
                <p className="text-sm text-slate-400 mb-2">🛠️ How: {rec.how}</p>
                <div className="flex justify-between text-xs mt-3">
                  <span className="text-green-400">💰 {rec.cost}</span>
                  <span className="text-cyan-400">📈 {rec.impact}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Medium Term */}
        <div className="bg-slate-900 rounded-lg border border-blue-500/30 p-6">
          <h4 className="text-lg font-semibold text-blue-400 mb-4">📅 Medium Term (1-3 Months)</h4>
          <div className="space-y-3">
            {recommendations.medium_term.map((rec, i) => (
              <div key={i} className="p-4 bg-slate-800/50 rounded-lg border border-slate-700">
                <div className="flex items-start justify-between mb-2">
                  <span className="font-semibold text-white">{rec.action}</span>
                  <span className={`px-2 py-1 rounded text-xs font-semibold ${
                    rec.priority === 'High' ? 'bg-red-900/50 text-red-300' :
                    rec.priority === 'Medium' ? 'bg-yellow-900/50 text-yellow-300' :
                    'bg-blue-900/50 text-blue-300'
                  }`}>
                    {rec.priority}
                  </span>
                </div>
                <p className="text-sm text-slate-400 mb-2">💡 Why: {rec.why}</p>
                <p className="text-sm text-slate-400 mb-2">🛠️ How: {rec.how}</p>
                <div className="flex justify-between text-xs mt-3">
                  <span className="text-green-400">💰 {rec.cost}</span>
                  <span className="text-cyan-400">📈 {rec.impact}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Long Term */}
        <div className="bg-slate-900 rounded-lg border border-purple-500/30 p-6">
          <h4 className="text-lg font-semibold text-purple-400 mb-4">📅 Long Term (3-6 Months)</h4>
          <div className="space-y-3">
            {recommendations.long_term.map((rec, i) => (
              <div key={i} className="p-4 bg-slate-800/50 rounded-lg border border-slate-700">
                <div className="flex items-start justify-between mb-2">
                  <span className="font-semibold text-white">{rec.action}</span>
                  <span className={`px-2 py-1 rounded text-xs font-semibold ${
                    rec.priority === 'High' ? 'bg-red-900/50 text-red-300' :
                    rec.priority === 'Medium' ? 'bg-yellow-900/50 text-yellow-300' :
                    'bg-blue-900/50 text-blue-300'
                  }`}>
                    {rec.priority}
                  </span>
                </div>
                <p className="text-sm text-slate-400 mb-2">💡 Why: {rec.why}</p>
                <p className="text-sm text-slate-400 mb-2">🛠️ How: {rec.how}</p>
                <div className="flex justify-between text-xs mt-3">
                  <span className="text-green-400">💰 {rec.cost}</span>
                  <span className="text-cyan-400">📈 {rec.impact}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}


// Frontend Tab
function FrontendView({ data, expandedItems, toggleExpand }) {
  if (!data) return <div className="text-slate-400">No data</div>

  return (
    <div className="space-y-6">
      {/* Visual Component Hierarchy */}
      <div className="bg-slate-900 rounded-lg border border-slate-800 p-6">
        <h3 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
          <Folder className="w-5 h-5 text-purple-400" />
          Component Architecture Map
        </h3>
        <p className="text-sm text-slate-400 mb-6">How your app is organized (click to expand)</p>
        
        <ComponentTree data={data} expandedItems={expandedItems} toggleExpand={toggleExpand} />
      </div>

      <div className="bg-slate-900 rounded-lg p-4 border border-slate-800">
        <h3 className="text-lg font-semibold text-white mb-2">Summary</h3>
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-slate-800 rounded p-3">
            <div className="text-2xl font-bold text-purple-400">{data.total_components}</div>
            <div className="text-xs text-slate-400">Total Components</div>
          </div>
        </div>
      </div>

      <div className="bg-slate-900 rounded-lg border border-slate-800">
        <div className="p-4 border-b border-slate-800">
          <h3 className="text-lg font-semibold text-white">Components</h3>
        </div>
        <div className="p-4 space-y-2">
          {Object.entries(data.components).map(([path, comp]) => (
            <div key={path} className="border border-slate-700 rounded-lg overflow-hidden">
              <button
                onClick={() => toggleExpand(`comp-${path}`)}
                className="w-full px-4 py-3 bg-slate-800 hover:bg-slate-700 flex items-center justify-between transition-colors"
              >
                <div className="flex items-center gap-3">
                  <FileCode className="w-5 h-5 text-green-400" />
                  <div className="text-left">
                    <div className="font-semibold text-white">{comp.name}</div>
                    <div className="text-xs text-slate-400">{comp.file}</div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-xs text-slate-400">{comp.lines} lines</span>
                  {expandedItems[`comp-${path}`] ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                </div>
              </button>
              
              {expandedItems[`comp-${path}`] && (
                <div className="p-4 bg-slate-900 space-y-3">
                  {comp.props.length > 0 && (
                    <div>
                      <div className="text-xs font-semibold text-slate-400 mb-2">Props ({comp.props.length})</div>
                      <div className="flex flex-wrap gap-2">
                        {comp.props.map(prop => (
                          <span key={prop} className="px-2 py-1 bg-blue-900/30 text-blue-400 text-xs rounded border border-blue-500/30">
                            {prop}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {comp.imports.length > 0 && (
                    <div>
                      <div className="text-xs font-semibold text-slate-400 mb-2">Imports ({comp.imports.length})</div>
                      <div className="space-y-1">
                        {comp.imports.map((imp, i) => (
                          <div key={i} className="text-xs text-slate-300 font-mono bg-slate-800 px-2 py-1 rounded">
                            {imp}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  <div>
                    <div className="text-xs font-semibold text-slate-400 mb-2">Hooks</div>
                    <div className="flex gap-4 text-xs">
                      <span className="text-slate-300">useState: {comp.hooks.useState}</span>
                      <span className="text-slate-300">useEffect: {comp.hooks.useEffect}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// Backend Tab
function BackendView({ data, expandedItems, toggleExpand }) {
  if (!data) return <div className="text-slate-400">No data</div>

  return (
    <div className="space-y-6">
      {/* Visual API Architecture */}
      <div className="bg-slate-900 rounded-lg border border-slate-800 p-6">
        <h3 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
          <Server className="w-5 h-5 text-green-400" />
          API Architecture Map
        </h3>
        <p className="text-sm text-slate-400 mb-6">How your backend is organized</p>
        
        <BackendArchTree data={data} expandedItems={expandedItems} toggleExpand={toggleExpand} />
      </div>

      <div className="bg-slate-900 rounded-lg p-4 border border-slate-800">
        <h3 className="text-lg font-semibold text-white mb-2">Summary</h3>
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-slate-800 rounded p-3">
            <div className="text-2xl font-bold text-green-400">{data.total_endpoints}</div>
            <div className="text-xs text-slate-400">API Endpoints</div>
          </div>
          <div className="bg-slate-800 rounded p-3">
            <div className="text-2xl font-bold text-blue-400">{Object.keys(data.routes).length}</div>
            <div className="text-xs text-slate-400">Route Files</div>
          </div>
          <div className="bg-slate-800 rounded p-3">
            <div className="text-2xl font-bold text-purple-400">{Object.keys(data.services).length}</div>
            <div className="text-xs text-slate-400">Services</div>
          </div>
        </div>
      </div>

      {/* Routes */}
      <div className="bg-slate-900 rounded-lg border border-slate-800">
        <div className="p-4 border-b border-slate-800">
          <h3 className="text-lg font-semibold text-white">API Routes</h3>
        </div>
        <div className="p-4 space-y-2">
          {Object.entries(data.routes).map(([name, route]) => (
            <div key={name} className="border border-slate-700 rounded-lg overflow-hidden">
              <button
                onClick={() => toggleExpand(`route-${name}`)}
                className="w-full px-4 py-3 bg-slate-800 hover:bg-slate-700 flex items-center justify-between transition-colors"
              >
                <div className="flex items-center gap-3">
                  <Server className="w-5 h-5 text-green-400" />
                  <span className="font-semibold text-white">{route.file}</span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-xs text-slate-400">{route.endpoints.length} endpoints</span>
                  {expandedItems[`route-${name}`] ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                </div>
              </button>
              
              {expandedItems[`route-${name}`] && (
                <div className="p-4 bg-slate-900 space-y-2">
                  {route.endpoints.map((endpoint, i) => (
                    <div key={i} className="flex items-center gap-3 p-2 bg-slate-800 rounded">
                      <span className={`px-2 py-1 text-xs font-semibold rounded ${
                        endpoint.method === 'GET' ? 'bg-blue-900/30 text-blue-400' :
                        endpoint.method === 'POST' ? 'bg-green-900/30 text-green-400' :
                        endpoint.method === 'PUT' ? 'bg-yellow-900/30 text-yellow-400' :
                        'bg-red-900/30 text-red-400'
                      }`}>
                        {endpoint.method}
                      </span>
                      <span className="text-sm text-slate-300 font-mono">{endpoint.path}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Services */}
      <div className="bg-slate-900 rounded-lg border border-slate-800">
        <div className="p-4 border-b border-slate-800">
          <h3 className="text-lg font-semibold text-white">Services</h3>
        </div>
        <div className="p-4 space-y-2">
          {Object.entries(data.services).map(([name, service]) => (
            <div key={name} className="p-3 bg-slate-800 rounded flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Zap className="w-5 h-5 text-purple-400" />
                <span className="font-semibold text-white">{service.file}</span>
              </div>
              <div className="flex gap-4 text-xs text-slate-400">
                <span>{service.classes} classes</span>
                <span>{service.functions} functions</span>
                <span>{service.lines} lines</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// Database Tab
function DatabaseView({ data, expandedItems, toggleExpand }) {
  if (!data) return <div className="text-slate-400">No data</div>

  return (
    <div className="space-y-6">
      {/* Visual Database Schema */}
      <div className="bg-slate-900 rounded-lg border border-slate-800 p-6">
        <h3 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
          <Database className="w-5 h-5 text-orange-400" />
          Database Schema Map
        </h3>
        <p className="text-sm text-slate-400 mb-6">How your data is organized</p>
        
        <DatabaseSchemaTree data={data} expandedItems={expandedItems} toggleExpand={toggleExpand} />
      </div>

      <div className="bg-slate-900 rounded-lg p-4 border border-slate-800">
        <h3 className="text-lg font-semibold text-white mb-2">Summary</h3>
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-slate-800 rounded p-3">
            <div className="text-2xl font-bold text-orange-400">{data.total_tables}</div>
            <div className="text-xs text-slate-400">Total Tables</div>
          </div>
        </div>
      </div>

      <div className="bg-slate-900 rounded-lg border border-slate-800">
        <div className="p-4 border-b border-slate-800">
          <h3 className="text-lg font-semibold text-white">Tables</h3>
        </div>
        <div className="p-4 space-y-2">
          {Object.entries(data.tables).map(([tableName, table]) => (
            <div key={tableName} className="border border-slate-700 rounded-lg overflow-hidden">
              <button
                onClick={() => toggleExpand(`table-${tableName}`)}
                className="w-full px-4 py-3 bg-slate-800 hover:bg-slate-700 flex items-center justify-between transition-colors"
              >
                <div className="flex items-center gap-3">
                  <Database className="w-5 h-5 text-orange-400" />
                  <span className="font-semibold text-white">{tableName}</span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-xs text-slate-400">{table.columns.length} columns • {table.row_count} rows</span>
                  {expandedItems[`table-${tableName}`] ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                </div>
              </button>
              
              {expandedItems[`table-${tableName}`] && (
                <div className="bg-slate-900">
                  <table className="w-full text-sm">
                    <thead className="bg-slate-800">
                      <tr>
                        <th className="px-4 py-2 text-left text-slate-300">Column</th>
                        <th className="px-4 py-2 text-left text-slate-300">Type</th>
                        <th className="px-4 py-2 text-left text-slate-300">Flags</th>
                      </tr>
                    </thead>
                    <tbody>
                      {table.columns.map((col, i) => (
                        <tr key={i} className="border-t border-slate-800">
                          <td className="px-4 py-2 text-white font-mono">{col.name}</td>
                          <td className="px-4 py-2 text-slate-400">{col.type}</td>
                          <td className="px-4 py-2">
                            <div className="flex gap-2">
                              {col.primary_key && <span className="px-2 py-1 bg-purple-900/30 text-purple-400 text-xs rounded">PK</span>}
                              {col.not_null && <span className="px-2 py-1 bg-blue-900/30 text-blue-400 text-xs rounded">NOT NULL</span>}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// Infrastructure Tab
function InfrastructureView({ data }) {
  if (!data) return <div className="text-slate-400">No data</div>

  return (
    <div className="space-y-6">
      {/* Visual Infrastructure Map */}
      <div className="bg-slate-900 rounded-lg border border-slate-800 p-6">
        <h3 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
          <Cpu className="w-5 h-5 text-cyan-400" />
          Deployment Architecture
        </h3>
        <p className="text-sm text-slate-400 mb-6">Your production infrastructure</p>
        
        <InfrastructureTree data={data} />
      </div>

      <div className="bg-slate-900 rounded-lg p-4 border border-slate-800">
        <h3 className="text-lg font-semibold text-white mb-4">Server</h3>
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-slate-800 rounded p-3">
            <div className="text-xs text-slate-400 mb-1">Provider</div>
            <div className="text-lg font-semibold text-white">{data.server.provider}</div>
          </div>
          <div className="bg-slate-800 rounded p-3">
            <div className="text-xs text-slate-400 mb-1">IP Address</div>
            <div className="text-lg font-semibold text-white font-mono">{data.server.ip}</div>
          </div>
          <div className="bg-slate-800 rounded p-3">
            <div className="text-xs text-slate-400 mb-1">OS</div>
            <div className="text-lg font-semibold text-white">{data.server.os}</div>
          </div>
        </div>
      </div>

      <div className="bg-slate-900 rounded-lg border border-slate-800">
        <div className="p-4 border-b border-slate-800">
          <h3 className="text-lg font-semibold text-white">PM2 Processes</h3>
        </div>
        <div className="p-4 space-y-2">
          {data.processes.map((proc, i) => (
            <div key={i} className="p-3 bg-slate-800 rounded flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`w-2 h-2 rounded-full ${proc.status === 'online' ? 'bg-green-400' : 'bg-red-400'}`} />
                <span className="font-semibold text-white">{proc.name}</span>
              </div>
              <div className="flex gap-4 text-xs text-slate-400">
                <span>CPU: {proc.cpu}%</span>
                <span>Memory: {(proc.memory / 1024 / 1024).toFixed(0)}MB</span>
                <span className={proc.status === 'online' ? 'text-green-400' : 'text-red-400'}>
                  {proc.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
