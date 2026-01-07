import React, { useState } from 'react'
import { DollarSign, Zap, Shield, TrendingUp, CheckCircle, AlertCircle } from 'lucide-react'

export default function ArchitectureAdvisor() {
  const [selectedOption, setSelectedOption] = useState(2) // Recommended by default

  const options = [
    {
      type: 'overkill',
      name: 'Enterprise Scale',
      cost: 180,
      stack: {
        Compute: 'Lambda + API Gateway',
        Database: 'RDS PostgreSQL',
        Storage: 'S3 + CloudFront',
        Cache: 'ElastiCache Redis'
      },
      reasoning: 'Way too expensive for 1,000 visitors/day. Built for 100k+ traffic.',
      badge: '❌ Overkill',
      badgeColor: 'bg-red-100 text-red-700'
    },
    {
      type: 'minimal',
      name: 'Bare Minimum',
      cost: 0.5,
      stack: {
        Compute: 'Static S3 only',
        Database: 'None',
        Storage: 'S3',
        Backend: 'Not included'
      },
      reasoning: 'Too simple. Cannot handle shopping cart or checkout functionality.',
      badge: '⚠️ Underpowered',
      badgeColor: 'bg-yellow-100 text-yellow-700'
    },
    {
      type: 'recommended',
      name: 'Optimal Solution',
      cost: 5,
      stack: {
        Compute: 'Lambda (light)',
        Database: 'Firestore (free tier)',
        Storage: 'S3 + CloudFront',
        Features: 'All requirements met'
      },
      reasoning: 'Perfect fit! Matches your traffic, budget, and requirements. Can scale to 10k/day easily.',
      badge: '✅ Recommended',
      badgeColor: 'bg-green-100 text-green-700'
    }
  ]

  const costProjection = [
    { traffic: 'Now (1k/day)', option1: 180, option2: 0.5, option3: 5 },
    { traffic: '10k/day', option1: 180, option2: 'N/A', option3: 28 },
    { traffic: '100k/day', option1: 320, option2: 'N/A', option3: 180 },
  ]

  const toolComparisons = [
    {
      choice: 'Lambda',
      rejected: 'Fargate',
      reasoning: 'Your traffic is sporadic. Lambda free tier covers 1M requests. Fargate would cost $30/month idle.',
      savings: '$30/month'
    },
    {
      choice: 'Firestore',
      rejected: 'RDS',
      reasoning: 'Simple CRUD operations. Firestore free tier is perfect. RDS minimum $15/month.',
      savings: '$15/month'
    },
    {
      choice: 'CloudFront CDN',
      rejected: 'No CDN',
      reasoning: 'Global users need fast delivery. CloudFront costs ~$1 but saves 2-3s load time.',
      savings: 'Better UX'
    }
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl shadow-lg p-6">
        <h2 className="text-2xl font-bold mb-2">🏗️ AI Architecture Advisor</h2>
        <p className="text-blue-100">I analyzed your requirements and found the optimal architecture</p>
      </div>

      {/* Requirements Summary */}
      <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
        <h3 className="font-semibold text-gray-900 mb-4">📊 Your Requirements</h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <span className="text-gray-600">Expected Traffic:</span>
            <span className="font-medium ml-2">1,000/day</span>
          </div>
          <div>
            <span className="text-gray-600">Budget:</span>
            <span className="font-medium ml-2">$10/month</span>
          </div>
          <div>
            <span className="text-gray-600">Features:</span>
            <span className="font-medium ml-2">Product catalog, cart, checkout</span>
          </div>
          <div>
            <span className="text-gray-600">Growth Plan:</span>
            <span className="font-medium ml-2">10x in 6 months</span>
          </div>
        </div>
      </div>

      {/* Architecture Options */}
      <div className="grid grid-cols-3 gap-4">
        {options.map((option, i) => (
          <div
            key={i}
            onClick={() => setSelectedOption(i)}
            className={`
              bg-white rounded-xl p-6 cursor-pointer transition-all border-2
              ${selectedOption === i 
                ? 'border-blue-500 shadow-lg ring-4 ring-blue-200' 
                : 'border-gray-200 shadow-sm hover:shadow-md'
              }
            `}
          >
            {/* Badge */}
            <div className="mb-4">
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${option.badgeColor}`}>
                {option.badge}
              </span>
            </div>
            
            {/* Title */}
            <h3 className="text-lg font-bold text-gray-900 mb-2">{option.name}</h3>
            
            {/* Cost */}
            <div className="text-3xl font-bold text-blue-600 mb-4">
              ${option.cost}<span className="text-lg text-gray-500">/mo</span>
            </div>
            
            {/* Stack */}
            <div className="space-y-2 mb-4">
              {Object.entries(option.stack).map(([key, value]) => (
                <div key={key} className="text-sm">
                  <span className="text-gray-600">{key}:</span>
                  <span className="font-medium ml-2">{value}</span>
                </div>
              ))}
            </div>
            
            {/* Reasoning */}
            <div className="border-t pt-4">
              <p className="text-sm text-gray-600">{option.reasoning}</p>
            </div>
            
            {selectedOption === i && (
              <div className="mt-4 text-blue-600 font-medium text-sm">
                ✓ Selected
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Cost Projection */}
      <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
        <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <DollarSign className="w-5 h-5 text-green-600" />
          Cost Comparison
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 text-gray-600 font-medium">Traffic</th>
                <th className="text-right py-3 px-4 text-gray-600 font-medium">Enterprise</th>
                <th className="text-right py-3 px-4 text-gray-600 font-medium">Minimal</th>
                <th className="text-right py-3 px-4 text-gray-600 font-medium">Optimal ✓</th>
              </tr>
            </thead>
            <tbody>
              {costProjection.map((row, i) => (
                <tr key={i} className="border-b border-gray-100">
                  <td className="py-3 px-4 font-medium">{row.traffic}</td>
                  <td className="py-3 px-4 text-right text-red-600">${row.option1}</td>
                  <td className="py-3 px-4 text-right text-gray-400">{row.option2}</td>
                  <td className="py-3 px-4 text-right text-green-600 font-bold">${row.option3}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-4 p-4 bg-green-50 rounded-lg border border-green-200">
          <p className="text-sm text-green-800">
            <strong>💰 Option 3 saves you $175/month right now!</strong>
            <br />
            And scales efficiently as you grow to 100k/day
          </p>
        </div>
      </div>

      {/* Tool Selection Reasoning */}
      <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
        <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Zap className="w-5 h-5 text-yellow-500" />
          Intelligent Tool Selection
        </h3>
        <div className="space-y-4">
          {toolComparisons.map((comp, i) => (
            <div key={i} className="border-l-4 border-blue-500 bg-blue-50 rounded-lg p-4">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    <span className="font-semibold text-gray-900">{comp.choice}</span>
                    <span className="text-gray-500">instead of</span>
                    <span className="font-semibold text-red-600 line-through">{comp.rejected}</span>
                  </div>
                  <p className="text-sm text-gray-700">{comp.reasoning}</p>
                </div>
                <div className="text-green-600 font-bold text-sm whitespace-nowrap ml-4">
                  Save {comp.savings}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Scale Path */}
      <div className="bg-gradient-to-br from-purple-50 to-blue-50 rounded-xl shadow-sm p-6 border border-purple-200">
        <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-purple-600" />
          Scale Path Planning
        </h3>
        <div className="space-y-4">
          <div>
            <p className="text-sm text-gray-600 mb-2">Current: 1k visitors/day</p>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div className="bg-blue-500 h-2 rounded-full" style={{ width: '4%' }}></div>
            </div>
            <p className="text-xs text-gray-500 mt-1">4% of capacity</p>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white rounded-lg p-4">
              <h4 className="font-medium text-gray-900 mb-2">Next: 10k/day</h4>
              <p className="text-sm text-gray-600 mb-2">When you hit 8k/day, I'll suggest:</p>
              <ul className="text-sm text-gray-700 space-y-1">
                <li>• Add Redis caching ($5/month)</li>
                <li>• Optimize images ($0 cost)</li>
              </ul>
              <p className="text-sm font-medium text-blue-600 mt-2">Total: $8/month</p>
            </div>
            
            <div className="bg-white rounded-lg p-4">
              <h4 className="font-medium text-gray-900 mb-2">Future: 100k/day</h4>
              <p className="text-sm text-gray-600 mb-2">When ready, migrate to:</p>
              <ul className="text-sm text-gray-700 space-y-1">
                <li>• Fargate Spot (cheaper at scale)</li>
                <li>• CloudFront optimizations</li>
                <li>• Database sharding</li>
              </ul>
              <p className="text-sm font-medium text-blue-600 mt-2">Total: $120/month</p>
            </div>
          </div>
          
          <div className="bg-purple-100 rounded-lg p-4">
            <p className="text-sm text-purple-900">
              <strong>🧠 I'll automatically recommend upgrades when needed</strong>
              <br />
              No manual monitoring required - I watch your metrics 24/7
            </p>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-4">
        <button className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium">
          Build with Recommended Architecture
        </button>
        <button className="px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 font-medium">
          Customize Architecture
        </button>
      </div>
    </div>
  )
}
