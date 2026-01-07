import { useState } from 'react'
import { Upload, X, File, Loader, FilePlus } from 'lucide-react'

export default function FileUploader({ targetFolder, onClose, onSuccess }) {
  const [mode, setMode] = useState('choose')
  const [file, setFile] = useState(null)
  const [fileName, setFileName] = useState('')
  const [fileContent, setFileContent] = useState('')
  const [uploading, setUploading] = useState(false)
  const [dragging, setDragging] = useState(false)

  const handleDrop = (e) => {
    e.preventDefault()
    setDragging(false)
    const droppedFile = e.dataTransfer.files[0]
    if (droppedFile) { setFile(droppedFile); setMode('upload') }
  }

  const handleFileSelect = (e) => {
    const selectedFile = e.target.files[0]
    if (selectedFile) { setFile(selectedFile); setMode('upload') }
  }

  const handleUpload = async () => {
    if (!file) return
    setUploading(true)
    const formData = new FormData()
    formData.append('file', file)
    formData.append('folder', targetFolder)
    try {
      const res = await fetch('http://35.212.62.247:8000/upload', { method: 'POST', body: formData })
      const data = await res.json()
      if (data.status === 'success') { alert('✅ File uploaded!'); if (onSuccess) onSuccess(); onClose() }
      else alert('❌ Upload failed: ' + data.message)
    } catch (err) { alert('❌ Error: ' + err.message) }
    setUploading(false)
  }

  const handleCreate = async () => {
    if (!fileName.trim()) { alert('Please enter a file name'); return }
    setUploading(true)
    try {
      const res = await fetch('http://35.212.62.247:8000/create-file', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ folder: targetFolder, filename: fileName, content: fileContent })
      })
      const data = await res.json()
      if (data.status === 'success') { alert('✅ File created!'); if (onSuccess) onSuccess(); onClose() }
      else alert('❌ Create failed: ' + data.message)
    } catch (err) { alert('❌ Error: ' + err.message) }
    setUploading(false)
  }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-slate-900 rounded-2xl border border-slate-700 shadow-2xl max-w-md w-full p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            {mode === 'create' ? <FilePlus className="w-6 h-6 text-green-400" /> : <Upload className="w-6 h-6 text-blue-400" />}
            {mode === 'create' ? 'Create New File' : 'Upload File'}
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-800 rounded-lg">
            <X className="w-5 h-5 text-slate-400" />
          </button>
        </div>
        <div className="mb-4 text-sm text-slate-400">
          Target: <span className="text-purple-400 font-semibold">/{targetFolder}</span>
        </div>

        {mode === 'choose' && (
          <div className="space-y-3">
            <button onClick={() => setMode('upload')} className="w-full p-6 bg-slate-800 hover:bg-slate-700 border-2 border-slate-700 hover:border-blue-500 rounded-xl">
              <Upload className="w-12 h-12 text-blue-400 mx-auto mb-3" />
              <h3 className="text-white font-bold mb-1">Upload File</h3>
              <p className="text-sm text-slate-400">Upload from your computer</p>
            </button>
            <button onClick={() => setMode('create')} className="w-full p-6 bg-slate-800 hover:bg-slate-700 border-2 border-slate-700 hover:border-green-500 rounded-xl">
              <FilePlus className="w-12 h-12 text-green-400 mx-auto mb-3" />
              <h3 className="text-white font-bold mb-1">Create New File</h3>
              <p className="text-sm text-slate-400">Create a new empty file</p>
            </button>
          </div>
        )}

        {mode === 'upload' && (
          <>
            <div onDragOver={(e) => { e.preventDefault(); setDragging(true) }} onDragLeave={() => setDragging(false)} onDrop={handleDrop}
              className={`border-2 border-dashed rounded-xl p-8 text-center transition-all mb-4 ${dragging ? 'border-blue-500 bg-blue-900/20' : 'border-slate-600'}`}>
              {file ? (
                <div className="flex items-center justify-center gap-3 text-white">
                  <File className="w-8 h-8 text-blue-400" />
                  <div className="text-left">
                    <div className="font-semibold">{file.name}</div>
                    <div className="text-sm text-slate-400">{(file.size / 1024).toFixed(2)} KB</div>
                  </div>
                </div>
              ) : (
                <>
                  <Upload className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                  <p className="text-white font-semibold mb-2">Drop file or click to browse</p>
                </>
              )}
            </div>
            <input type="file" onChange={handleFileSelect} className="hidden" id="fileInput" />
            <label htmlFor="fileInput" className="block w-full px-4 py-3 bg-slate-800 hover:bg-slate-700 text-white text-center rounded-lg cursor-pointer mb-3">
              Choose File
            </label>
            {file && (
              <button onClick={handleUpload} disabled={uploading} className="w-full px-4 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 text-white font-semibold rounded-lg flex items-center justify-center gap-2">
                {uploading ? <><Loader className="w-4 h-4 animate-spin" />Uploading...</> : <><Upload className="w-4 h-4" />Upload</>}
              </button>
            )}
            <button onClick={() => { setMode('choose'); setFile(null) }} className="w-full mt-3 px-4 py-2 text-slate-400 hover:text-white">← Back</button>
          </>
        )}

        {mode === 'create' && (
          <>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-300 mb-2">File Name</label>
                <input type="text" value={fileName} onChange={(e) => setFileName(e.target.value)} placeholder="example.jsx"
                  className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-green-500" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-300 mb-2">Initial Content (Optional)</label>
                <textarea value={fileContent} onChange={(e) => setFileContent(e.target.value)} placeholder="// Your code here..."
                  className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-green-500 min-h-[120px] font-mono text-sm" />
              </div>
              <button onClick={handleCreate} disabled={uploading || !fileName.trim()}
                className="w-full px-4 py-3 bg-green-600 hover:bg-green-700 disabled:bg-gray-600 text-white font-semibold rounded-lg flex items-center justify-center gap-2">
                {uploading ? <><Loader className="w-4 h-4 animate-spin" />Creating...</> : <><FilePlus className="w-4 h-4" />Create File</>}
              </button>
              <button onClick={() => { setMode('choose'); setFileName(''); setFileContent('') }} className="w-full px-4 py-2 text-slate-400 hover:text-white">← Back</button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
