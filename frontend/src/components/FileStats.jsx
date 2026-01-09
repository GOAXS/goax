import { useState, useEffect } from 'react'
import { FileText, Plus, Edit, RefreshCw, Package, X, Search } from 'lucide-react'

const getAuthHeaders = () => {
  const token = localStorage.getItem('goax_token')
  return token ? { 'Authorization': 'Bearer ' + token } : {}
}


export default function FileStats({ onFilterChange }) {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showTooltip, setShowTooltip] = useState(null)
  const [showDepsModal, setShowDepsModal] = useState(false)
  const [depsSearch, setDepsSearch] = useState('')

  const loadStats = async () => {
    try {
      const res = await fetch('http://35.212.62.247:8000/api/filesystem/stats')
      const data = await res.json()
      setStats(data)
      setLoading(false)
    } catch (err) {
      console.error('Failed to load file stats:', err)
      setLoading(false)
    }
  }

  useEffect(() => {
    loadStats()
    const interval = setInterval(loadStats, 30000)
    return () => clearInterval(interval)
  }, [])

  if (loading) {
    return (
      <div className="mb-3 p-3 bg-slate-800/30 rounded-lg">
        <div className="flex items-center gap-2 text-slate-400 text-xs">
          <RefreshCw className="w-3 h-3 animate-spin" />
          Loading stats...
        </div>
      </div>
    )
  }

  if (!stats) return null

  const depsCount = stats.total_with_deps ? stats.total_with_deps - stats.total_files : 0

  const filteredDeps = stats.dependency_files?.filter(f => 
    f.toLowerCase().includes(depsSearch.toLowerCase())
  ) || []

  return (
    <>
      {/* Main Stats Card */}
      <div className="mb-3 p-3 bg-slate-800/30 rounded-lg border border-slate-700/50">
        {/* Top Row - Main Counts */}
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-3">
            {/* Project Files - Most Important */}
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-blue-400" />
              <span className="text-white font-bold text-xl">{stats.total_files}</span>
              <span className="text-slate-400 text-xs">files</span>
            </div>

            {/* Dependencies */}
            {depsCount > 0 && (
              <button
                onClick={() => setShowDepsModal(true)}
                className="flex items-center gap-1.5 hover:bg-slate-700/50 px-2 py-1 rounded transition-colors"
                title="Click to view all dependencies"
              >
                <Package className="w-3.5 h-3.5 text-purple-400" />
                <span className="text-purple-400 font-semibold text-sm">{depsCount.toLocaleString()}</span>
                <span className="text-slate-500 text-xs">deps</span>
              </button>
            )}
          </div>

          {/* Refresh */}
          <button
            onClick={loadStats}
            className="p-1.5 hover:bg-slate-700 rounded transition-colors"
            title="Refresh stats"
          >
            <RefreshCw className="w-3.5 h-3.5 text-slate-400 hover:text-white" />
          </button>
        </div>

        {/* Bottom Row - Today's Activity */}
        {(stats.added_today > 0 || stats.modified_today > 0) && (
          <div className="flex items-center gap-3 pt-2 border-t border-slate-700/50">
            <span className="text-slate-500 text-xs">Today:</span>
            
            {/* Added */}
            {stats.added_today > 0 && (
              <div className="relative">
                <button
                  onClick={() => onFilterChange?.({ type: 'added', files: stats.added_files })}
                  onMouseEnter={() => setShowTooltip('added')}
                  onMouseLeave={() => setShowTooltip(null)}
                  className="flex items-center gap-1.5 hover:bg-slate-700/50 px-2 py-0.5 rounded transition-colors"
                >
                  <Plus className="w-3 h-3 text-green-400" />
                  <span className="text-green-400 font-semibold text-xs">{stats.added_today}</span>
                  <span className="text-slate-500 text-xs">added</span>
                </button>

                {showTooltip === 'added' && stats.added_files?.length > 0 && (
                  <div className="absolute top-full left-0 mt-1 bg-slate-800 border border-green-500/30 rounded-lg shadow-xl p-2 z-50 min-w-[250px]">
                    <div className="text-xs font-semibold text-green-400 mb-1">New Files</div>
                    <div className="space-y-0.5 max-h-32 overflow-y-auto">
                      {stats.added_files.slice(0, 8).map((file, i) => (
                        <div key={i} className="text-xs text-slate-300 truncate font-mono" title={file}>
                          {file}
                        </div>
                      ))}
                      {stats.added_files.length > 8 && (
                        <div className="text-xs text-slate-500 italic">+{stats.added_files.length - 8} more</div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Modified */}
            {stats.modified_today > 0 && (
              <div className="relative">
                <button
                  onClick={() => onFilterChange?.({ type: 'modified', files: stats.modified_files })}
                  onMouseEnter={() => setShowTooltip('modified')}
                  onMouseLeave={() => setShowTooltip(null)}
                  className="flex items-center gap-1.5 hover:bg-slate-700/50 px-2 py-0.5 rounded transition-colors"
                >
                  <Edit className="w-3 h-3 text-orange-400" />
                  <span className="text-orange-400 font-semibold text-xs">{stats.modified_today}</span>
                  <span className="text-slate-500 text-xs">edited</span>
                </button>

                {showTooltip === 'modified' && stats.modified_files?.length > 0 && (
                  <div className="absolute top-full left-0 mt-1 bg-slate-800 border border-orange-500/30 rounded-lg shadow-xl p-2 z-50 min-w-[250px]">
                    <div className="text-xs font-semibold text-orange-400 mb-1">Modified</div>
                    <div className="space-y-0.5 max-h-32 overflow-y-auto">
                      {stats.modified_files.slice(0, 8).map((file, i) => (
                        <div key={i} className="text-xs text-slate-300 truncate font-mono" title={file}>
                          {file}
                        </div>
                      ))}
                      {stats.modified_files.length > 8 && (
                        <div className="text-xs text-slate-500 italic">+{stats.modified_files.length - 8} more</div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Dependencies Modal */}
      {showDepsModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-8">
          <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-2xl border border-slate-700 shadow-2xl max-w-4xl w-full max-h-[85vh] overflow-hidden">
            <div className="bg-slate-800 px-6 py-4 border-b border-slate-700 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <Package className="w-6 h-6 text-purple-400" />
                  Dependencies ({depsCount.toLocaleString()})
                </h2>
                <p className="text-sm text-slate-400 mt-1">node_modules and other library files</p>
              </div>
              <button 
                onClick={() => setShowDepsModal(false)}
                className="p-2 hover:bg-slate-700 rounded-lg"
              >
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <div className="p-6">
              {/* Search */}
              <div className="mb-4 relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={depsSearch}
                  onChange={(e) => setDepsSearch(e.target.value)}
                  placeholder="Search dependencies..."
                  className="w-full pl-10 pr-4 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              {/* Dependencies List */}
              <div className="bg-slate-900/50 rounded-xl p-4 max-h-[calc(85vh-220px)] overflow-y-auto">
                {filteredDeps.length > 0 ? (
                  <div className="grid grid-cols-2 gap-2">
                    {filteredDeps.map((dep, i) => (
                      <div 
                        key={i}
                        className="text-xs text-slate-300 font-mono p-2 bg-slate-800/50 rounded hover:bg-slate-700/50 transition-colors truncate"
                        title={dep}
                      >
                        📦 {dep}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center text-slate-500 py-8">
                    {depsSearch ? 'No dependencies match your search' : 'Loading dependencies...'}
                  </div>
                )}
              </div>

              {depsSearch && filteredDeps.length > 0 && (
                <div className="mt-4 text-sm text-slate-400 text-center">
                  Showing {filteredDeps.length.toLocaleString()} of {depsCount.toLocaleString()} dependencies
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  )
}
