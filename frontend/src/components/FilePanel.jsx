import { useState, useEffect, useRef } from 'react'
import { X, Folder, RefreshCw, Search, FileCode, File, Loader2 } from 'lucide-react'
import ProjectSelector from './ProjectSelector'
import FileTreeRenderer from './FileTreeRenderer'
import DeployButton from './DeployButton'

export default function FilePanel({
  isOpen,
  onClose,
  selectedProject,
  projects,
  fileTree,
  expandedFolders,
  onProjectChange,
  onToggleFolder,
  onFileClick,
  onContextMenu,
  onCreateProject,
  onRefresh
}) {
  const [panelWidth, setPanelWidth] = useState(320)
  const [isResizing, setIsResizing] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [searching, setSearching] = useState(false)
  const [showSearch, setShowSearch] = useState(false)
  const panelRef = useRef(null)
  const startXRef = useRef(0)
  const startWidthRef = useRef(0)
  const searchTimeoutRef = useRef(null)

  const getAuthHeaders = () => {
    const token = localStorage.getItem('goax_token')
    return token ? { 'Authorization': `Bearer ${token}` } : {}
  }

  const handleMouseDown = (e) => {
    setIsResizing(true)
    startXRef.current = e.clientX
    startWidthRef.current = panelWidth
    e.preventDefault()
  }

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (!isResizing) return
      const delta = e.clientX - startXRef.current
      const newWidth = startWidthRef.current + delta
      if (newWidth >= 200 && newWidth <= 800) {
        setPanelWidth(newWidth)
      }
    }

    const handleMouseUp = () => {
      setIsResizing(false)
    }

    if (isResizing) {
      document.addEventListener('mousemove', handleMouseMove)
      document.addEventListener('mouseup', handleMouseUp)
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseup', handleMouseUp)
    }
  }, [isResizing])

  // Search with debounce
  useEffect(() => {
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current)
    }

    if (!searchQuery.trim()) {
      setSearchResults([])
      setSearching(false)
      return
    }

    setSearching(true)
    searchTimeoutRef.current = setTimeout(async () => {
      try {
        const res = await fetch(
          `http://35.212.62.247:8000/api/filesystem/search?q=${encodeURIComponent(searchQuery)}`,
          { headers: getAuthHeaders() }
        )
        const data = await res.json()
        setSearchResults(data.results || [])
      } catch (err) {
        console.error('Search failed:', err)
        setSearchResults([])
      }
      setSearching(false)
    }, 300)

    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current)
      }
    }
  }, [searchQuery])

  const getFileIcon = (filename) => {
    const ext = filename.split('.').pop().toLowerCase()
    if (['jsx', 'js', 'ts', 'tsx', 'py', 'css', 'html'].includes(ext)) {
      return <FileCode className="w-4 h-4 text-blue-400" />
    }
    return <File className="w-4 h-4 text-slate-400" />
  }

  if (!isOpen) return null

  return (
    <div 
      ref={panelRef} 
      style={{ width: `${panelWidth}px`, userSelect: isResizing ? 'none' : 'auto' }} 
      className="h-screen bg-slate-900 border-r border-slate-800 flex flex-col relative"
    >
      {/* Header */}
      <div className="p-4 border-b border-slate-800">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold">Files</h2>
          <div className="flex items-center gap-2">
            {selectedProject?.id && (
              <DeployButton projectId={selectedProject.id} projectName={selectedProject.name} />
            )}
            <button 
              onClick={() => setShowSearch(!showSearch)}
              className={`p-1.5 rounded transition-colors ${showSearch ? 'bg-purple-600 text-white' : 'hover:bg-slate-800 text-slate-400 hover:text-white'}`}
              title="Search files"
            >
              <Search className="w-4 h-4" />
            </button>
            {onRefresh && (
              <button 
                onClick={onRefresh}
                className="p-1.5 hover:bg-slate-800 rounded text-slate-400 hover:text-white transition-colors"
                title="Refresh"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            )}
            <button onClick={onClose} className="p-1.5 hover:bg-slate-800 rounded transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Search Bar */}
        {showSearch && (
          <div className="mb-3 animate-fade-in">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search files by name or content..."
                className="w-full pl-9 pr-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white placeholder-slate-500 focus:outline-none focus:border-purple-500 transition-colors"
                autoFocus
              />
              {searching && (
                <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-purple-400 animate-spin" />
              )}
            </div>
          </div>
        )}

        <ProjectSelector
          selectedProject={selectedProject}
          projects={projects}
          onSelectProject={onProjectChange}
          onCreateProject={onCreateProject}
        />
        
        {/* Project Info */}
        {selectedProject?.name && (
          <div className="mt-2 text-xs text-slate-500">
            {selectedProject.description || 'No description'}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4">
        {/* Search Results */}
        {showSearch && searchQuery.trim() && (
          <div className="mb-4">
            <div className="text-xs text-slate-400 mb-2">
              {searching ? 'Searching...' : `${searchResults.length} result${searchResults.length !== 1 ? 's' : ''}`}
            </div>
            {searchResults.length > 0 ? (
              <div className="space-y-1">
                {searchResults.map((result, i) => (
                  <div
                    key={i}
                    onClick={() => onFileClick(result.name, result.path)}
                    className="flex items-center gap-2 px-2 py-1.5 hover:bg-slate-800 rounded cursor-pointer group"
                  >
                    {getFileIcon(result.name)}
                    <div className="flex-1 min-w-0">
                      <div className="text-sm text-slate-300 group-hover:text-white truncate">
                        {result.name}
                      </div>
                      <div className="text-xs text-slate-500 truncate">
                        {result.path}
                      </div>
                      {result.match && (
                        <div className="text-xs text-purple-400 truncate mt-0.5">
                          ...{result.match}...
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : !searching && (
              <div className="text-sm text-slate-500 text-center py-4">
                No files found matching "{searchQuery}"
              </div>
            )}
          </div>
        )}

        {/* File Tree (hide when searching) */}
        {(!showSearch || !searchQuery.trim()) && (
          <>
            {Object.keys(fileTree || {}).length === 0 ? (
              <div className="text-slate-500 text-sm text-center py-8">
                <Folder className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p>No files yet</p>
                <p className="text-xs mt-1">Chat with Claude to generate code!</p>
              </div>
            ) : (
              <FileTreeRenderer
                tree={fileTree}
                expandedFolders={expandedFolders}
                onToggleFolder={onToggleFolder}
                onFileClick={onFileClick}
                onContextMenu={onContextMenu}
              />
            )}
          </>
        )}
      </div>

      {/* Resize Handle */}
      <div
        className="absolute top-0 right-0 w-2 h-full cursor-col-resize hover:bg-purple-500/50 active:bg-purple-500 transition-colors z-10"
        onMouseDown={handleMouseDown}
        style={{ background: isResizing ? '#a855f7' : 'transparent' }}
      />
    </div>
  )
}
