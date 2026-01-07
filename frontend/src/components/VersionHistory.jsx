import React, { useState } from 'react'
import { 
  Clock, RotateCcw, Eye, GitBranch, MessageSquare, 
  Code, Download, Copy, CheckCircle, AlertTriangle 
} from 'lucide-react'

export default function VersionHistory({ project }) {
  const [selectedVersion, setSelectedVersion] = useState(null)
  const [showDiff, setShowDiff] = useState(false)

  // Complete history of every change
  const versions = [
    {
      id: 'v17',
      timestamp: '3:15 PM',
      date: 'Today',
      author: 'Claude',
      type: 'modify',
      files: ['LoginButton.jsx'],
      description: 'Centered login button',
      chat_context: [
        { role: 'user', content: 'The button is not centered', time: '3:14 PM' },
        { role: 'assistant', content: '✓ Centering button now', time: '3:15 PM' }
      ],
      code_before: `<button style={{ margin: 0 }}>Login</button>`,
      code_after: `<button style={{ margin: '0 auto', display: 'block' }}>Login</button>`,
      lines_changed: { added: 1, removed: 1 },
      can_rollback: true,
      status: 'current'
    },
    {
      id: 'v16',
      timestamp: '3:00 PM',
      date: 'Today',
      author: 'Claude',
      type: 'modify',
      files: ['LoginButton.jsx', 'LoginForm.jsx'],
      description: 'Added error messages',
      chat_context: [
        { role: 'user', content: 'Add error messages for validation', time: '2:58 PM' },
        { role: 'assistant', content: '✓ Added validation errors', time: '3:00 PM' }
      ],
      code_before: `// No error handling`,
      code_after: `{error && <span className="error">{error}</span>}`,
      lines_changed: { added: 8, removed: 0 },
      can_rollback: true,
      status: 'archived'
    },
    {
      id: 'v15',
      timestamp: '2:45 PM',
      date: 'Today',
      author: 'Claude',
      type: 'create',
      files: ['LoginForm.jsx'],
      description: 'Created login form component',
      chat_context: [
        { role: 'user', content: 'Build a login form with email and password', time: '2:43 PM' },
        { role: 'assistant', content: '✓ Creating login form', time: '2:45 PM' }
      ],
      code_before: null,
      code_after: `function LoginForm() { ... }`,
      lines_changed: { added: 42, removed: 0 },
      can_rollback: true,
      status: 'archived'
    },
    {
      id: 'v14',
      timestamp: '2:30 PM',
      date: 'Today',
      author: 'You',
      type: 'manual',
      files: ['styles.css'],
      description: 'User manually edited CSS',
      chat_context: [],
      code_before: `body { margin: 0; }`,
      code_after: `body { margin: 0; padding: 20px; }`,
      lines_changed: { added: 1, removed: 1 },
      can_rollback: true,
      status: 'archived'
    },
    {
      id: 'v13',
      timestamp: '2:00 PM',
      date: 'Today',
      author: 'Claude',
      type: 'delete',
      files: ['OldFeature.jsx'],
      description: 'Removed deprecated feature (RECOVERABLE)',
      chat_context: [
        { role: 'user', content: 'Remove the old feature, we dont need it', time: '1:58 PM' },
        { role: 'assistant', content: '✓ Removed OldFeature.jsx', time: '2:00 PM' }
      ],
      code_before: `function OldFeature() { /* 150 lines */ }`,
      code_after: null,
      lines_changed: { added: 0, removed: 150 },
      can_rollback: true,
      status: 'archived',
      warning: 'File was deleted but can be recovered'
    }
  ]

  const currentVersion = versions[0]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-green-600 to-blue-600 text-white rounded-xl shadow-lg p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold mb-2 flex items-center gap-2">
              <Clock className="w-7 h-7" />
              Complete Version History
            </h2>
            <p className="text-green-100">
              Every change saved • Full chat context • Instant recovery
            </p>
          </div>
          <div className="text-right">
            <div className="text-4xl font-bold">{versions.length}</div>
            <div className="text-sm text-green-100">versions saved</div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-4 gap-4">
        <button className="bg-white rounded-lg p-4 shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
          <RotateCcw className="w-6 h-6 text-blue-600 mb-2" />
          <div className="text-sm font-medium text-gray-900">Undo Last</div>
          <div className="text-xs text-gray-500">Back to v16</div>
        </button>
        
        <button className="bg-white rounded-lg p-4 shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
          <GitBranch className="w-6 h-6 text-purple-600 mb-2" />
          <div className="text-sm font-medium text-gray-900">Compare</div>
          <div className="text-xs text-gray-500">See differences</div>
        </button>
        
        <button className="bg-white rounded-lg p-4 shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
          <Download className="w-6 h-6 text-green-600 mb-2" />
          <div className="text-sm font-medium text-gray-900">Export</div>
          <div className="text-xs text-gray-500">Download history</div>
        </button>
        
        <button className="bg-white rounded-lg p-4 shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
          <MessageSquare className="w-6 h-6 text-orange-600 mb-2" />
          <div className="text-sm font-medium text-gray-900">Replay Chat</div>
          <div className="text-xs text-gray-500">See full context</div>
        </button>
      </div>

      {/* Timeline */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <GitBranch className="w-5 h-5 text-gray-600" />
          Version Timeline
        </h3>

        <div className="space-y-4">
          {versions.map((version, index) => (
            <div
              key={version.id}
              className={`
                relative pl-8 pb-6 border-l-2 transition-all
                ${version.status === 'current' 
                  ? 'border-green-500' 
                  : 'border-gray-300 hover:border-blue-400'
                }
                ${selectedVersion?.id === version.id ? 'bg-blue-50 -ml-4 pl-12 p-4 rounded-lg' : ''}
              `}
            >
              {/* Timeline dot */}
              <div className={`
                absolute left-0 top-0 w-4 h-4 rounded-full -ml-[9px] ring-4 ring-white
                ${version.status === 'current' 
                  ? 'bg-green-500' 
                  : version.type === 'delete' 
                    ? 'bg-red-500' 
                    : 'bg-gray-400'
                }
              `} />

              {/* Content */}
              <div 
                className="cursor-pointer"
                onClick={() => setSelectedVersion(version)}
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-semibold text-gray-900">{version.id}</span>
                      {version.status === 'current' && (
                        <span className="px-2 py-0.5 bg-green-100 text-green-700 text-xs rounded-full font-medium">
                          Current
                        </span>
                      )}
                      {version.type === 'delete' && (
                        <span className="px-2 py-0.5 bg-red-100 text-red-700 text-xs rounded-full font-medium">
                          Deleted
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-700 mb-1">{version.description}</p>
                    <div className="flex items-center gap-3 text-xs text-gray-500">
                      <span>{version.timestamp}</span>
                      <span>•</span>
                      <span>{version.author}</span>
                      <span>•</span>
                      <span>{version.files.join(', ')}</span>
                      <span>•</span>
                      <span className="text-green-600">+{version.lines_changed.added}</span>
                      <span className="text-red-600">-{version.lines_changed.removed}</span>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    {version.can_rollback && version.status !== 'current' && (
                      <button className="px-3 py-1 bg-blue-600 text-white text-xs rounded hover:bg-blue-700 flex items-center gap-1">
                        <RotateCcw className="w-3 h-3" />
                        Restore
                      </button>
                    )}
                    <button className="px-3 py-1 border border-gray-300 text-gray-700 text-xs rounded hover:bg-gray-50 flex items-center gap-1">
                      <Eye className="w-3 h-3" />
                      View
                    </button>
                  </div>
                </div>

                {/* Chat Context */}
                {version.chat_context.length > 0 && (
                  <div className="mt-3 p-3 bg-gray-50 rounded-lg border border-gray-200">
                    <div className="text-xs font-medium text-gray-600 mb-2 flex items-center gap-1">
                      <MessageSquare className="w-3 h-3" />
                      Chat Context
                    </div>
                    {version.chat_context.map((msg, i) => (
                      <div key={i} className={`text-xs mb-1 ${msg.role === 'user' ? 'text-blue-700' : 'text-gray-700'}`}>
                        <span className="font-medium">{msg.role === 'user' ? 'You' : 'Claude'}:</span> {msg.content}
                        <span className="text-gray-400 ml-2">{msg.time}</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Warning for deleted files */}
                {version.type === 'delete' && (
                  <div className="mt-3 p-3 bg-orange-50 rounded-lg border border-orange-200 flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-orange-600 flex-shrink-0 mt-0.5" />
                    <div className="text-xs text-orange-800">
                      <strong>File deleted but recoverable!</strong>
                      <br />
                      Click "Restore" to bring back the entire file with all {version.lines_changed.removed} lines.
                    </div>
                  </div>
                )}
              </div>

              {/* Expanded view */}
              {selectedVersion?.id === version.id && (
                <div className="mt-4 space-y-4">
                  {/* Code diff */}
                  <div className="bg-gray-900 rounded-lg p-4 text-sm font-mono">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-gray-400">Code Changes</span>
                      <button className="text-xs px-2 py-1 bg-gray-700 text-gray-300 rounded hover:bg-gray-600 flex items-center gap-1">
                        <Copy className="w-3 h-3" />
                        Copy
                      </button>
                    </div>
                    
                    {version.code_before && (
                      <div className="mb-2">
                        <div className="text-red-400 text-xs mb-1">- Before:</div>
                        <div className="text-red-300 bg-red-900/20 p-2 rounded">
                          {version.code_before}
                        </div>
                      </div>
                    )}
                    
                    {version.code_after && (
                      <div>
                        <div className="text-green-400 text-xs mb-1">+ After:</div>
                        <div className="text-green-300 bg-green-900/20 p-2 rounded">
                          {version.code_after}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    {version.can_rollback && version.status !== 'current' && (
                      <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2">
                        <RotateCcw className="w-4 h-4" />
                        Restore This Version
                      </button>
                    )}
                    <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center gap-2">
                      <Download className="w-4 h-4" />
                      Download Code
                    </button>
                    <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center gap-2">
                      <Code className="w-4 h-4" />
                      View Full File
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Recovery Zone */}
      <div className="bg-gradient-to-br from-orange-50 to-red-50 rounded-xl shadow-sm p-6 border-2 border-orange-200">
        <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-orange-600" />
          Emergency Recovery
        </h3>
        
        <p className="text-sm text-gray-700 mb-4">
          Accidentally deleted something important? Don't panic! I've saved everything.
        </p>

        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white rounded-lg p-4 border border-orange-200">
            <div className="text-sm font-medium text-gray-900 mb-2">Deleted Files</div>
            <div className="text-xs text-gray-600 mb-3">
              1 file deleted (OldFeature.jsx)
              <br />
              150 lines of code saved
            </div>
            <button className="text-sm px-3 py-1.5 bg-orange-600 text-white rounded hover:bg-orange-700 w-full">
              Recover Deleted Files
            </button>
          </div>

          <div className="bg-white rounded-lg p-4 border border-orange-200">
            <div className="text-sm font-medium text-gray-900 mb-2">Accidental Changes</div>
            <div className="text-xs text-gray-600 mb-3">
              See what changed between any two versions
            </div>
            <button className="text-sm px-3 py-1.5 bg-blue-600 text-white rounded hover:bg-blue-700 w-full">
              Compare Versions
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
