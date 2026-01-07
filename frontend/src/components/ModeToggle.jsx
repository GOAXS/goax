import { useState } from 'react'
import { DollarSign, Eye } from 'lucide-react'

export default function ModeToggle({ mode, setMode }) {
  return (
    <div className="flex items-center gap-2 bg-white rounded-lg p-1 border border-gray-200">
      <button
        onClick={() => setMode('economy')}
        className={`flex items-center gap-2 px-3 py-2 rounded text-sm font-medium transition ${
          mode === 'economy' 
            ? 'bg-green-100 text-green-700' 
            : 'text-gray-600 hover:bg-gray-50'
        }`}
      >
        <DollarSign className="w-4 h-4" />
        Economy
      </button>
      <button
        onClick={() => setMode('verbose')}
        className={`flex items-center gap-2 px-3 py-2 rounded text-sm font-medium transition ${
          mode === 'verbose' 
            ? 'bg-blue-100 text-blue-700' 
            : 'text-gray-600 hover:bg-gray-50'
        }`}
      >
        <Eye className="w-4 h-4" />
        Verbose
      </button>
    </div>
  )
}
