import { useState } from 'react'
import { ChevronDown, Plus, Folder } from 'lucide-react'

export default function ProjectSelector({ 
  selectedProject, 
  projects, 
  onSelectProject,
  onCreateProject 
}) {
  const [isOpen, setIsOpen] = useState(false)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [newProjectName, setNewProjectName] = useState('')
  const [newProjectDesc, setNewProjectDesc] = useState('')
  const [creating, setCreating] = useState(false)

  const handleCreate = async () => {
    if (!newProjectName.trim()) return
    
    setCreating(true)
    try {
      const token = localStorage.getItem('goax_token')
      const res = await fetch('http://35.212.62.247:8000/api/projects', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          name: newProjectName,
          description: newProjectDesc
        })
      })
      
      const data = await res.json()
      if (data.success) {
        setShowCreateModal(false)
        setNewProjectName('')
        setNewProjectDesc('')
        if (onCreateProject) {
          onCreateProject(data.project)
        }
      } else {
        alert(data.error || 'Failed to create project')
      }
    } catch (err) {
      alert('Error creating project')
    }
    setCreating(false)
  }

  const handleSelect = async (project) => {
    setIsOpen(false)
    
    // Update backend that this project is selected
    const token = localStorage.getItem('goax_token')
    await fetch(`http://35.212.62.247:8000/api/projects/${project.id}/select`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}` }
    })
    
    onSelectProject(project)
  }

  return (
    <div className="relative">
      {/* Selector Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between gap-2 px-3 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg border border-slate-700 transition-colors"
      >
        <div className="flex items-center gap-2">
          <Folder className="w-4 h-4 text-purple-400" />
          <span className="text-sm text-slate-200 truncate">
            {selectedProject?.name || selectedProject || 'Select Project'}
          </span>
        </div>
        <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {/* Dropdown */}
      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-slate-800 border border-slate-700 rounded-lg shadow-xl z-50 max-h-64 overflow-y-auto">
          {/* Create New Project Button */}
          <button
            onClick={() => {
              setIsOpen(false)
              setShowCreateModal(true)
            }}
            className="w-full flex items-center gap-2 px-3 py-2 hover:bg-purple-600 text-purple-400 hover:text-white border-b border-slate-700 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span className="text-sm font-medium">New Project</span>
          </button>

          {/* Project List */}
          {projects && projects.length > 0 ? (
            projects.map((project) => (
              <button
                key={project.id}
                onClick={() => handleSelect(project)}
                className={`w-full flex items-center justify-between px-3 py-2 hover:bg-slate-700 transition-colors ${
                  selectedProject?.id === project.id ? 'bg-slate-700' : ''
                }`}
              >
                <div className="flex items-center gap-2">
                  <Folder className="w-4 h-4 text-slate-400" />
                  <span className="text-sm text-slate-200">{project.name}</span>
                </div>
                <span className="text-xs text-slate-500">{project.file_count} files</span>
              </button>
            ))
          ) : (
            <div className="px-3 py-2 text-sm text-slate-500">No projects yet</div>
          )}
        </div>
      )}

      {/* Create Project Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-slate-800 rounded-xl p-6 w-full max-w-md border border-slate-700 shadow-2xl">
            <h3 className="text-lg font-semibold text-white mb-4">Create New Project</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-slate-400 mb-1">Project Name</label>
                <input
                  type="text"
                  value={newProjectName}
                  onChange={(e) => setNewProjectName(e.target.value)}
                  placeholder="My Awesome Website"
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-purple-500"
                  autoFocus
                />
              </div>
              
              <div>
                <label className="block text-sm text-slate-400 mb-1">Description (optional)</label>
                <textarea
                  value={newProjectDesc}
                  onChange={(e) => setNewProjectDesc(e.target.value)}
                  placeholder="A landing page for..."
                  rows={2}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-purple-500 resize-none"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setShowCreateModal(false)}
                className="px-4 py-2 text-slate-400 hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleCreate}
                disabled={!newProjectName.trim() || creating}
                className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {creating ? 'Creating...' : 'Create Project'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
