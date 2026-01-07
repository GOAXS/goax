export default function BudgetDisplay({ costs }) {
  return (
    <div className="p-4 border-t border-slate-800">
      <div className="space-y-2 text-xs">
        <div className="flex justify-between">
          <span className="text-slate-500">Budget</span>
          <span className="text-white font-mono">${costs.total_month || '0.8'}/$50</span>
        </div>
        <div className="space-y-1">
          <div className="flex justify-between">
            <span className="text-slate-600">AI Requests</span>
            <span className="text-slate-400">${costs.ai_requests || '0.50'}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-600">Cloud Hosting</span>
            <span className="text-slate-400">${costs.cloud_hosting || '0.20'}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-600">API Calls</span>
            <span className="text-slate-400">${costs.api_calls || '0.10'}</span>
          </div>
        </div>
        <div className="mt-2 text-xs text-slate-500">
          Projected: ${costs.projected || '9.80'}/mo
        </div>
      </div>
    </div>
  )
}
