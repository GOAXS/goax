import { MessageSquare, TrendingUp, Film, Eye, Cloud, Lightbulb } from 'lucide-react'
import ToolsDropdown from './ToolsDropdown'

export default function TopNavBar({ viewMode, onViewModeChange, selectedTool, onToolChange }) {
  return (
    <div className="border-b border-slate-800 px-6 py-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Build Anything</h2>
          <p className="text-slate-400 text-sm">Natural language → Full-stack app in seconds</p>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-4 py-2 bg-slate-800 rounded-lg">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              <span className="text-sm text-slate-300">Economy mode</span>
            </div>
          </div>

          <div className="flex gap-2 bg-slate-800 p-1 rounded-lg">
            <button
              onClick={() => onViewModeChange('chat')}
              className={`px-3 py-1.5 rounded flex items-center gap-2 text-sm transition-colors ${
                viewMode === 'chat' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              <MessageSquare className="w-4 h-4" />
              Chat
            </button>
            <ToolsDropdown viewMode={viewMode} setViewMode={onViewModeChange} setSelectedTool={onToolChange} />
            <button
              onClick={() => onViewModeChange('videos')}
              className={`px-3 py-1.5 rounded flex items-center gap-2 text-sm transition-colors ${
                viewMode === 'videos' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Film className="w-4 h-4" />
              Video Studio
            </button>
            <button
              onClick={() => onViewModeChange('planning')}
              className={`px-3 py-1.5 rounded flex items-center gap-2 text-sm transition-colors ${
                viewMode === 'planning' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Lightbulb className="w-4 h-4" />
              Planning
            </button>
            <button
              onClick={() => onViewModeChange('preview')}
              className={`px-3 py-1.5 rounded flex items-center gap-2 text-sm transition-colors ${
                viewMode === 'preview' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Eye className="w-4 h-4" />
              Preview
            </button>
            <button
              onClick={() => onViewModeChange('deploy')}
              className={`px-3 py-1.5 rounded flex items-center gap-2 text-sm transition-colors ${
                viewMode === 'deploy' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Cloud className="w-4 h-4" />
              Deploy
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
