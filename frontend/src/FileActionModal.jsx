import { useState } from 'react'
import { X, Edit3, Move, Trash2, FolderPlus, FilePlus, Loader } from 'lucide-react'

export default function FileActionModal({ action, target, folders, onClose, onSuccess }) {
  const [newName, setNewName] = useState(target?.name || '')
  const [fileContent, setFileContent] = useState('')
  const [fileType, setFileType] = useState('.jsx')
  const [selectedFolder, setSelectedFolder] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async () => {
    setLoading(true)
    try {
      let endpoint, body
      switch(action) {
        case 'rename':
          endpoint = '/rename'
          body = { oldPath: target.path, newName }
          break
        case 'move':
          endpoint = '/move'
          body = { path: target.path, newFolder: selectedFolder }
          break
        case 'delete':
          if (!confirm(`Delete ${target.name}?`)) return
          endpoint = '/delete'
          body = { path: target.path }
          break
        case 'createfile':
          endpoint = '/create-file'
          body = { folder: target.path, filename: newName + fileType, content: fileContent }
          break
        case 'newfolder':
          endpoint = '/create-folder'
          body = { parentPath: target.path, folderName: newName }
          break
        case 'duplicate':
          endpoint = '/duplicate'
          body = { path: target.path }
          break
        case 'download':
          const downloadUrl = target.isFolder 
            ? `http://35.212.62.247:8000/download-folder?path=${target.path}`
            : `http://35.212.62.247:8000/download-file?path=${target.path}`
          window.open(downloadUrl, '_blank')
          onClose()
          return
        default:
          return
      }

      const res = await fetch(`http://35.212.62.247:8000${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      })
      const data = await res.json()
      if (data.status === 'success') {
        alert('✅ Success!')
        onSuccess()
        onClose()
      } else {
        alert('❌ Error: ' + data.message)
      }
    } catch (err) {
      alert('❌ Error: ' + err.message)
    }
    setLoading(false)
  }

  const getTitle = () => {
    const titles = { rename: 'Rename', move: 'Move to Folder', delete: 'Delete', createfile: 'Create File', newfolder: 'New Folder', duplicate: 'Duplicate' }
    return titles[action] || ''
  }

  const getIcon = () => {
    const icons = { 
      rename: <Edit3 className="w-6 h-6 text-blue-400" />, 
      move: <Move className="w-6 h-6 text-purple-400" />, 
      delete: <Trash2 className="w-6 h-6 text-red-400" />, 
      createfile: <FilePlus className="w-6 h-6 text-green-400" />,
      newfolder: <FolderPlus className="w-6 h-6 text-yellow-400" /> 
    }
    return icons[action] || null
  }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-slate-900 rounded-2xl border border-slate-700 shadow-2xl max-w-md w-full p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            {getIcon()} {getTitle()}
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-800 rounded-lg">
            <X className="w-5 h-5 text-slate-400" />
          </button>
        </div>

        {action === 'rename' && (
          <div>
            <label className="block text-sm font-semibold text-slate-300 mb-2">New Name</label>
            <input type="text" value={newName} onChange={(e) => setNewName(e.target.value)}
              className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500" autoFocus />
          </div>
        )}

        {action === 'createfile' && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-2">File Name</label>
              <div className="flex gap-2">
                <input 
                  type="text" 
                  value={newName} 
                  onChange={(e) => setNewName(e.target.value)} 
                  placeholder="MyComponent"
                  className="flex-1 px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-green-500" 
                  autoFocus 
                />
                <select 
                  value={fileType}
                  onChange={(e) => setFileType(e.target.value)}
                  className="px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-green-500"
                >
                  <option value=".jsx">.jsx</option>
                  <option value=".js">.js</option>
                  <option value=".py">.py</option>
                  <option value=".txt">.txt</option>
                  <option value=".json">.json</option>
                  <option value=".css">.css</option>
                  <option value=".html">.html</option>
                  <option value=".md">.md</option>
                </select>
              </div>
              <p className="text-xs text-slate-400 mt-1">💡 Enter name without extension, then select type</p>
            </div>
            
            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-2">Initial Content (Optional)</label>
              <textarea
                value={fileContent}
                onChange={(e) => setFileContent(e.target.value)}
                placeholder="Write code or describe what you want AI to build..."
                rows={6}
                className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-green-500 font-mono text-sm"
              />
            </div>
          </div>
        )}

        {action === 'newfolder' && (
          <div>
            <label className="block text-sm font-semibold text-slate-300 mb-2">Folder Name</label>
            <input type="text" value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="my-folder"
              className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-yellow-500" autoFocus />
          </div>
        )}

        {action === 'move' && (
          <div>
            <label className="block text-sm font-semibold text-slate-300 mb-2">Select Destination</label>
            <select value={selectedFolder} onChange={(e) => setSelectedFolder(e.target.value)}
              className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500">
              <option value="">Choose folder...</option>
              {folders.map(folder => <option key={folder} value={folder}>{folder}</option>)}
            </select>
          </div>
        )}

        {action === 'delete' && (
          <div className="bg-red-900/20 border border-red-500 rounded-lg p-4">
            <p className="text-white">Are you sure you want to delete <strong>{target.name}</strong>?</p>
            <p className="text-sm text-slate-400 mt-2">This action cannot be undone.</p>
          </div>
        )}

        <button onClick={handleSubmit}
          disabled={loading || (action === 'move' && !selectedFolder) || ((action === 'rename' || action === 'newfolder' || action === 'createfile') && !newName.trim())}
          className="mt-6 w-full px-4 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 text-white font-semibold rounded-lg flex items-center justify-center gap-2">
          {loading ? <><Loader className="w-4 h-4 animate-spin" />Processing...</> : getTitle()}
        </button>
      </div>
    </div>
  )
}
