import { MessageSquare, TrendingUp, Film, Eye, Cloud } from 'lucide-react'
import ToolsDropdown from './ToolsDropdown'

export default function TopNav({ viewMode, setViewMode, setSelectedTool }) {
  return (
    <div className="flex gap-2">
      <button
        onClick={() => setViewMode('chat')}
        className={`px-3 py-1.5 rounded flex items-center gap-2 text-sm transition-colors ${
          viewMode === 'chat' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-white'
        }`}
      >
        <MessageSquare className="w-4 h-4" />
        Chat
      </button>

      <ToolsDropdown 
        viewMode={viewMode} 
        setViewMode={setViewMode} 
        setSelectedTool={setSelectedTool} 
      />

      <button
        onClick={() => setViewMode('videos')}
        className={`px-3 py-1.5 rounded flex items-center gap-2 text-sm transition-colors ${
          viewMode === 'videos' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-white'
        }`}
      >
        <Film className="w-4 h-4" />
        Video Studio
      </button>

      <button
        onClick={() => setViewMode('preview')}
        className={`px-3 py-1.5 rounded flex items-center gap-2 text-sm transition-colors ${
          viewMode === 'preview' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-white'
        }`}
      >
        <Eye className="w-4 h-4" />
        Preview
      </button>

      <button
        onClick={() => setViewMode('deploy')}
        className={`px-3 py-1.5 rounded flex items-center gap-2 text-sm transition-colors ${
          viewMode === 'deploy' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-white'
        }`}
      >
        <Cloud className="w-4 h-4" />
        Deploy
      </button>
    </div>
  )
}
