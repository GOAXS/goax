import { useState, useEffect } from 'react'
import { Edit3, Save, X, Undo } from 'lucide-react'

export default function DragEditor({ componentName, children }) {
  const [editMode, setEditMode] = useState(false)
  const [elements, setElements] = useState([])
  const [dragging, setDragging] = useState(null)
  const [changes, setChanges] = useState([])

  useEffect(() => {
    if (editMode) {
      const container = document.querySelector(`[data-component="${componentName}"]`)
      if (container) {
        const interactiveElements = container.querySelectorAll('button, h1, h2, h3, h4, p, span, div[class*="text"], a')
        const elementData = Array.from(interactiveElements).map(el => ({
          element: el,
          originalPosition: { x: 0, y: 0 },
          currentPosition: { x: 0, y: 0 }
        }))
        setElements(elementData)
      }
    }
  }, [editMode, componentName])

  const handleMouseDown = (e, elementData) => {
    e.preventDefault()
    e.stopPropagation()
    
    setDragging({
      ...elementData,
      startX: e.clientX,
      startY: e.clientY,
      elementStartX: elementData.currentPosition.x,
      elementStartY: elementData.currentPosition.y
    })
    
    elementData.element.style.position = 'relative'
    elementData.element.style.cursor = 'grabbing'
    elementData.element.style.zIndex = '1000'
  }

  const handleMouseMove = (e) => {
    if (!dragging) return

    const deltaX = e.clientX - dragging.startX
    const deltaY = e.clientY - dragging.startY
    const newX = dragging.elementStartX + deltaX
    const newY = dragging.elementStartY + deltaY

    dragging.element.style.left = `${newX}px`
    dragging.element.style.top = `${newY}px`
  }

  const handleMouseUp = (e) => {
    if (!dragging) return

    const deltaX = e.clientX - dragging.startX
    const deltaY = e.clientY - dragging.startY
    const newX = dragging.elementStartX + deltaX
    const newY = dragging.elementStartY + deltaY

    const updatedElements = elements.map(el => {
      if (el.element === dragging.element) {
        return { ...el, currentPosition: { x: newX, y: newY } }
      }
      return el
    })
    setElements(updatedElements)

    if (Math.abs(deltaX) > 5 || Math.abs(deltaY) > 5) {
      const dirX = deltaX > 0 ? 'right' : 'left'
      const dirY = deltaY > 0 ? 'down' : 'up'
      const change = `Move element ${Math.abs(deltaX)}px ${dirX}, ${Math.abs(deltaY)}px ${dirY}`
      setChanges([...changes, change])
    }

    dragging.element.style.cursor = 'grab'
    setDragging(null)
  }

  const resetChanges = () => {
    elements.forEach(el => {
      el.element.style.left = '0px'
      el.element.style.top = '0px'
      el.element.style.position = 'static'
    })
    setChanges([])
  }

  const applyChanges = async () => {
    if (changes.length === 0) {
      alert('Drag elements first!')
      return
    }

    const instruction = `Modify ${componentName}: ${changes.join('. ')}`
    
    try {
      const response = await fetch('http://35.212.62.247:8000/api/build', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ description: instruction })
      })

      if (response.ok) {
        alert('✅ Saved! Reloading...')
        setTimeout(() => window.location.reload(), 1500)
      }
    } catch (err) {
      alert('❌ Error')
    }
  }

  useEffect(() => {
    if (editMode) {
      document.addEventListener('mousemove', handleMouseMove)
      document.addEventListener('mouseup', handleMouseUp)
      return () => {
        document.removeEventListener('mousemove', handleMouseMove)
        document.removeEventListener('mouseup', handleMouseUp)
      }
    }
  }, [editMode, dragging])

  return (
    <div className="relative group">
      {!editMode && (
        <button
          onClick={() => setEditMode(true)}
          className="absolute top-2 right-2 z-20 opacity-0 group-hover:opacity-100 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded-lg flex items-center gap-2"
        >
          <Edit3 className="w-4 h-4" />
          Drag Mode
        </button>
      )}

      {editMode && (
        <>
          <div className="absolute inset-0 z-30 bg-blue-500/5 border-2 border-dashed border-blue-500 rounded-xl pointer-events-none" />
          
          <div className="absolute top-2 right-2 z-50 flex gap-2">
            <button onClick={resetChanges} className="px-3 py-1.5 bg-orange-600 text-white text-sm rounded-lg">
              <Undo className="w-4 h-4" />
            </button>
            <button onClick={applyChanges} disabled={changes.length === 0} className="px-3 py-1.5 bg-green-600 disabled:bg-gray-600 text-white text-sm rounded-lg">
              <Save className="w-4 h-4" /> ({changes.length})
            </button>
            <button onClick={() => { setEditMode(false); resetChanges() }} className="px-3 py-1.5 bg-red-600 text-white text-sm rounded-lg">
              <X className="w-4 h-4" />
            </button>
          </div>

          {changes.length === 0 && (
            <div className="absolute top-1/4 left-1/2 transform -translate-x-1/2 z-40 bg-slate-900/95 border-2 border-blue-500 rounded-xl p-6 text-center">
              <h3 className="text-white font-bold mb-2">🎯 Click & Drag!</h3>
              <p className="text-slate-300 text-sm">Just drag any text or button</p>
            </div>
          )}

          {changes.length > 0 && (
            <div className="absolute bottom-2 left-2 z-40 bg-slate-900 border border-green-500 rounded-lg p-3">
              <h4 className="text-green-400 text-sm font-semibold mb-2">Changes: {changes.length}</h4>
              <div className="max-h-32 overflow-y-auto space-y-1">
                {changes.map((change, i) => (
                  <p key={i} className="text-slate-300 text-xs">• {change}</p>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      <div 
        data-component={componentName}
        onMouseDown={(e) => {
          if (!editMode) return
          const elementData = elements.find(el => el.element === e.target)
          if (elementData) handleMouseDown(e, elementData)
        }}
        style={{ cursor: editMode ? 'grab' : 'default', userSelect: editMode ? 'none' : 'auto' }}
      >
        {children}
      </div>
    </div>
  )
}
