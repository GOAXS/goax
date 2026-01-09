import { useState, useEffect } from 'react'
import { FileCode, Check, Loader2 } from 'lucide-react'

export default function CodeWritingIndicator({ file, status, lines }) {
  const [dots, setDots] = useState('')
  
  useEffect(() => {
    if (status === 'writing') {
      const interval = setInterval(() => {
        setDots(prev => prev.length >= 3 ? '' : prev + '.')
      }, 400)
      return () => clearInterval(interval)
    }
  }, [status])

  const colors = {
    starting: 'text-blue-400 border-blue-500/30 bg-blue-500/10',
    writing: 'text-green-400 border-green-500/30 bg-green-500/10',
    complete: 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10',
    error: 'text-red-400 border-red-500/30 bg-red-500/10',
  }

  return (
    <div className={`flex items-center gap-3 px-4 py-3 rounded-lg border ${colors[status] || colors.writing} my-2`}>
      <div className="relative">
        {status === 'writing' ? (
          <Loader2 className="w-5 h-5 animate-spin" />
        ) : status === 'complete' ? (
          <Check className="w-5 h-5" />
        ) : (
          <FileCode className="w-5 h-5" />
        )}
      </div>
      
      <div className="flex-1">
        <div className="font-mono text-sm">
          {file}
        </div>
        <div className="text-xs opacity-70">
          {status === 'starting' && 'Preparing to write...'}
          {status === 'writing' && `Writing code${dots}`}
          {status === 'complete' && `✓ Complete${lines ? ` (${lines} lines)` : ''}`}
          {status === 'error' && 'Error writing file'}
        </div>
      </div>

      {status === 'writing' && (
        <div className="flex gap-1">
          <div className="w-2 h-2 rounded-full bg-current animate-pulse" style={{animationDelay: '0ms'}} />
          <div className="w-2 h-2 rounded-full bg-current animate-pulse" style={{animationDelay: '150ms'}} />
          <div className="w-2 h-2 rounded-full bg-current animate-pulse" style={{animationDelay: '300ms'}} />
        </div>
      )}
    </div>
  )
}
