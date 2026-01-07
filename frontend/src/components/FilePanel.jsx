import { useState, useEffect, useRef } from 'react'
import { X, Folder, FolderOpen, FileCode, FileJson, FileText, File, Image, Database, Settings } from 'lucide-react'
import ProjectSelector from './ProjectSelector'
import FileTreeRenderer from './FileTreeRenderer'

export default function FilePanel({
  isOpen,
  onClose,
  selectedProject,
  projects,
  fileTree,
  expandedFolders,
  onProjectChange,
  onToggleFolder,
  onFileClick,
  onContextMenu
}) {
  const [panelWidth, setPanelWidth] = useState(320)
  const [isResizing, setIsResizing] = useState(false)
  const panelRef = useRef(null)

  const startXRef = useRef(0)
  const startWidthRef = useRef(0)

  const handleMouseDown = (e) => {
    setIsResizing(true)
    startXRef.current = e.clientX
    startWidthRef.current = panelWidth
    e.preventDefault()
  }

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (!isResizing) return
      const delta = e.clientX - startXRef.current
      const newWidth = startWidthRef.current + delta
      if (newWidth >= 200 && newWidth <= 800) {
        setPanelWidth(newWidth)
      }
    }

    const handleMouseUp = () => {
      setIsResizing(false)
    }

    if (isResizing) {
      document.addEventListener('mousemove', handleMouseMove)
      document.addEventListener('mouseup', handleMouseUp)
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseup', handleMouseUp)
    }
  }, [isResizing])

  if (!isOpen) return null

  return (
    <div ref={panelRef} style={{ width: `${panelWidth}px`, userSelect: isResizing ? 'none' : 'auto' }} className="h-screen bg-slate-900 border-r border-slate-800 flex flex-col relative">
      {/* Header */}
      <div className="p-4 border-b border-slate-800 flex items-center justify-between">
        <h2 className="text-lg font-semibold">Files</h2>
        <button onClick={onClose} className="p-1 hover:bg-slate-800 rounded">
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4">
        <ProjectSelector
          selectedProject={selectedProject}
          projects={projects}
          onSelectProject={onProjectChange}
        />
        <div className="mt-4">
          <FileTreeRenderer
            tree={fileTree}
            expandedFolders={expandedFolders}
            onToggleFolder={onToggleFolder}
            onFileClick={onFileClick}
            onContextMenu={onContextMenu}
          />
        </div>
      </div>
      
      {/* Resize Handle */}
      <div
        className="absolute top-0 right-0 w-2 h-full cursor-col-resize hover:bg-purple-500/50 active:bg-purple-500 transition-colors z-10"
        onMouseDown={handleMouseDown}
        style={{ background: isResizing ? '#a855f7' : 'transparent' }}
      />
    </div>
  )
}
