import React from 'react'
import { 
  CheckCircle, Circle, Loader, Clock, FolderOpen, DollarSign,
  TrendingUp, FileText, Sparkles, MoreVertical
} from 'lucide-react'
import ProgressBar from './ProgressBar'
import ChatInterface from './ChatInterface'

export default function ProjectDashboard({ project }) {
  const currentMilestoneIndex = project.milestones.findIndex(m => m.status === 'working')
  
  return (
    <div className="space-y-6">
      {/* Project Header */}
      <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-1">{project.name}</h2>
            <div className="flex items-center gap-4 text-sm text-gray-600">
              <span className="flex items-center gap-1">
                <Clock className="w-4 h-4" />
                {project.time_spent}
              </span>
              <span className="flex items-center gap-1">
                <FolderOpen className="w-4 h-4" />
                {project.files_count} files
              </span>
              <span className="flex items-center gap-1">
                <DollarSign className="w-4 h-4" />
                ${project.cost}/mo ({project.cloud})
              </span>
            </div>
          </div>
          <div className="flex gap-2">
            <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium">
              Deploy
            </button>
            <button className="p-2 text-gray-400 hover:text-gray-600">
              <MoreVertical className="w-5 h-5" />
            </button>
          </div>
        </div>
        
        <ProgressBar 
          percentage={project.progress} 
          label={`Overall Progress - ${project.current_task}`}
          color="blue"
          size="lg"
        />
      </div>

      {/* Kanban Board */}
      <div className="grid grid-cols-3 gap-4">
        {/* Done Column */}
        <div className="bg-white rounded-xl shadow-sm p-4 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900 flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-green-500" />
              Done ({project.tasks.done.length})
            </h3>
          </div>
          <div className="space-y-3">
            {project.tasks.done.map(task => (
              <div key={task.id} className="bg-green-50 rounded-lg p-3 border-l-4 border-green-500">
                <div className="flex items-start justify-between mb-2">
                  <h4 className="font-medium text-gray-900 text-sm">{task.name}</h4>
                  <CheckCircle className="w-4 h-4 text-green-600" />
                </div>
                <div className="flex items-center gap-3 text-xs text-gray-600">
                  <span>{task.files} files</span>
                  <span>{task.time}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* In Progress Column */}
        <div className="bg-white rounded-xl shadow-sm p-4 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900 flex items-center gap-2">
              <Loader className="w-5 h-5 text-blue-500 animate-spin" />
              In Progress ({project.tasks.working.length})
            </h3>
          </div>
          <div className="space-y-3">
            {project.tasks.working.map(task => (
              <div key={task.id} className="bg-blue-50 rounded-lg p-3 border-l-4 border-blue-500">
                <h4 className="font-medium text-gray-900 text-sm mb-3">{task.name}</h4>
                <ProgressBar percentage={task.progress} color="blue" size="sm" />
                <div className="flex items-center gap-3 text-xs text-gray-600 mt-2">
                  <span>{task.files} files</span>
                  <span>{task.time}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Todo Column */}
        <div className="bg-white rounded-xl shadow-sm p-4 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900 flex items-center gap-2">
              <Circle className="w-5 h-5 text-gray-400" />
              Todo ({project.tasks.todo.length})
            </h3>
          </div>
          <div className="space-y-3">
            {project.tasks.todo.map(task => (
              <div key={task.id} className="bg-gray-50 rounded-lg p-3 border-l-4 border-gray-300 hover:border-blue-400 hover:bg-blue-50 transition-colors cursor-pointer">
                <div className="flex items-start justify-between">
                  <h4 className="font-medium text-gray-700 text-sm">{task.name}</h4>
                  <Circle className="w-4 h-4 text-gray-400" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Timeline & Milestones */}
      <div className="grid grid-cols-2 gap-4">
        {/* Progress Timeline */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-blue-600" />
            Progress Timeline
          </h3>
          <div className="h-48 flex items-end justify-between gap-2">
            {project.timeline.map((day, i) => (
              <div key={i} className="flex-1 flex flex-col items-center">
                <div className="w-full bg-gray-100 rounded-t-lg relative" style={{ height: '160px' }}>
                  <div 
                    className="absolute bottom-0 w-full bg-gradient-to-t from-blue-500 to-blue-400 rounded-t-lg transition-all duration-500"
                    style={{ height: `${(day.progress / 100) * 160}px` }}
                  />
                </div>
                <span className="text-xs text-gray-600 mt-2">{day.day}</span>
                <span className="text-xs font-medium text-gray-900">{day.progress}%</span>
              </div>
            ))}
          </div>
        </div>

        {/* Milestones */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <h3 className="font-semibold text-gray-900 mb-4">Project Milestones</h3>
          <div className="relative">
            {/* Progress line */}
            <div className="absolute top-6 left-0 right-0 h-1 bg-gray-200">
              <div 
                className="h-full bg-blue-500 transition-all duration-500"
                style={{ width: `${(currentMilestoneIndex / (project.milestones.length - 1)) * 100}%` }}
              />
            </div>
            
            {/* Milestones */}
            <div className="relative flex justify-between">
              {project.milestones.map((milestone, index) => (
                <div key={index} className="flex flex-col items-center">
                  <div className={`
                    w-12 h-12 rounded-full flex items-center justify-center mb-2 z-10 transition-all duration-300
                    ${index < currentMilestoneIndex 
                      ? 'bg-green-500 text-white' 
                      : index === currentMilestoneIndex
                        ? 'bg-blue-500 text-white ring-4 ring-blue-200 scale-110'
                        : 'bg-gray-200 text-gray-400'
                    }
                  `}>
                    {index < currentMilestoneIndex ? (
                      <CheckCircle className="w-6 h-6" />
                    ) : index === currentMilestoneIndex ? (
                      <Loader className="w-6 h-6 animate-spin" />
                    ) : (
                      <Circle className="w-6 h-6" />
                    )}
                  </div>
                  <span className={`text-xs font-medium text-center ${
                    index <= currentMilestoneIndex ? 'text-gray-900' : 'text-gray-400'
                  }`}>
                    {milestone.name}
                  </span>
                  <span className="text-xs text-gray-500 mt-1">{milestone.date}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Activity & Insights */}
      <div className="grid grid-cols-2 gap-4">
        {/* Recent Activity */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <FileText className="w-5 h-5 text-gray-600" />
            Recent Activity
          </h3>
          <div className="space-y-3">
            {project.recent_activity.map((activity, i) => (
              <div key={i} className="flex gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                <div className="flex-shrink-0">
                  <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                </div>
                <div className="flex-1">
                  <p className="text-sm text-gray-900">{activity.action}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs text-gray-500">{activity.time}</span>
                    <span className="text-xs text-blue-600">{activity.file}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* AI Insights */}
        <div className="bg-gradient-to-br from-purple-50 to-blue-50 rounded-xl shadow-sm p-6 border border-purple-200">
          <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-purple-600" />
            AI Insights
          </h3>
          <div className="space-y-3">
            <div className="bg-white rounded-lg p-3 border-l-4 border-purple-500">
              <div className="flex items-start gap-2">
                <span className="text-lg">💡</span>
                <div>
                  <p className="text-sm font-medium text-gray-900">Suggestion</p>
                  <p className="text-sm text-gray-600 mt-1">Add loading states to checkout</p>
                  <div className="flex gap-2 mt-2">
                    <button className="text-xs px-3 py-1 bg-purple-600 text-white rounded hover:bg-purple-700">
                      Apply
                    </button>
                    <button className="text-xs px-3 py-1 text-gray-600 hover:text-gray-800">
                      Dismiss
                    </button>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-lg p-3 border-l-4 border-blue-500">
              <div className="flex items-start gap-2">
                <span className="text-lg">🎓</span>
                <div>
                  <p className="text-sm font-medium text-gray-900">Learning Applied</p>
                  <p className="text-sm text-gray-600 mt-1">8 learned patterns used in this project</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Chat Interface */}
      <ChatInterface />
    </div>
  )
}
