import React from 'react'
import { CheckCircle, AlertCircle, TrendingUp, Sparkles } from 'lucide-react'
import ProgressBar from './ProgressBar'

export default function QAPanel() {
  const aiReviews = [
    {
      name: 'Claude',
      role: 'Primary Builder',
      score: 98,
      verdict: 'APPROVED',
      summary: 'Code is clean and well-structured',
      icon: '🤖',
      color: 'blue'
    },
    {
      name: 'ChatGPT',
      role: 'Code Review',
      score: 95,
      verdict: 'APPROVED',
      summary: 'Good practices, minor suggestions',
      suggestions: ['Consider error handling in checkout'],
      icon: '💬',
      color: 'green'
    },
    {
      name: 'Gemini',
      role: 'Security Expert',
      score: 97,
      verdict: 'APPROVED',
      summary: 'Security looks solid',
      icon: '🛡️',
      color: 'purple'
    },
    {
      name: 'Grok',
      role: 'Performance',
      score: 88,
      verdict: 'NEEDS_WORK',
      summary: 'Images too large',
      suggestions: ['Optimize product images (-1.2s load)'],
      icon: '⚡',
      color: 'yellow'
    },
    {
      name: 'Perplexity',
      role: 'Research & Standards',
      score: 94,
      verdict: 'APPROVED',
      summary: 'Following best practices',
      icon: '🔍',
      color: 'indigo'
    }
  ]

  const overallScore = Math.round(aiReviews.reduce((sum, ai) => sum + ai.score, 0) / aiReviews.length)

  const issues = [
    {
      severity: 'HIGH',
      title: 'Images not optimized',
      foundBy: 'Grok',
      impact: '+1.2s page load',
      color: 'red'
    },
    {
      severity: 'MEDIUM',
      title: 'Missing loading states',
      foundBy: 'ChatGPT',
      impact: 'Poor UX during async ops',
      color: 'yellow'
    },
    {
      severity: 'LOW',
      title: 'Console.log statements left in code',
      foundBy: 'Claude',
      impact: 'Debug clutter',
      color: 'green'
    }
  ]

  return (
    <div className="space-y-6">
      {/* Overall Score */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl shadow-lg p-8">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold mb-2">Quality Score: {overallScore}/100</h2>
            <p className="text-blue-100">Grade: A+ • All systems checked</p>
          </div>
          <div className="text-6xl">🏆</div>
        </div>
        <div className="mt-4">
          <ProgressBar percentage={overallScore} color="white" size="lg" />
        </div>
      </div>

      {/* AI Review Panel */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">🤖 AI Review Panel</h3>
        <div className="grid grid-cols-1 gap-4">
          {aiReviews.map((ai, i) => (
            <div key={i} className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <span className="text-3xl">{ai.icon}</span>
                  <div>
                    <h4 className="font-semibold text-gray-900">{ai.name}</h4>
                    <p className="text-sm text-gray-500">{ai.role}</p>
                  </div>
                </div>
                
                <div className="text-right">
                  <div className={`
                    inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium
                    ${ai.verdict === 'APPROVED' 
                      ? 'bg-green-100 text-green-700' 
                      : 'bg-yellow-100 text-yellow-700'
                    }
                  `}>
                    {ai.verdict === 'APPROVED' ? (
                      <CheckCircle className="w-4 h-4" />
                    ) : (
                      <AlertCircle className="w-4 h-4" />
                    )}
                    {ai.verdict}
                  </div>
                  <div className="text-2xl font-bold mt-2">{ai.score}/100</div>
                </div>
              </div>
              
              <p className="text-gray-700 italic mb-3">"{ai.summary}"</p>
              
              {ai.suggestions && (
                <div className="space-y-2">
                  {ai.suggestions.map((suggestion, j) => (
                    <div key={j} className="flex items-start gap-2 text-sm">
                      <span className="text-blue-500">•</span>
                      <span className="text-gray-600">{suggestion}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Quality Breakdown */}
      <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
        <h3 className="font-semibold text-gray-900 mb-4">📊 Quality Breakdown</h3>
        <div className="space-y-4">
          <ProgressBar percentage={92} label="Code Quality" color="blue" />
          <ProgressBar percentage={97} label="Security" color="green" />
          <ProgressBar percentage={88} label="Performance" color="yellow" />
          <ProgressBar percentage={95} label="Best Practices" color="purple" />
          <ProgressBar percentage={91} label="Documentation" color="indigo" />
          <ProgressBar percentage={89} label="Accessibility" color="pink" />
        </div>
      </div>

      {/* Issues Found */}
      <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
        <h3 className="font-semibold text-gray-900 mb-4">⚠️ Issues Found ({issues.length})</h3>
        <div className="space-y-3">
          {issues.map((issue, i) => (
            <div key={i} className={`border-l-4 border-${issue.color}-500 bg-${issue.color}-50 rounded-lg p-4`}>
              <div className="flex items-start justify-between mb-2">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`px-2 py-1 text-xs font-medium rounded bg-${issue.color}-100 text-${issue.color}-700`}>
                      {issue.severity}
                    </span>
                    <h4 className="font-medium text-gray-900">{issue.title}</h4>
                  </div>
                  <p className="text-sm text-gray-600">Found by: {issue.foundBy}</p>
                  <p className="text-sm text-gray-600">Impact: {issue.impact}</p>
                </div>
                <div className="flex gap-2">
                  <button className="text-sm px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700">
                    Auto-fix
                  </button>
                  <button className="text-sm px-3 py-1 text-gray-600 hover:text-gray-800">
                    Ignore
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Consensus Recommendations */}
      <div className="bg-gradient-to-br from-purple-50 to-blue-50 rounded-xl shadow-sm p-6 border border-purple-200">
        <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-purple-600" />
          AI Consensus Recommendations
        </h3>
        
        <div className="space-y-4">
          <div>
            <p className="font-medium text-gray-900 mb-2">All AIs agree (5/5):</p>
            <div className="space-y-2 ml-4">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-green-600" />
                <span className="text-gray-700">Add image optimization</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-green-600" />
                <span className="text-gray-700">Implement loading states</span>
              </div>
            </div>
          </div>
          
          <div className="flex gap-3">
            <button className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 font-medium">
              Apply All Fixes
            </button>
            <button className="px-6 py-2 border border-purple-600 text-purple-600 rounded-lg hover:bg-purple-50 font-medium">
              Review Individually
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
