import { useState, useEffect } from 'react'
import CollapsibleSidebar from './components/CollapsibleSidebar'
import ProjectSelector from './components/ProjectSelector'
import FileTreeRenderer from './components/FileTreeRenderer'
import MainContent from './components/MainContent'
import FloatingChat from './components/FloatingChat'
import AuthPage from './components/AuthPage'
import UserProfile from './components/UserProfile'
import FileUploader from './FileUploader'
import ContextMenu from './ContextMenu'
import FileActionModal from './FileActionModal'
import VisualPlanningBoard from './VisualPlanningBoard'

function App() {
  // State management
  const [expandedFolders, setExpandedFolders] = useState(['frontend', 'backend'])
  const [selectedProject, setSelectedProject] = useState('Loading...')
  const [viewMode, setViewMode] = useState('chat')
  const [selectedTool, setSelectedTool] = useState('infrastructure')
  const [sidebarExpanded, setSidebarExpanded] = useState(true)
  const [showProfile, setShowProfile] = useState(false)
  const [showAuth, setShowAuth] = useState(false)
  const [selectedFile, setSelectedFile] = useState(null)
  const [openFiles, setOpenFiles] = useState([])
  const [uploadFolder, setUploadFolder] = useState(null)
  const [contextMenu, setContextMenu] = useState(null)
  const [fileAction, setFileAction] = useState(null)
  const [recentFiles, setRecentFiles] = useState([])
  const [favorites, setFavorites] = useState([])
  const [projects, setProjects] = useState([])
  const [fileTree, setFileTree] = useState({})
  const [stats, setStats] = useState({})
  const [costs, setCosts] = useState({})
  
  // Floating chat state
  const [chatFloating, setChatFloating] = useState(false)
  const [chatMinimized, setChatMinimized] = useState(false)
  const [chatPosition, setChatPosition] = useState({ x: window.innerWidth - 420, y: 100 })
  const [isDragging, setIsDragging] = useState(false)
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 })

  // Load data on mount
  useEffect(() => {
    fetch('http://35.212.62.247:8000/api/projects/current')
      .then(res => res.json())
      .then(data => setSelectedProject(data.name))
      .catch(() => setSelectedProject('GOAX'))
    
    fetch('http://35.212.62.247:8000/api/projects')
      .then(res => res.json())
      .then(data => setProjects(data.projects || []))
    
    fetch('http://35.212.62.247:8000/api/filesystem/tree')
      .then(res => res.json())
      .then(data => setFileTree(data.tree || {}))
    
    fetch('http://35.212.62.247:8000/api/filesystem/stats')
      .then(res => res.json())
      .then(data => setStats(data || {}))
    
    fetch('http://35.212.62.247:8000/api/analytics/costs')
      .then(res => res.json())
      .then(data => setCosts(data || {}))

    const savedRecent = localStorage.getItem('recentFiles')
    const savedFavorites = localStorage.getItem('favorites')
    if (savedRecent) setRecentFiles(JSON.parse(savedRecent))
    if (savedFavorites) setFavorites(JSON.parse(savedFavorites))
  }, [])

  // View change handler
  const handleViewChange = (viewId) => {
    if (viewId === 'chat') {
      setViewMode('chat')
    } else if (viewId === 'planning') {
      setViewMode('planning')
    } else if (viewId === 'videos') {
      setViewMode('videos')
    } else if (viewId === 'preview') {
      setViewMode('preview')
    } else if (viewId === 'deploy') {
      setViewMode('deploy')
    } else if (viewId.startsWith('tools-')) {
      setViewMode('tools')
      const tool = viewId.replace('tools-', '')
      setSelectedTool(tool)
    }
  }

  // Handlers
  const handleToggleFolder = (folder) => {
    if (folder === 'expand-all') {
      setExpandedFolders(['frontend', 'frontend/src', 'frontend/components', 'backend', 'backend/routes'])
    } else if (folder === 'collapse-all') {
      setExpandedFolders([])
    } else {
      setExpandedFolders(prev =>
        prev.includes(folder) ? prev.filter(f => f !== folder) : [...prev, folder]
      )
    }
  }

  const handleFileClick = (name, path) => {
    const file = { name, path }
    setSelectedFile(file)
    setViewMode('file-editor')
    
    if (!openFiles.find(f => f.path === path)) {
      setOpenFiles([...openFiles, file])
    }
    
    setRecentFiles(prev => {
      const filtered = prev.filter(f => f.path !== path)
      const updated = [file, ...filtered].slice(0, 10)
      localStorage.setItem('recentFiles', JSON.stringify(updated))
      return updated
    })
  }

  const handleCloseFile = () => {
    setOpenFiles(openFiles.filter(f => f.path !== selectedFile.path))
    setSelectedFile(null)
    setViewMode('chat')
  }

  const handleChatDragStart = (e) => {
    if (!chatFloating) return
    setIsDragging(true)
    setDragOffset({
      x: e.clientX - chatPosition.x,
      y: e.clientY - chatPosition.y
    })
  }

  const handleChatDrag = (e) => {
    if (!isDragging) return
    setChatPosition({
      x: e.clientX - dragOffset.x,
      y: e.clientY - dragOffset.y
    })
  }

  const handleChatDragStop = () => {
    setIsDragging(false)
  }

  const handleContextMenuAction = (action) => {
    if (action === 'upload') {
      setUploadFolder(contextMenu.target.path)
      setContextMenu(null)
    } else if (action === 'favorite') {
      const file = { name: contextMenu.target.name, path: contextMenu.target.path }
      setFavorites(prev => {
        const existing = prev.find(f => f.path === file.path)
        const updated = existing ? prev.filter(f => f.path !== file.path) : [...prev, file]
        localStorage.setItem('favorites', JSON.stringify(updated))
        return updated
      })
      setContextMenu(null)
    } else {
      setFileAction({ action, target: contextMenu.target })
      setContextMenu(null)
    }
  }

  const refreshFileTree = () => {
    fetch('http://35.212.62.247:8000/api/filesystem/tree')
      .then(res => res.json())
      .then(data => setFileTree(data.tree || {}))
  }

  if (showAuth) {
    return <AuthPage onClose={() => setShowAuth(false)} />
  }

  return (
    <div className="h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white flex">
      <CollapsibleSidebar
        isExpanded={sidebarExpanded}
        onToggle={() => setSidebarExpanded(!sidebarExpanded)}
        selectedView={viewMode === 'tools' ? `tools-${selectedTool}` : viewMode}
        onViewChange={handleViewChange}
      >
        {/* Files section */}
        <div className="px-2">
          <ProjectSelector
            selectedProject={selectedProject}
            projects={projects}
            onSelectProject={setSelectedProject}
          />
          <div className="mt-4">
            <FileTreeRenderer
              tree={fileTree}
              expandedFolders={expandedFolders}
              onToggleFolder={handleToggleFolder}
              onFileClick={handleFileClick}
              onContextMenu={setContextMenu}
            />
          </div>
        </div>
      </CollapsibleSidebar>

      <div className="flex-1 flex flex-col relative">
        <div className="border-b border-slate-800 px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold">Build Anything</h2>
              <p className="text-slate-400 text-sm">Natural language → Full-stack app in seconds</p>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-slate-800 rounded-lg">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              <span className="text-sm text-slate-300">Economy mode</span>
            </div>
          </div>
        </div>

        <MainContent
          viewMode={viewMode}
          selectedTool={selectedTool}
          chatFloating={chatFloating}
          selectedFile={selectedFile}
          openFiles={openFiles}
          onSwitchFile={setSelectedFile}
          onCloseFile={handleCloseFile}
        />

        <FloatingChat
          chatFloating={chatFloating}
          chatMinimized={chatMinimized}
          chatPosition={chatPosition}
          isDragging={isDragging}
          onMinimize={() => setChatMinimized(!chatMinimized)}
          onMaximize={() => setChatFloating(false)}
          onStartDrag={handleChatDragStart}
          onDrag={handleChatDrag}
          onStopDrag={handleChatDragStop}
        />
      </div>

      {uploadFolder && (
        <FileUploader
          targetFolder={uploadFolder}
          onClose={() => setUploadFolder(null)}
          onSuccess={refreshFileTree}
        />
      )}

      {contextMenu && (
        <ContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          target={contextMenu.target}
          favorites={favorites}
          onClose={() => setContextMenu(null)}
          onAction={handleContextMenuAction}
        />
      )}

      {fileAction && (
        <FileActionModal
          action={fileAction.action}
          target={fileAction.target}
          folders={['frontend', 'frontend/src', 'backend', 'backend/routes']}
          onClose={() => setFileAction(null)}
          onSuccess={() => {
            refreshFileTree()
            setFileAction(null)
          }}
        />
      )}

      {showProfile && (
        <UserProfile onClose={() => setShowProfile(false)} />
      )}
    </div>
  )
}

export default App
