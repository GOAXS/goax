import { useState, useEffect } from 'react'
import { Video, Sparkles, Download, Play, Film, Copy, X } from 'lucide-react'

export default function VideoStudio() {
  const [presets, setPresets] = useState([])
  const [selectedPreset, setSelectedPreset] = useState(null)
  const [prompt, setPrompt] = useState('')
  const [generating, setGenerating] = useState(false)
  const [rendering, setRendering] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetch('http://35.212.62.247:8000/api/videos/presets')
      .then(res => res.json())
      .then(data => setPresets(data.presets))
      .catch(() => {})
  }, [])

  const copyError = () => {
    navigator.clipboard.writeText(error)
    alert('Error copied to clipboard!')
  }

  const generateVideo = async () => {
    if (!prompt || !selectedPreset) {
      setError('Please select a format and enter a prompt')
      return
    }

    setGenerating(true)
    setResult(null)
    setError(null)

    try {
      const res = await fetch('http://35.212.62.247:8000/api/videos/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, preset: selectedPreset.id })
      })
      const data = await res.json()
      
      if (data.status === 'success') {
        setResult(data)
      } else {
        setError(`Generation error: ${data.message || 'Unknown error'}`)
      }
    } catch (err) {
      setError(`Network error: ${err.message}`)
    }

    setGenerating(false)
  }

  const renderVideo = async () => {
    setRendering(true)
    setError(null)

    try {
      const res = await fetch('http://35.212.62.247:8000/api/videos/render', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          video_name: result.video_name,
          format: 'mp4'
        })
      })
      const data = await res.json()
      
      if (data.status === 'success') {
        setResult({ ...result, rendered: data })
      } else {
        setError(`Render error: ${data.message || 'Unknown error'}`)
      }
    } catch (err) {
      setError(`Network error: ${err.message}`)
    }

    setRendering(false)
  }

  return (
    <div className="h-full overflow-y-auto bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
            <Film className="w-8 h-8 text-purple-400" />
            AI Video Studio
          </h1>
          <p className="text-slate-400">Create videos with AI + Remotion</p>
        </div>

        {error && (
          <div className="mb-6 bg-red-900/20 border border-red-500 rounded-xl p-4">
            <div className="flex items-start justify-between mb-2">
              <h3 className="text-red-400 font-semibold">Error</h3>
              <div className="flex gap-2">
                <button onClick={copyError} className="p-1 hover:bg-red-800 rounded" title="Copy error">
                  <Copy className="w-4 h-4 text-red-400" />
                </button>
                <button onClick={() => setError(null)} className="p-1 hover:bg-red-800 rounded">
                  <X className="w-4 h-4 text-red-400" />
                </button>
              </div>
            </div>
            <pre className="text-xs text-red-300 whitespace-pre-wrap overflow-auto max-h-64 bg-red-950/50 p-3 rounded">{error}</pre>
          </div>
        )}

        <div className="mb-6">
          <h3 className="text-sm font-semibold text-slate-300 mb-3">Choose Format:</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {presets.map(preset => (
              <button
                key={preset.id}
                onClick={() => setSelectedPreset(preset)}
                className={`p-4 rounded-xl text-left transition-all ${
                  selectedPreset?.id === preset.id
                    ? 'bg-purple-600 border-2 border-purple-400'
                    : 'bg-slate-800/50 border-2 border-slate-700 hover:border-purple-500'
                }`}
              >
                <div className="font-semibold text-white mb-1">{preset.name}</div>
                <div className="text-xs text-slate-400">{preset.width}x{preset.height}</div>
                <div className="text-xs text-slate-500 mt-2">{preset.description}</div>
              </button>
            ))}
          </div>
        </div>

        <div className="mb-6">
          <label className="block text-sm font-semibold text-slate-300 mb-2">What video do you want?</label>
          <textarea
            value={prompt}
            onChange={e => setPrompt(e.target.value)}
            placeholder="e.g., Bitcoin candlestick chart with volume bars and moving average"
            className="w-full px-4 py-3 bg-slate-800/50 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500 min-h-[120px]"
          />
        </div>

        <button
          onClick={generateVideo}
          disabled={generating || !prompt || !selectedPreset}
          className="w-full mb-6 px-6 py-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 disabled:from-gray-600 disabled:to-gray-600 text-white font-semibold rounded-xl flex items-center justify-center gap-2 transition-all"
        >
          {generating ? (
            <>
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              Generating with Claude...
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5" />
              Generate Video Code
            </>
          )}
        </button>

        {result && (
          <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
            <h3 className="text-lg font-semibold text-white mb-4">Generated: {result.video_name}</h3>
            
            <div className="flex gap-4 mb-4">
              <button
                onClick={renderVideo}
                disabled={rendering}
                className="flex-1 px-4 py-3 bg-green-600 hover:bg-green-700 disabled:bg-gray-600 text-white rounded-lg flex items-center justify-center gap-2"
              >
                {rendering ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Rendering...
                  </>
                ) : (
                  <>
                    <Play className="w-5 h-5" />
                    Render to MP4
                  </>
                )}
              </button>

              {result.rendered && (
                <a
                  href={result.rendered.download_url}
                  download
                  className="flex-1 px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg flex items-center justify-center gap-2"
                >
                  <Download className="w-5 h-5" />
                  Download ({result.rendered.file_size_mb}MB)
                </a>
              )}
            </div>

            <details className="mt-4">
              <summary className="cursor-pointer text-slate-400 text-sm hover:text-white">View Generated Code</summary>
              <pre className="mt-2 p-4 bg-slate-900 rounded-lg text-xs text-slate-300 overflow-auto max-h-96">
                {result.code}
              </pre>
            </details>
          </div>
        )}
      </div>
    </div>
  )
}
