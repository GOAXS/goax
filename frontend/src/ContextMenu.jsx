import { Trash2, Edit3, Move, FolderPlus, Copy, Download, Upload, FilePlus, Star } from 'lucide-react'

export default function ContextMenu({ x, y, target, onClose, onAction, favorites = [] }) {
  const isFolder = target.isFolder
  const actions = [
    { id: 'rename', label: 'Rename', icon: Edit3, color: 'text-blue-400' },
    { id: 'move', label: 'Move to...', icon: Move, color: 'text-purple-400' },
    { id: 'duplicate', label: 'Duplicate', icon: Copy, color: 'text-green-400' },
    { id: 'copypath', label: 'Copy Path', icon: Copy, color: 'text-cyan-400' },
    { id: 'favorite', label: favorites.find(f => f.path === target.path) ? 'Remove from Favorites' : 'Add to Favorites', icon: Star, color: 'text-yellow-400' },
    { id: 'download', label: isFolder ? 'Download as ZIP' : 'Download', icon: Download, color: 'text-cyan-400' },
    ...(isFolder ? [
      { id: 'upload', label: 'Upload File', icon: Upload, color: 'text-blue-400' },
      { id: 'createfile', label: 'Create File', icon: FilePlus, color: 'text-green-400' },
      { id: 'newfolder', label: 'New Folder', icon: FolderPlus, color: 'text-yellow-400' }
    ] : []),
    { id: 'delete', label: 'Delete', icon: Trash2, color: 'text-red-400' }
  ]

  return (
    <>
      <div className="fixed inset-0 z-40" onClick={onClose} />
      <div className="fixed z-50 bg-slate-800 border border-slate-700 rounded-lg shadow-2xl py-2 min-w-[200px]" style={{ left: x, top: y }}>
        {actions.map(action => {
          const Icon = action.icon
          return (
            <button
              key={action.id}
              onClick={() => { onAction(action.id); onClose() }}
              className="w-full px-4 py-2 hover:bg-slate-700 flex items-center gap-3 text-left transition-colors"
            >
              <Icon className={`w-4 h-4 ${action.color}`} />
              <span className="text-white text-sm">{action.label}</span>
            </button>
          )
        })}
      </div>
    </>
  )
}
