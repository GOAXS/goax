import React from 'react'

export default function ProgressBar({ percentage, label, color = 'blue', size = 'md' }) {
  const heights = {
    sm: 'h-2',
    md: 'h-3',
    lg: 'h-4'
  }
  
  return (
    <div className="w-full">
      {label && (
        <div className="flex justify-between mb-2">
          <span className="text-sm font-medium text-gray-700">{label}</span>
          <span className="text-sm font-bold text-gray-900">{percentage}%</span>
        </div>
      )}
      <div className={`w-full bg-gray-200 rounded-full ${heights[size]} overflow-hidden`}>
        <div 
          className={`bg-gradient-to-r from-${color}-500 to-${color}-600 ${heights[size]} rounded-full transition-all duration-500 relative overflow-hidden`}
          style={{ width: `${percentage}%` }}
        >
          <div 
            className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
            style={{
              animation: 'shimmer 2s linear infinite',
              backgroundSize: '200% 100%'
            }}
          />
        </div>
      </div>
    </div>
  )
}
