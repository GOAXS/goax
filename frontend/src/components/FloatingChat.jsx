import { useEffect } from 'react'
import { MessageSquare, Minimize2, Maximize2 } from 'lucide-react'
import ChatInterface from './ChatInterface'

export default function FloatingChat({
  chatFloating,
  chatMinimized,
  chatPosition,
  isDragging,
  onMinimize,
  onMaximize,
  onStartDrag,
  onDrag,
  onStopDrag
}) {
  useEffect(() => {
    if (isDragging) {
      window.addEventListener('mousemove', onDrag)
      window.addEventListener('mouseup', onStopDrag)
      return () => {
        window.removeEventListener('mousemove', onDrag)
        window.removeEventListener('mouseup', onStopDrag)
      }
    }
  }, [isDragging, onDrag, onStopDrag])

  if (!chatFloating) return null

  if (chatMinimized) {
    return (
      <button
        onClick={onMinimize}
        className="fixed bottom-4 right-4 p-4 bg-purple-600 hover:bg-purple-700 rounded-full shadow-lg z-1000"
      >
        <MessageSquare className="w-6 h-6" />
      </button>
    )
  }

  return (
    <div
      style={{
        position: 'fixed',
        left: chatPosition.x,
        top: chatPosition.y,
        width: '400px',
        height: '500px',
        zIndex: 1000
      }}
      className="bg-slate-900 border border-slate-700 rounded-xl shadow-2xl flex flex-col"
    >
      <div
        className="flex items-center justify-between px-4 py-3 border-b border-slate-700 cursor-move bg-slate-800 rounded-t-xl"
        onMouseDown={onStartDrag}
      >
        <div className="flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-purple-400" />
          <span className="font-semibold text-sm">Chat</span>
        </div>
        <div className="flex gap-2">
          <button onClick={onMinimize} className="p-1 hover:bg-slate-700 rounded">
            <Minimize2 className="w-4 h-4" />
          </button>
          <button onClick={onMaximize} className="p-1 hover:bg-slate-700 rounded">
            <Maximize2 className="w-4 h-4" />
          </button>
        </div>
      </div>
      <div className="flex-1 overflow-hidden">
        <ChatInterface />
      </div>
    </div>
  )
}
