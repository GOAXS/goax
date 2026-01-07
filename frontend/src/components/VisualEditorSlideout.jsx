import { useState, useEffect, useRef } from 'react'
import { X, Send, Move, MessageSquare, Undo, RefreshCw, Edit3, ChevronLeft } from 'lucide-react'

export default function VisualEditorSlideout({ isOpen, onClose, onSendFeedback }) {
  const [html, setHtml] = useState('')
  const [loading, setLoading] = useState(true)
  const [feedback, setFeedback] = useState([])
  const [commentPopup, setCommentPopup] = useState(null)
  const [commentText, setCommentText] = useState('')
  const iframeRef = useRef(null)
  const containerRef = useRef(null)

  const userId = 1

  useEffect(() => {
    if (isOpen) {
      fetchHtml()
      setFeedback([])
    }
  }, [isOpen])

  useEffect(() => {
    const handleMessage = (e) => {
      if (e.data.type === 'element-selected') {
        setCommentPopup({ x: e.data.position.x + 20, y: e.data.position.y, element: e.data.element })
        setCommentText('')
      } else if (e.data.type === 'element-moved') {
        const { element, direction, elementId, position } = e.data
        setFeedback(prev => [...prev, { id: Date.now(), type: 'move', elementId, element, description: `Move ${direction}` }])
        setCommentPopup({ x: position.x + 20, y: position.y, element })
        setCommentText('')
        iframeRef.current?.contentWindow?.postMessage({ type: 'add-badge', elementId, badgeType: 'move' }, '*')
      } else if (e.data.type === 'click-outside') {
        setCommentPopup(null)
      }
    }
    window.addEventListener('message', handleMessage)
    return () => window.removeEventListener('message', handleMessage)
  }, [])

  const fetchHtml = async () => {
    setLoading(true)
    try {
      const token = localStorage.getItem('goax_token')
      const res = await fetch(`http://35.212.62.247:8000/api/preview/${userId}`, {
        headers: token ? { 'Authorization': `Bearer ${token}` } : {}
      })
      let text = await res.text()
      
      const script = `
<style>
  .goax-badge { position: absolute !important; top: -10px !important; right: -10px !important; min-width: 22px !important; height: 22px !important; padding: 0 6px !important; border-radius: 11px !important; display: flex !important; align-items: center !important; justify-content: center !important; font-size: 11px !important; font-weight: bold !important; color: white !important; z-index: 10000 !important; pointer-events: none !important; box-shadow: 0 2px 8px rgba(0,0,0,0.4) !important; border: 2px solid white !important; }
  .goax-badge-move { background: #3b82f6 !important; }
  .goax-badge-comment { background: #a855f7 !important; }
  .goax-badge-both { background: linear-gradient(135deg, #3b82f6, #a855f7) !important; }
</style>
<script>
(function() {
  let selected = null, dragging = false, startX, startY, startLeft, startTop;
  const badges = {};
  function updateBadge(elementId) {
    const el = document.querySelector('[data-edit-id="' + elementId + '"]');
    if (!el || !badges[elementId]) return;
    const info = badges[elementId];
    if (info.badge) info.badge.remove();
    if (info.move || info.comment) {
      const badge = document.createElement('div');
      badge.className = 'goax-badge';
      const count = (info.move ? 1 : 0) + (info.comment ? 1 : 0);
      if (count > 1) { badge.classList.add('goax-badge-both'); badge.textContent = count; }
      else if (info.move) { badge.classList.add('goax-badge-move'); badge.textContent = '↔'; }
      else { badge.classList.add('goax-badge-comment'); badge.textContent = '✎'; }
      if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
      el.appendChild(badge); info.badge = badge;
    }
  }
  function getElementPosition(el) { const rect = el.getBoundingClientRect(); return { x: rect.right, y: rect.top + rect.height / 2 }; }
  window.addEventListener('message', function(e) {
    if (e.data.type === 'add-badge') { if (!badges[e.data.elementId]) badges[e.data.elementId] = { move: false, comment: false, badge: null }; badges[e.data.elementId][e.data.badgeType] = true; updateBadge(e.data.elementId); }
    else if (e.data.type === 'remove-badge') { if (badges[e.data.elementId]) { badges[e.data.elementId][e.data.badgeType] = false; updateBadge(e.data.elementId); }}
    else if (e.data.type === 'clear-all-badges') { Object.values(badges).forEach(b => b.badge?.remove()); Object.keys(badges).forEach(k => delete badges[k]); }
  });
  document.addEventListener('DOMContentLoaded', function() {
    document.querySelectorAll('button, a, h1, h2, h3, h4, p, div, section, nav, header, footer, img, span, input, form').forEach((el, i) => {
      if (el.offsetWidth > 20 && el.offsetHeight > 10 && !el.closest('.goax-badge')) {
        el.dataset.editId = i; el.style.cursor = 'pointer';
        el.addEventListener('mouseenter', function() { if (!dragging && this !== selected) { this.style.outline = '2px dashed #94a3b8'; this.style.outlineOffset = '2px'; }});
        el.addEventListener('mouseleave', function() { if (this !== selected) { this.style.outline = ''; this.style.outlineOffset = ''; }});
        el.addEventListener('mousedown', function(e) {
          e.preventDefault(); e.stopPropagation();
          if (selected && selected !== this) { selected.style.outline = ''; selected.style.outlineOffset = ''; selected.style.boxShadow = ''; }
          selected = this; this.style.outline = '3px solid #3b82f6'; this.style.outlineOffset = '3px'; this.style.position = 'relative'; this.style.zIndex = '9999';
          dragging = true; startX = e.clientX; startY = e.clientY; startLeft = parseInt(this.style.left) || 0; startTop = parseInt(this.style.top) || 0; this.style.cursor = 'grabbing';
          window.parent.postMessage({ type: 'element-selected', element: { tag: this.tagName.toLowerCase(), text: this.innerText?.substring(0, 30) || '', id: this.dataset.editId }, position: getElementPosition(this) }, '*');
        });
      }
    });
    document.addEventListener('mousemove', function(e) { if (!dragging || !selected) return; selected.style.left = (startLeft + e.clientX - startX) + 'px'; selected.style.top = (startTop + e.clientY - startY) + 'px'; selected.style.boxShadow = '0 10px 40px rgba(0,0,0,0.3)'; });
    document.addEventListener('mouseup', function(e) {
      if (!dragging || !selected) return;
      const dx = e.clientX - startX, dy = e.clientY - startY;
      dragging = false; selected.style.cursor = 'pointer'; selected.style.boxShadow = '';
      if (Math.abs(dx) > 15 || Math.abs(dy) > 15) {
        const dirs = [];
        if (dy < -15) dirs.push(Math.abs(Math.round(dy)) + 'px up');
        if (dy > 15) dirs.push(Math.round(dy) + 'px down');
        if (dx < -15) dirs.push(Math.abs(Math.round(dx)) + 'px left');
        if (dx > 15) dirs.push(Math.round(dx) + 'px right');
        window.parent.postMessage({ type: 'element-moved', element: { tag: selected.tagName.toLowerCase(), text: selected.innerText?.substring(0, 30) || '', id: selected.dataset.editId }, elementId: selected.dataset.editId, direction: dirs.join(' and '), position: getElementPosition(selected) }, '*');
      }
    });
    document.addEventListener('click', function(e) { if (!e.target.closest('[data-edit-id]')) window.parent.postMessage({ type: 'click-outside' }, '*'); });
  });
})();
</script>`;
      text = text.includes('</body>') ? text.replace('</body>', script + '</body>') : text + script;
      setHtml(text)
    } catch (err) {
      setHtml('<html><body style="display:flex;align-items:center;justify-content:center;height:100vh;font-family:sans-serif;color:#666;"><h2>No preview yet</h2></body></html>')
    } finally {
      setLoading(false)
    }
  }

  const addComment = () => {
    if (!commentText.trim() || !commentPopup?.element) return
    setFeedback(prev => [...prev, { id: Date.now(), type: 'comment', elementId: commentPopup.element.id, element: commentPopup.element, description: commentText }])
    iframeRef.current?.contentWindow?.postMessage({ type: 'add-badge', elementId: commentPopup.element.id, badgeType: 'comment' }, '*')
    setCommentText('')
    setCommentPopup(null)
  }

  const removeFeedback = (f) => {
    setFeedback(prev => prev.filter(item => item.id !== f.id))
    iframeRef.current?.contentWindow?.postMessage({ type: 'remove-badge', elementId: f.elementId, badgeType: f.type }, '*')
  }

  const sendToChat = () => {
    const message = feedback.map((f, i) => {
      const elName = `<${f.element.tag}>${f.element.text ? ` "${f.element.text}"` : ''}`
      return f.type === 'move' ? `${i + 1}. MOVE: ${elName} → ${f.description}` : `${i + 1}. CHANGE: ${elName} → ${f.description}`
    }).join('\n')
    
    onSendFeedback(`Please make these visual changes to my website:\n\n${message}`)
    setFeedback([])
    setCommentPopup(null)
    iframeRef.current?.contentWindow?.postMessage({ type: 'clear-all-badges' }, '*')
    onClose()
  }

  const resetAll = () => {
    setFeedback([])
    setCommentPopup(null)
    iframeRef.current?.contentWindow?.postMessage({ type: 'clear-all-badges' }, '*')
    fetchHtml()
  }

  if (!isOpen) return null

  return (
    <div className={`fixed inset-0 z-50 flex transition-all duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      
      {/* Slideout Panel */}
      <div className={`absolute right-0 top-0 bottom-0 w-[70%] max-w-4xl bg-slate-900 shadow-2xl flex flex-col transform transition-transform duration-300 ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 bg-slate-800 border-b border-slate-700">
          <div className="flex items-center gap-3">
            <button onClick={onClose} className="p-1 text-slate-400 hover:text-white hover:bg-slate-700 rounded">
              <ChevronLeft className="w-5 h-5" />
            </button>
            <div>
              <h2 className="text-white font-semibold">Visual Editor</h2>
              <p className="text-slate-400 text-xs">Click • Drag • Comment • Send to Chat</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={resetAll} className="p-2 text-slate-400 hover:text-white hover:bg-slate-700 rounded" title="Reset">
              <Undo className="w-4 h-4" />
            </button>
            <button onClick={fetchHtml} className="p-2 text-slate-400 hover:text-white hover:bg-slate-700 rounded" title="Refresh">
              <RefreshCw className="w-4 h-4" />
            </button>
            <button onClick={onClose} className="p-2 text-slate-400 hover:text-white hover:bg-slate-700 rounded">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Preview Area */}
        <div ref={containerRef} className="flex-1 overflow-hidden p-3 bg-slate-950 relative">
          {loading ? (
            <div className="h-full flex items-center justify-center">
              <div className="w-10 h-10 border-4 border-purple-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            <div className="bg-white rounded-lg shadow-2xl overflow-hidden h-full">
              <iframe ref={iframeRef} srcDoc={html} className="w-full h-full border-0" title="Visual Editor" />
            </div>
          )}
          
          {/* Comment popup */}
          {commentPopup && (
            <div className="absolute z-50 bg-slate-800 rounded-lg shadow-2xl border border-purple-500/50 p-3 w-60"
              style={{ left: Math.min(commentPopup.x, 400), top: Math.max(10, Math.min(commentPopup.y - 50, 400)) }}>
              <div className="flex items-center gap-2 mb-2">
                <MessageSquare className="w-3 h-3 text-purple-400" />
                <span className="text-white text-xs font-medium truncate">&lt;{commentPopup.element.tag}&gt;</span>
              </div>
              <textarea value={commentText} onChange={(e) => setCommentText(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); addComment(); }}}
                placeholder="What change?"
                className="w-full h-14 bg-slate-700 text-white text-xs p-2 rounded border border-slate-600 outline-none resize-none" autoFocus />
              <div className="flex gap-2 mt-2">
                <button onClick={addComment} disabled={!commentText.trim()} className="flex-1 bg-purple-600 hover:bg-purple-700 disabled:bg-slate-600 text-white py-1 rounded text-xs">Add</button>
                <button onClick={() => setCommentPopup(null)} className="px-2 py-1 bg-slate-600 hover:bg-slate-500 text-white rounded text-xs">Skip</button>
              </div>
            </div>
          )}
        </div>

        {/* Footer with feedback */}
        <div className="px-4 py-3 bg-slate-800 border-t border-slate-700">
          {feedback.length > 0 ? (
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 flex-1 overflow-x-auto">
                {feedback.map((f) => (
                  <div key={f.id} className={`flex items-center gap-1 px-2 py-1 rounded text-xs flex-shrink-0 ${f.type === 'move' ? 'bg-blue-900/50 text-blue-300' : 'bg-purple-900/50 text-purple-300'}`}>
                    {f.type === 'move' ? <Move className="w-3 h-3" /> : <MessageSquare className="w-3 h-3" />}
                    <span className="truncate max-w-24">{f.description}</span>
                    <button onClick={() => removeFeedback(f)} className="hover:text-red-400"><X className="w-3 h-3" /></button>
                  </div>
                ))}
              </div>
              <button onClick={sendToChat} className="ml-3 flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white rounded-lg text-sm font-medium flex-shrink-0">
                <Send className="w-4 h-4" />
                Send to Chat
              </button>
            </div>
          ) : (
            <p className="text-slate-500 text-sm text-center">Click and drag elements, then send changes to Claude</p>
          )}
        </div>
      </div>
    </div>
  )
}
