import { useState, useRef, useEffect } from 'react'
import { TrendingUp, CheckCircle, History, ChevronDown, FileCode } from 'lucide-react'

export default function ToolsDropdown({ viewMode, setViewMode, setSelectedTool }) {
  const [showDropdown, setShowDropdown] = useState(false)
  const dropdownRef = useRef(null)

  const tools = [
    { id: 'quality', name: 'Quality Check', icon: CheckCircle },
    { id: 'infrastructure', name: 'Infrastructure', icon: TrendingUp },
    { id: 'code-architecture', name: 'Code Architecture', icon: FileCode },
    { id: 'versions', name: 'Version History', icon: History }
  ]

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowDropdown(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleToolClick = (toolId) => {
    setViewMode('tools')
    setSelectedTool(toolId)
    setShowDropdown(false)
  }

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => {
          if (viewMode === 'tools') {
            setShowDropdown(!showDropdown)
          } else {
            setViewMode('tools')
            setSelectedTool('infrastructure')
          }
        }}
        className={`px-3 py-1.5 rounded flex items-center gap-2 text-sm transition-colors ${
          viewMode === 'tools' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-white'
        }`}
      >
        <TrendingUp className="w-4 h-4" />
        Tools
        <ChevronDown className={`w-3 h-3 transition-transform ${showDropdown ? 'rotate-180' : ''}`} />
      </button>

      {showDropdown && viewMode === 'tools' && (
        <div className="absolute top-full left-0 mt-1 bg-slate-800 border border-slate-700 rounded-lg shadow-xl py-1 min-w-[180px] z-50">
          {tools.map(tool => {
            const Icon = tool.icon
            return (
              <button
                key={tool.id}
                onClick={() => handleToolClick(tool.id)}
                className="w-full px-4 py-2 text-left hover:bg-slate-700 text-white flex items-center gap-2 text-sm transition-colors"
              >
                <Icon className="w-4 h-4" />
                {tool.name}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
