import { Eye } from 'lucide-react'
import SimpleButton from './components/SimpleButton'
import HeroSection from './components/HeroSection'
import TodoApp from './components/TodoApp'
import ModernPricingCard from './components/ModernPricingCard'
import UnifiedEditor from './UnifiedEditor'

export default function PreviewGallery() {
  return (
    <div className="h-full overflow-y-auto bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Live Preview</h1>
          <p className="text-slate-400">Click elements to select, then drag to move!</p>
        </div>

        <div className="space-y-6">
          {/* ModernPricingCard - DRAGGABLE */}
          <UnifiedEditor componentName="ModernPricingCard">
            <div className="bg-slate-950 rounded-xl p-8">
              <h3 className="text-lg font-semibold text-white mb-6">ModernPricingCard - Drag & Drop! ✨</h3>
              <div className="flex justify-center">
                <ModernPricingCard isPopular={true} />
              </div>
            </div>
          </UnifiedEditor>

          {/* TodoApp - DRAGGABLE */}
          <UnifiedEditor componentName="TodoApp">
            <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
              <h3 className="text-lg font-semibold text-white mb-4">TodoApp - Drag & Drop! ✅</h3>
              <TodoApp />
            </div>
          </UnifiedEditor>
        </div>
      </div>
    </div>
  )
}
