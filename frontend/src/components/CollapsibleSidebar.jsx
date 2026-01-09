import { useState } from 'react'
import ContextManager from './ContextManager'
import { ChevronLeft, ChevronRight, Folder, MessageSquare, Hammer, Search, Rocket, Zap, User, Shield, Eye, Code, MonitorPlay, ShieldCheck, Download, ShoppingBag, Cloud,  DollarSign, RefreshCw, Box, GitBranch } from 'lucide-react'

const getAuthHeaders = () => {
  const token = localStorage.getItem('goax_token')
  return token ? { 'Authorization': 'Bearer ' + token } : {}
}

export default function CollapsibleSidebar({
  isExpanded,
  onToggle,
  selectedView,
  onViewChange,
  onFilesClick,
  onShowProfile,
  currentUser,
  onLogout
}) {
  const [openDropdown, setOpenDropdown] = useState(null)
  
  // Check if user is admin
  const isAdmin = currentUser?.id === 1

  const handleItemClick = (itemId, itemType) => {
    if (!isExpanded && (itemType === 'dropdown' || itemType === 'section')) {
      onToggle()
      setTimeout(() => {
        if (itemType === 'section') {
          onFilesClick()
        } else {
          setOpenDropdown(itemId)
        }
      }, 100)
      return
    }

    if (itemType === 'section') {
      onFilesClick()
    } else if (itemType === 'dropdown') {
      setOpenDropdown(openDropdown === itemId ? null : itemId)
    } else if (itemType === 'button') {
      // Track tab clicks for visual-editor and preview
      if (itemId === 'visual-editor' || itemId === 'preview') {
        const tabName = itemId === 'visual-editor' ? 'visual_editor' : 'live_preview'
        fetch('http://35.212.62.247:8000/api/user-activity/tab', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ user_id: currentUser?.id || 1, tab: tabName })
        }).catch(() => {})
      }
      onViewChange(itemId)
    }
  }

  const menuItems = [
    // Admin only - shows at top
    ...(isAdmin ? [{ id: 'admin', icon: Shield, label: 'Admin Dashboard', type: 'button' }] : []),
    { id: 'divider-top', type: 'divider' },
    { id: 'chat', icon: MessageSquare, label: 'Chat', type: 'button' },
    { id: 'visual-editor', icon: Code, label: 'Visual Editor', type: 'button' },
    { id: 'preview', icon: MonitorPlay, label: 'Live Preview', type: 'button' },
    { id: 'testing', icon: Zap, label: 'Pre-Deploy Test', type: 'button' },
    { id: 'files', icon: Folder, label: 'Files', type: 'section' },
    { id: 'divider', type: 'divider' },
    {
      id: 'build',
      icon: Hammer,
      label: 'Build',
      type: 'dropdown',
      items: [
        { id: 'planning-new', label: 'Planning Board' },
        { id: 'videos', label: 'Video Studio' }
      ]
    },
    {
      id: 'review',
      icon: Search,
      label: 'Review',
      type: 'dropdown',
      items: [
        { id: 'tools-quality', label: 'Quality Check' },
        { id: 'tools-infrastructure', label: 'Infrastructure' },
        { id: 'tools-code-architecture', label: 'Code Architecture' },
        { id: 'tools-system-architecture', label: 'System Architecture' }
      ]
    },
    { id: 'import-project', icon: Download, label: 'Import Project', type: 'button' },
    { id: 'marketplace', icon: ShoppingBag, label: 'Cloud Marketplace', type: 'button' },
    { id: 'protection', icon: Shield, label: 'Code Protection', type: 'button' },
    { id: 'migration', icon: RefreshCw, label: 'Migration', type: 'button' },
    { id: 'cost-monitor', icon: DollarSign, label: 'Cost Monitor', type: 'button' },
    { id: 'sandbox', icon: Box, label: 'Sandbox', type: 'button' },
    { id: 'git', icon: GitBranch, label: 'Git', type: 'button' },
    { id: 'deploy', icon: Rocket, label: 'Deploy', type: 'button' }
  ]

  return (
    <div className={`h-screen bg-slate-900 border-r border-slate-800 transition-all duration-300 flex flex-col ${isExpanded ? 'w-64' : 'w-16'}`}>
      {/* Header */}
      <div className="p-4 border-b border-slate-800">
        <div className="flex items-center justify-between mb-2">
          {isExpanded && (
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">GOAX</h1>
              {isAdmin && <span className="text-xs text-yellow-400">Admin</span>}
            </div>
          )}
          <button onClick={onToggle} className="p-2 hover:bg-slate-800 rounded">
            {isExpanded ? <ChevronLeft className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Menu Items */}
      <div className="flex-1 overflow-y-auto py-4">
        {menuItems.map((item) => {
          if (item.type === 'divider') {
            return <div key={item.id} className="my-2 border-t border-slate-700 mx-2" />
          }

          const Icon = item.icon
          const isActive = selectedView === item.id || (item.items && item.items.some(sub => selectedView === sub.id))

          if (item.type === 'section' || item.type === 'button') {
            return (
              <button
                key={item.id}
                onClick={() => handleItemClick(item.id, item.type)}
                className={`w-full flex items-center gap-3 px-4 py-3 hover:bg-slate-800 transition-colors ${
                  isActive ? 'bg-purple-600 text-white' : 'text-slate-300'
                } ${item.id === 'admin' ? 'bg-yellow-500/10 hover:bg-yellow-500/20 border-l-2 border-yellow-500' : ''}`}
                title={!isExpanded ? item.label : ''}
              >
                <Icon className={`w-5 h-5 flex-shrink-0 ${item.id === 'admin' ? 'text-yellow-400' : ''}`} />
                {isExpanded && <span className={item.id === 'admin' ? 'text-yellow-400 font-medium' : ''}>{item.label}</span>}
              </button>
            )
          }

          if (item.type === 'dropdown') {
            const isOpen = openDropdown === item.id
            return (
              <div key={item.id}>
                <button
                  onClick={() => handleItemClick(item.id, item.type)}
                  className={`w-full flex items-center gap-3 px-4 py-3 hover:bg-slate-800 transition-colors ${
                    isActive ? 'bg-slate-800 text-white' : 'text-slate-300'
                  }`}
                  title={!isExpanded ? item.label : ''}
                >
                  <Icon className="w-5 h-5 flex-shrink-0" />
                  {isExpanded && <span className="flex-1 text-left">{item.label}</span>}
                  {isExpanded && item.items && (
                    <ChevronRight className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-90' : ''}`} />
                  )}
                </button>
                {isExpanded && isOpen && item.items && (
                  <div className="bg-slate-800/50">
                    {item.items.map(subItem => (
                      <button
                        key={subItem.id}
                        onClick={() => onViewChange(subItem.id)}
                        className={`w-full text-left px-12 py-2 hover:bg-slate-700 transition-colors text-sm ${
                          selectedView === subItem.id ? 'text-purple-400' : 'text-slate-400'
                        }`}
                      >
                        {subItem.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )
          }

          return null
        })}
      </div>

      {/* Context Manager */}
      <div className="border-t border-slate-800 p-3">
        <ContextManager
          projectId="goax-brain"
          onContextUpdate={() => {}}
        />
      </div>

      {/* User Profile */}
      <div className="border-t border-slate-800 p-3">
        <div className={`${!isExpanded ? 'flex justify-center' : ''}`}>
          <button
            onClick={onShowProfile}
            className={`${isExpanded ? 'w-full' : ''} flex items-center gap-3 px-3 py-2.5 bg-gradient-to-r from-purple-900/30 to-blue-900/30 hover:from-purple-900/50 hover:to-blue-900/50 border border-purple-500/20 rounded-lg transition-all ${!isExpanded ? 'justify-center' : ''}`}
            title={!isExpanded ? currentUser?.name : ''}
          >
            <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${isAdmin ? 'bg-gradient-to-br from-yellow-500 to-orange-500' : 'bg-gradient-to-br from-purple-500 to-blue-500'}`}>
              {isAdmin ? <Shield className="w-4 h-4 text-white" /> : <User className="w-4 h-4 text-white" />}
            </div>
            {isExpanded && currentUser && (
              <div className="flex-1 text-left overflow-hidden">
                <div className="text-sm font-semibold text-white truncate">{currentUser.name}</div>
                <div className="text-xs text-slate-400 truncate">{currentUser.email}</div>
              </div>
            )}
          </button>
        </div>
        {isExpanded && currentUser && (
          <button
            onClick={onLogout}
            className="w-full mt-2 px-3 py-2 bg-slate-800 hover:bg-red-900/30 text-slate-400 hover:text-red-400 text-xs rounded-lg transition-all border border-slate-700 hover:border-red-500/30"
          >
            Sign Out
          </button>
        )}
      </div>
    </div>
  )
}
