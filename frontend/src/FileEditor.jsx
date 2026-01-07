import { useState, useEffect, useRef } from 'react'
import { Code, Save, X, Download, Search, FileText, Loader } from 'lucide-react'
import Editor from '@monaco-editor/react'

export default function FileEditor({ file, onClose, openFiles = [], onSwitchFile }) {
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [modified, setModified] = useState(false)
  const editorRef = useRef(null)

  const getAuthHeaders = () => {
    const token = localStorage.getItem('goax_token')
    return token ? { 'Authorization': `Bearer ${token}` } : {}
  }

  useEffect(() => {
    loadFile()
  }, [file])

  const loadFile = () => {
    setLoading(true)
    // Remove "my-project/" prefix if present since backend already knows workspace
    const cleanPath = file.path.replace(/^my-project\//, '')
    
    fetch(`http://35.212.62.247:8000/api/filesystem/read?path=${encodeURIComponent(cleanPath)}`, {
      headers: getAuthHeaders()
    })
      .then(res => res.json())
      .then(data => {
        setContent(data.content || '')
        setLoading(false)
      })
      .catch(() => {
        setContent('// Error loading file')
        setLoading(false)
      })
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      const cleanPath = file.path.replace(/^my-project\//, '')
      
      const res = await fetch('http://35.212.62.247:8000/api/filesystem/write', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          ...getAuthHeaders()
        },
        body: JSON.stringify({
          path: cleanPath,
          content: content
        })
      })
      const data = await res.json()
      if (data.success) {
        setModified(false)
        alert('Saved!')
      }
    } catch (err) {
      alert('Error saving')
    }
    setSaving(false)
  }

  const getLanguage = (filename) => {
    const ext = filename.split('.').pop()
    const langs = {
      js: 'javascript', jsx: 'javascript', ts: 'typescript', tsx: 'typescript',
      py: 'python', html: 'html', css: 'css', json: 'json', md: 'markdown'
    }
    return langs[ext] || 'plaintext'
  }

  return (
    <div className="h-full flex flex-col bg-slate-900">
      {/* Tab bar */}
      <div className="flex items-center bg-slate-800 border-b border-slate-700 overflow-x-auto">
        {openFiles.map(f => (
          <button
            key={f.path}
            onClick={() => onSwitchFile(f)}
            className={`flex items-center gap-2 px-4 py-2 border-r border-slate-700 hover:bg-slate-700 ${
              f.path === file.path ? 'bg-slate-700 text-white' : 'text-slate-400'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span className="text-sm">{f.name}</span>
            {f.path === file.path && modified && <span className="text-orange-400">*</span>}
          </button>
        ))}
        <div className="flex-1" />
        <button onClick={handleSave} disabled={saving} className="p-2 hover:bg-slate-700 text-slate-400 hover:text-white">
          <Save className="w-4 h-4" />
        </button>
        <button onClick={onClose} className="p-2 hover:bg-slate-700 text-slate-400 hover:text-white">
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Editor */}
      <div className="flex-1">
        {loading ? (
          <div className="h-full flex items-center justify-center">
            <Loader className="w-8 h-8 animate-spin text-purple-500" />
          </div>
        ) : (
          <Editor
            height="100%"
            language={getLanguage(file.name)}
            value={content}
            theme="vs-dark"
            onChange={(value) => {
              setContent(value || '')
              setModified(true)
            }}
            onMount={(editor) => { editorRef.current = editor }}
            options={{
              minimap: { enabled: false },
              fontSize: 14,
              lineNumbers: 'on',
              scrollBeyondLastLine: false,
              automaticLayout: true
            }}
          />
        )}
      </div>
    </div>
  )
}
