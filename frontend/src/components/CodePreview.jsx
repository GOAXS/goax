import { useState, useEffect, useRef } from 'react'
import { Send, X, Undo, RefreshCw, Move, MessageSquare, ChevronDown, ChevronUp } from 'lucide-react'

export default function CodePreview() {
  const [html, setHtml] = useState('')
  const [loading, setLoading] = useState(true)
  const [feedback, setFeedback] = useState([])
  const [commentPopup, setCommentPopup] = useState(null)
  const [commentText, setCommentText] = useState('')
  const [feedbackCollapsed, setFeedbackCollapsed] = useState(false)
  const iframeRef = useRef(null)
  const containerRef = useRef(null)

  const userId = 1

  useEffect(() => { fetchHtml() }, [])

  useEffect(() => {
    const handleMessage = (e) => {
      if (e.data.type === 'element-selected') {
        const { element, position } = e.data
        setCommentPopup({ x: position.x + 20, y: position.y, element })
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
      const res = await fetch(`http://35.212.62.247:8000/api/preview-staging/${userId}`, {
        headers: token ? { 'Authorization': `Bearer ${token}` } : {}
      })
      let text = await res.text()
      
      const script = `
<style>
  .goax-badge {
    position: absolute !important; top: -10px !important; right: -10px !important;
    min-width: 22px !important; height: 22px !important; padding: 0 6px !important;
    border-radius: 11px !important; display: flex !important; align-items: center !important;
    justify-content: center !important; font-size: 11px !important; font-weight: bold !important;
    color: white !important; z-index: 10000 !important; pointer-events: none !important;
    box-shadow: 0 2px 8px rgba(0,0,0,0.4) !important; border: 2px solid white !important;
  }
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
      el.appendChild(badge);
      info.badge = badge;
    }
  }
  
  function getElementPosition(el) {
    const rect = el.getBoundingClientRect();
    return { x: rect.right, y: rect.top + rect.height / 2 };
  }
  
  window.addEventListener('message', function(e) {
    if (e.data.type === 'add-badge') {
      const { elementId, badgeType } = e.data;
      if (!badges[elementId]) badges[elementId] = { move: false, comment: false, badge: null };
      badges[elementId][badgeType] = true;
      updateBadge(elementId);
    } else if (e.data.type === 'remove-badge') {
      if (badges[e.data.elementId]) { badges[e.data.elementId][e.data.badgeType] = false; updateBadge(e.data.elementId); }
    } else if (e.data.type === 'clear-all-badges') {
      Object.values(badges).forEach(b => b.badge?.remove());
      Object.keys(badges).forEach(k => delete badges[k]);
    }
  });
  
  document.addEventListener('DOMContentLoaded', function() {
    document.querySelectorAll('button, a, h1, h2, h3, h4, p, div, section, nav, header, footer, img, span, input, form').forEach((el, i) => {
      if (el.offsetWidth > 20 && el.offsetHeight > 10 && !el.closest('.goax-badge')) {
        el.dataset.editId = i;
        el.style.cursor = 'pointer';
        el.addEventListener('mouseenter', function() { if (!dragging && this !== selected) { this.style.outline = '2px dashed #94a3b8'; this.style.outlineOffset = '2px'; }});
        el.addEventListener('mouseleave', function() { if (this !== selected) { this.style.outline = ''; this.style.outlineOffset = ''; }});
        el.addEventListener('mousedown', function(e) {
          e.preventDefault(); e.stopPropagation();
          if (selected && selected !== this) { selected.style.outline = ''; selected.style.outlineOffset = ''; selected.style.boxShadow = ''; }
          selected = this;
          this.style.outline = '3px solid #3b82f6'; this.style.outlineOffset = '3px';
          this.style.position = 'relative'; this.style.zIndex = '9999';
          dragging = true; startX = e.clientX; startY = e.clientY;
          startLeft = parseInt(this.style.left) || 0; startTop = parseInt(this.style.top) || 0;
          this.style.cursor = 'grabbing';
          window.parent.postMessage({ type: 'element-selected', element: { tag: this.tagName.toLowerCase(), text: this.innerText?.substring(0, 30) || '', id: this.dataset.editId }, position: getElementPosition(this) }, '*');
        });
      }
    });
    document.addEventListener('mousemove', function(e) {
      if (!dragging || !selected) return;
      selected.style.left = (startLeft + e.clientX - startX) + 'px';
      selected.style.top = (startTop + e.clientY - startY) + 'px';
      selected.style.boxShadow = '0 10px 40px rgba(0,0,0,0.3)';
    });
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
      setHtml('<html><body style="display:flex;align-items:center;justify-content:center;height:100vh;font-family:sans-serif;color:#666;"><h2>No preview - ask Claude to build something!</h2></body></html>')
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
    localStorage.setItem('pending_preview_feedback', `Please update my website:\n\n${message}`)
    alert('✅ Feedback saved! Go to Chat.')
    setFeedback([])
    setCommentPopup(null)
    iframeRef.current?.contentWindow?.postMessage({ type: 'clear-all-badges' }, '*')
  }

  const resetAll = () => {
    setFeedback([])
    setCommentPopup(null)
    iframeRef.current?.contentWindow?.postMessage({ type: 'clear-all-badges' }, '*')
    fetchHtml()
  }

  if (loading) return <div className="h-full flex items-center justify-center bg-slate-900"><div className="w-10 h-10 border-4 border-purple-500 border-t-transparent rounded-full animate-spin" /></div>

  return (
    <div className="h-full flex flex-col bg-slate-900 relative">
      {/* Single compact header */}
      <div className="flex items-center justify-between px-3 py-1.5 bg-slate-800 border-b border-slate-700 flex-shrink-0">
        <div className="flex items-center gap-2">
          <span className="text-white font-medium text-sm">Visual Editor (Staging)</span>
          <span className="text-slate-500 text-xs">• Click → Drag → Comment → Send</span>
        </div>
        <div className="flex items-center gap-1">
          <button onClick={resetAll} className="p-1 text-slate-400 hover:text-white hover:bg-slate-700 rounded" title="Reset"><Undo className="w-4 h-4" /></button>
          <button onClick={fetchHtml} className="p-1 text-slate-400 hover:text-white hover:bg-slate-700 rounded" title="Refresh"><RefreshCw className="w-4 h-4" /></button>
        </div>
      </div>

      {/* Preview - Full remaining space */}
      <div ref={containerRef} className="flex-1 overflow-hidden p-2 bg-slate-950 min-h-0 relative">
        <div className="bg-white rounded-lg shadow-2xl overflow-hidden h-full">
          <iframe ref={iframeRef} srcDoc={html} className="w-full h-full border-0" title="Code Preview" />
        </div>
        
        {/* Comment popup next to element */}
        {commentPopup && (
          <div className="absolute z-50 bg-slate-800 rounded-lg shadow-2xl border border-purple-500/50 p-3 w-60"
            style={{ left: Math.min(commentPopup.x, window.innerWidth - 270), top: Math.max(10, Math.min(commentPopup.y - 50, window.innerHeight - 200)) }}>
            <div className="flex items-center gap-2 mb-2">
              <MessageSquare className="w-3 h-3 text-purple-400" />
              <span className="text-white text-xs font-medium truncate">&lt;{commentPopup.element.tag}&gt; {commentPopup.element.text?.substring(0, 12)}</span>
            </div>
            <textarea value={commentText} onChange={(e) => setCommentText(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); addComment(); }}}
              placeholder="What change? e.g., Make red..."
              className="w-full h-14 bg-slate-700 text-white text-xs p-2 rounded border border-slate-600 outline-none resize-none" autoFocus />
            <div className="flex gap-2 mt-2">
              <button onClick={addComment} disabled={!commentText.trim()} className="flex-1 bg-purple-600 hover:bg-purple-700 disabled:bg-slate-600 text-white py-1 rounded text-xs">Add</button>
              <button onClick={() => setCommentPopup(null)} className="px-2 py-1 bg-slate-600 hover:bg-slate-500 text-white rounded text-xs">Skip</button>
            </div>
          </div>
        )}
      </div>

      {/* Floating feedback panel */}
      {feedback.length > 0 && (
        <div className="absolute bottom-3 left-3 w-64 bg-slate-800/95 backdrop-blur rounded-lg shadow-2xl border border-slate-700 z-40">
          <div className="flex items-center justify-between px-3 py-2 cursor-pointer hover:bg-slate-700/50" onClick={() => setFeedbackCollapsed(!feedbackCollapsed)}>
            <span className="text-white text-sm">{feedback.length} change(s)</span>
            <div className="flex items-center gap-1">
              <button onClick={(e) => { e.stopPropagation(); sendToChat(); }} className="px-2 py-1 bg-purple-600 hover:bg-purple-700 text-white rounded text-xs"><Send className="w-3 h-3 inline mr-1" />Send</button>
              {feedbackCollapsed ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
            </div>
          </div>
          {!feedbackCollapsed && (
            <div className="max-h-32 overflow-y-auto p-2 space-y-1 border-t border-slate-700">
              {feedback.map((f) => (
                <div key={f.id} className={`flex items-center justify-between p-1.5 rounded text-xs ${f.type === 'move' ? 'bg-blue-900/40' : 'bg-purple-900/40'}`}>
                  <div className="flex items-center gap-1.5 flex-1 min-w-0">
                    {f.type === 'move' ? <Move className="w-3 h-3 text-blue-400" /> : <MessageSquare className="w-3 h-3 text-purple-400" />}
                    <span className="text-slate-300 truncate text-xs">{f.description}</span>
                  </div>
                  <button onClick={() => removeFeedback(f)} className="text-slate-500 hover:text-red-400 p-0.5"><X className="w-3 h-3" /></button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
