import { useState } from 'react'
import { Zap, ChevronDown } from 'lucide-react'

export default function ProjectSelector({ selectedProject, projects, onSelectProject }) {
  const [showProjects, setShowProjects] = useState(false)

  return (
    <div className="relative">
      <button
        onClick={() => setShowProjects(!showProjects)}
        className="w-full flex items-center justify-between px-3 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors"
      >
        <div className="flex items-center gap-2">
          <Zap className="w-4 h-4 text-purple-400" />
          <span className="text-sm font-medium">{selectedProject}</span>
        </div>
        <ChevronDown className={`w-4 h-4 transition-transform ${showProjects ? 'rotate-180' : ''}`} />
      </button>
      
      {showProjects && projects.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-slate-800 border border-slate-700 rounded-lg shadow-xl z-10">
          {projects.map(proj => (
            <button
              key={proj.id}
              onClick={() => { 
                onSelectProject(proj.name)
                setShowProjects(false)
              }}
              className="w-full text-left px-3 py-2 text-sm hover:bg-slate-700 first:rounded-t-lg last:rounded-b-lg"
            >
              {proj.name}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
