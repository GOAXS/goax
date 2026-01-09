import { useState, useEffect } from 'react'
import CollapsibleSidebar from './components/CollapsibleSidebar'
import FilePanel from './components/FilePanel'
import MainContent from './components/MainContent'
import FloatingChat from './components/FloatingChat'
import AuthPage from './components/AuthPage'
import UserProfile from './components/UserProfile'
import FileUploader from './FileUploader'
import ContextMenu from './ContextMenu'
import FileActionModal from './FileActionModal'

import CostTracker from './components/CostTracker'
import CloudProviderSettings from './components/CloudProviderSettings'
import ImportProject from './components/ImportProject'
import CodeProtectionFlow from './components/CodeProtectionFlow'
import CloudMarketplace from './components/CloudMarketplace'
import ManagedDeploy from './components/ManagedDeploy'
import MigrationAssistant from './components/MigrationAssistant'
import CostMonitor from './components/CostMonitor'
import AICodeAssistant from './components/AICodeAssistant'
function App() {
  // State management
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [currentUser, setCurrentUser] = useState(null)
  const [projectContext, setProjectContext] = useState(null)
  const [costTrackerExpanded, setCostTrackerExpanded] = useState(false)
  const [checkingAuth, setCheckingAuth] = useState(true)

  // Check authentication on mount
  // Helper to get auth headers
  const getAuthHeaders = () => {
    const token = localStorage.getItem('goax_token')
    return token ? { 'Authorization': `Bearer ${token}` } : {}
  }

  useEffect(() => {
    const token = localStorage.getItem('goax_token')
    const user = localStorage.getItem('goax_user')
    
    if (token && user) {
      // Verify token is valid (basic check)
      try {
        const userData = JSON.parse(user)
        setCurrentUser(userData)
        setIsAuthenticated(true)
      } catch (e) {
        // Invalid token/user data
        localStorage.removeItem('goax_token')
        localStorage.removeItem('goax_user')
        setIsAuthenticated(false)
      }
    }
    setCheckingAuth(false)
  }, [])

  const handleLogout = () => {
    localStorage.removeItem('goax_token')
    localStorage.removeItem('goax_user')
    setIsAuthenticated(false)
    setCurrentUser(null)
  }


  const handleAuthSuccess = () => {
    const token = localStorage.getItem('goax_token')
    const user = localStorage.getItem('goax_user')
    if (token && user) {
      setCurrentUser(JSON.parse(user))
      setIsAuthenticated(true)
    }
  }

  const [expandedFolders, setExpandedFolders] = useState(['frontend', 'backend'])
  const [selectedProject, setSelectedProject] = useState('Loading...')
  const [viewMode, setViewMode] = useState(() => localStorage.getItem('goax_viewMode') || 'chat')
  const [selectedTool, setSelectedTool] = useState('infrastructure')
  const [sidebarExpanded, setSidebarExpanded] = useState(true)
  const [showFilePanel, setShowFilePanel] = useState(false)
  const [showProfile, setShowProfile] = useState(false)
  const [showCloudSettings, setShowCloudSettings] = useState(false)
  const [showImportProject, setShowImportProject] = useState(false)
  const [showCodeProtection, setShowCodeProtection] = useState(false)
  const [showMarketplace, setShowMarketplace] = useState(false)
  const [showManagedDeploy, setShowManagedDeploy] = useState(false)
  const [showMigration, setShowMigration] = useState(false)
  const [showCostMonitor, setShowCostMonitor] = useState(false)
  const [showAIAssistant, setShowAIAssistant] = useState(false)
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

  // Load data on mount - only when authenticated
  useEffect(() => {
    if (!isAuthenticated) return
    
    fetch('http://35.212.62.247:8000/api/projects/current', { headers: getAuthHeaders() })
      .then(res => res.json())
      .then(data => setSelectedProject(data.name))
      .catch(() => setSelectedProject('GOAX'))
    
    fetch('http://35.212.62.247:8000/api/projects', { headers: getAuthHeaders() })
      .then(res => res.json())
      .then(data => setProjects(data.projects || []))
    
    fetch('http://35.212.62.247:8000/api/filesystem/tree', { headers: getAuthHeaders() })
      .then(res => res.json())
      .then(data => setFileTree(data.tree || {}))
    
    fetch('http://35.212.62.247:8000/api/filesystem/stats', { headers: getAuthHeaders() })
      .then(res => res.json())
      .then(data => setStats(data || {}))
    
    fetch('http://35.212.62.247:8000/api/analytics/costs', { headers: getAuthHeaders() })
      .then(res => res.json())
      .then(data => setCosts(data || {}))

    const savedRecent = localStorage.getItem('recentFiles')
    const savedFavorites = localStorage.getItem('favorites')
    if (savedRecent) setRecentFiles(JSON.parse(savedRecent))
    if (savedFavorites) setFavorites(JSON.parse(savedFavorites))
  }, [isAuthenticated])

  // Save viewMode to localStorage
  useEffect(() => {
    if (viewMode) {
      localStorage.setItem('goax_viewMode', viewMode)
    }
  }, [viewMode])

  // Handle project creation
  const handleCreateProject = (newProject) => {
    setProjects(prev => [newProject, ...prev])
    setSelectedProject(newProject)
    refreshFileTree()
  }

  // Refresh file tree
  const refreshFileTree = () => {
    const headers = getAuthHeaders()
    if (!headers.Authorization) return
    
    fetch('http://35.212.62.247:8000/api/filesystem/tree', { headers })
      .then(res => res.json())
      .then(data => {
        if (data.tree) setFileTree(data.tree)
      })
      .catch(err => console.error('Failed to refresh:', err))
  }


  // View change handler
  const handleViewChange = (viewId) => {
    if (viewId === 'chat') {
      setViewMode('chat')
    } else if (viewId === 'planning') {
      setViewMode('planning')
    } else if (viewId === 'planning-new') {
      setViewMode('planning-new')
    } else if (viewId === 'videos') {
      setViewMode('videos')
    } else if (viewId === 'visual-editor') {
      setViewMode('visual-editor')
    } else if (viewId === 'preview') {
      setViewMode('preview')
    } else if (viewId === 'marketplace') {
      setViewMode('marketplace')
    } else if (viewId === 'ai-assistant') {
      setViewMode('ai-assistant')
    } else if (viewId === 'migration') {
      setViewMode('migration')
    } else if (viewId === 'cost-monitor') {
      setViewMode('cost-monitor')
    } else if (viewId === 'protection') {
      setViewMode('protection')
    } else if (viewId === 'import-project') {
      setViewMode('import-project')
    } else if (viewId === 'sandbox') {
      setViewMode('sandbox')
    } else if (viewId === 'git') {
      setViewMode('git')
    } else if (viewId === 'deploy') {
      setViewMode('deploy')
    } else if (viewId === 'testing') {
      setViewMode('testing')
    } else if (viewId === 'admin') {
      setViewMode('admin')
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
    setShowFilePanel(false)
    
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


  // Show loading while checking auth
  if (checkingAuth) {
    return (
      <div className="h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-white text-lg">Loading GOAX...</p>
        </div>
      </div>
    )
  }

  // Show auth page if not authenticated
  if (!isAuthenticated) {
    return <AuthPage onClose={handleAuthSuccess} />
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
        onFilesClick={() => setShowFilePanel(!showFilePanel)}
        onShowProfile={() => setShowProfile(true)}
        currentUser={currentUser}
        onLogout={handleLogout}
      />

      <FilePanel
        isOpen={showFilePanel}
        onClose={() => setShowFilePanel(false)}
        selectedProject={selectedProject}
        projects={projects}
        fileTree={fileTree}
        expandedFolders={expandedFolders}
        onProjectChange={setSelectedProject}
        onToggleFolder={handleToggleFolder}
        onFileClick={handleFileClick}
        onContextMenu={setContextMenu}
        onCreateProject={handleCreateProject}
        onRefresh={refreshFileTree}
      />

      <div className="flex-1 flex flex-col relative">
          <div className={`border-b border-slate-800 px-6 py-2 ${viewMode === "preview" ? "hidden" : ""}`}>
          <div>
            <h2 className="text-lg font-semibold">Kreative Studio</h2>
            <p className="text-slate-400 text-xs">Natural language → Full-stack app in seconds</p>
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



      {/* Cloud Marketplace - now in MainContent */}

      {/* Managed Deploy Modal */}
      {showManagedDeploy && (
        <ManagedDeploy
          projectId={selectedProject?.id}
          projectName={selectedProject?.name}
          onClose={() => setShowManagedDeploy(false)}
        />
      )}

      {/* Migration Assistant Modal */}
      {showMigration && (
        <MigrationAssistant
          projectPath={selectedProject?.path}
          onClose={() => setShowMigration(false)}
        />
      )}

      {/* Cost Monitor Modal */}


      {/* AI Code Assistant Modal */}
      {showAIAssistant && (
        <AICodeAssistant
          projectPath={selectedProject?.path}
          projectName={selectedProject?.name}
          onClose={() => setShowAIAssistant(false)}
        />
      )}

      {/* Import Project Modal */}
      {showImportProject && (
        <ImportProject
          onProjectImported={() => {
            refreshFileTree()
            setShowImportProject(false)
          }}
          onClose={() => setShowImportProject(false)}
        />
      )}

      {/* Cloud Provider Settings Modal */}
      <CloudProviderSettings 
        isOpen={showCloudSettings} 
        onClose={() => setShowCloudSettings(false)} 
      />

      <CostTracker
        isExpanded={costTrackerExpanded}
        onToggle={() => setCostTrackerExpanded(!costTrackerExpanded)}
      />
    </div>
  )
}

export default App
