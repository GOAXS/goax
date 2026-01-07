import { useState } from 'react'
import { Settings, LogIn, File, FileCode, FileJson, FileText, FileImage } from 'lucide-react'
import FileStats from './FileStats'
import FileTreeRenderer from './FileTreeRenderer'
import ProjectSelector from './ProjectSelector'
import BudgetDisplay from './BudgetDisplay'

export default function Sidebar({
  sidebarWidth,
  selectedProject,
  projects,
  fileTree,
  expandedFolders,
  favorites,
  costs,
  onProjectChange,
  onToggleFolder,
  onFileClick,
  onShowAuth,
  onShowProfile,
  onContextMenu,
  onResizeStart
}) {
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState('name')

  const getFileIcon = (filename) => {
    const ext = filename.split('.').pop().toLowerCase()
    const iconProps = "w-4 h-4"
    
    if (ext === 'jsx' || ext === 'js' || ext === 'ts' || ext === 'tsx') 
      return <FileCode className={`${iconProps} text-blue-400`} />
    if (ext === 'py') 
      return <FileCode className={`${iconProps} text-yellow-400`} />
    if (ext === 'json') 
      return <FileJson className={`${iconProps} text-green-400`} />
    if (ext === 'txt' || ext === 'md') 
      return <FileText className={`${iconProps} text-slate-400`} />
    if (ext === 'css' || ext === 'html') 
      return <FileCode className={`${iconProps} text-purple-400`} />
    if (ext === 'png' || ext === 'jpg' || ext === 'jpeg' || ext === 'gif') 
      return <FileImage className={`${iconProps} text-pink-400`} />
    return <File className={`${iconProps} text-slate-500`} />
  }

  return (
    <>
      <div className="border-r border-slate-800 flex flex-col relative" style={{ width: `${sidebarWidth}px` }}>
        {/* Header */}
        <div className="p-4 border-b border-slate-800">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              GOAX
            </h1>
            <div className="flex gap-2">
              <button 
                onClick={onShowAuth} 
                className="p-1.5 hover:bg-slate-800 rounded" 
                title="Login"
              >
                <LogIn className="w-4 h-4 text-slate-400" />
              </button>
              <button 
                onClick={onShowProfile} 
                className="p-1.5 hover:bg-slate-800 rounded" 
                title="Settings"
              >
                <Settings className="w-4 h-4 text-slate-400 cursor-pointer hover:text-purple-400 transition-colors" />
              </button>
            </div>
          </div>
          
          <ProjectSelector
            selectedProject={selectedProject}
            projects={projects}
            onSelectProject={onProjectChange}
          />
        </div>

        {/* File Tree */}
        <div className="flex-1 overflow-y-auto p-4">
          <div className="mb-4">
            <div className="text-xs font-semibold text-slate-500 mb-2 flex items-center justify-between">
              <span className="hidden">FILES</span>
              <FileStats />
            </div>
            <FileTreeRenderer
              tree={fileTree}
              expandedFolders={expandedFolders}
              onToggleFolder={onToggleFolder}
              onFileClick={onFileClick}
              onContextMenu={onContextMenu}
            />
          </div>
        </div>

        {/* Search and Toolbar */}
        <div className="px-2 mb-3 space-y-2">
          <input
            type="text"
            placeholder="Search files..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-3 py-1.5 text-xs bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <div className="flex gap-2">
            <button
              onClick={() => onToggleFolder('expand-all')}
              className="flex-1 px-2 py-1 bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 rounded"
            >
              Expand All
            </button>
            <button
              onClick={() => onToggleFolder('collapse-all')}
              className="flex-1 px-2 py-1 bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 rounded"
            >
              Collapse All
            </button>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="flex-1 px-2 py-1 bg-slate-800 border border-slate-700 text-xs text-white rounded"
            >
              <option value="name">Name</option>
              <option value="type">Type</option>
            </select>
          </div>
        </div>

        {/* Favorites */}
        {favorites.length > 0 && (
          <div className="mb-3 px-2">
            <div className="text-xs font-semibold text-yellow-400 mb-1 flex items-center gap-1">
              ⭐ FAVORITES
            </div>
            {favorites.map(fav => (
              <div 
                key={fav.path} 
                onClick={() => onFileClick(fav.name, fav.path)} 
                onContextMenu={(e) => { 
                  e.preventDefault()
                  onContextMenu({ 
                    x: e.clientX, 
                    y: e.clientY, 
                    target: { name: fav.name, path: fav.path, isFolder: false } 
                  })
                }}
                className="flex items-center gap-2 py-1 px-2 hover:bg-slate-800 cursor-pointer rounded text-sm"
              >
                {getFileIcon(fav.name)}
                <span className="text-slate-300 truncate flex-1">{fav.name}</span>
              </div>
            ))}
          </div>
        )}

        {/* Budget Display */}
        <BudgetDisplay costs={costs} />
      </div>

      {/* Resize Handle */}
      <div 
        className="w-1 hover:w-2 bg-slate-700 hover:bg-blue-500 cursor-col-resize transition-all"
        onMouseDown={onResizeStart}
      />
    </>
  )
}
