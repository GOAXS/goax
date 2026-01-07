import { useState } from 'react'
import GuardianDashboard from './GuardianDashboard'
import { Shield, Server, Code, Database, Users, Activity } from 'lucide-react'
import RealInfrastructure from './RealInfrastructure'
import CodeArchitecture from './CodeArchitecture'
import ArchitectureView from './ArchitectureView'

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('overview')
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(false)

  const getAuthHeaders = () => {
    const token = localStorage.getItem('goax_token')
    return token ? { 'Authorization': `Bearer ${token}` } : {}
  }

  useState(() => {
    fetch('http://35.212.62.247:8000/api/admin/users', { headers: getAuthHeaders() })
      .then(res => res.json())
      .then(data => setUsers(data.users || []))
      .catch(err => console.error(err))
  }, [])

  const tabs = [
    { id: 'overview', label: 'Overview', icon: Activity },
    { id: 'infrastructure', label: 'Infrastructure', icon: Server },
    { id: 'code', label: 'Code Architecture', icon: Code },
    { id: 'system', label: 'System Architecture', icon: Database },
    { id: 'users', label: 'Users', icon: Users },
    { id: 'guardian', label: 'Guardian', icon: Shield },
  ]

  return (
    <div className="h-full flex flex-col bg-slate-900">
      {/* Header */}
      <div className="bg-gradient-to-r from-yellow-900/30 to-orange-900/30 border-b border-yellow-500/30 px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-yellow-500/20 rounded-lg">
            <Shield className="w-6 h-6 text-yellow-400" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">Admin Dashboard</h1>
            <p className="text-yellow-400/70 text-sm">GOAX Platform Monitoring</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 px-4 pt-4 bg-slate-900 border-b border-slate-700">
        {tabs.map(tab => {
          const Icon = tab.icon
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-3 rounded-t-lg transition-colors ${
                activeTab === tab.id
                  ? 'bg-slate-800 text-yellow-400 border-t border-l border-r border-yellow-500/30'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          )
        })}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto">
        {activeTab === 'overview' && <OverviewTab users={users} />}
        {activeTab === 'infrastructure' && <RealInfrastructure />}
        {activeTab === 'code' && <CodeArchitecture />}
        {activeTab === 'system' && <ArchitectureView />}
        {activeTab === 'users' && <UsersTab users={users} />}
        {activeTab === 'guardian' && <GuardianDashboard />}
      </div>
    </div>
  )
}

function OverviewTab({ users }) {
  return (
    <div className="p-6 overflow-y-auto h-full">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <StatCard title="Total Users" value={users.length} color="purple" icon={Users} />
        <StatCard title="Active Containers" value="0" color="green" icon={Server} />
        <StatCard title="VM Status" value="Online" color="blue" icon={Activity} />
        <StatCard title="Monthly Cost" value="~$74" color="orange" icon={Database} />
      </div>
      
      <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
        <h2 className="text-lg font-semibold text-white mb-4">Quick Links</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <QuickLink href="https://console.cloud.google.com/compute/instances?project=goax-brain" title="GCP Console" desc="Manage VM" />
          <QuickLink href="https://console.cloud.google.com/run?project=goax-brain" title="Cloud Run" desc="User containers" />
          <QuickLink href="https://console.cloud.google.com/billing?project=goax-brain" title="Billing" desc="View costs" />
        </div>
      </div>
    </div>
  )
}

function UsersTab({ users }) {
  return (
    <div className="p-6 overflow-y-auto h-full">
      <div className="bg-slate-800/50 border border-slate-700 rounded-xl overflow-hidden">
        <table className="w-full">
          <thead className="bg-slate-700/50">
            <tr>
              <th className="text-left px-4 py-3 text-slate-300 font-medium">ID</th>
              <th className="text-left px-4 py-3 text-slate-300 font-medium">Name</th>
              <th className="text-left px-4 py-3 text-slate-300 font-medium">Email</th>
              <th className="text-left px-4 py-3 text-slate-300 font-medium">Tier</th>
              <th className="text-left px-4 py-3 text-slate-300 font-medium">Container</th>
            </tr>
          </thead>
          <tbody>
            {users.map(user => (
              <tr key={user.id} className="border-t border-slate-700">
                <td className="px-4 py-3 text-white">{user.id}</td>
                <td className="px-4 py-3 text-white">{user.name}</td>
                <td className="px-4 py-3 text-slate-400">{user.email}</td>
                <td className="px-4 py-3">
                  <span className="px-2 py-1 bg-purple-500/20 text-purple-400 rounded text-xs">{user.tier}</span>
                </td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-1 rounded text-xs ${
                    user.container_status === 'running' ? 'bg-green-500/20 text-green-400' : 'bg-slate-600 text-slate-400'
                  }`}>{user.container_status}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function StatCard({ title, value, color, icon: Icon }) {
  const colors = {
    purple: 'from-purple-500/20 to-purple-900/20 border-purple-500/30',
    green: 'from-green-500/20 to-green-900/20 border-green-500/30',
    blue: 'from-blue-500/20 to-blue-900/20 border-blue-500/30',
    orange: 'from-orange-500/20 to-orange-900/20 border-orange-500/30',
  }
  return (
    <div className={`bg-gradient-to-br ${colors[color]} border rounded-xl p-4`}>
      <div className="flex items-center gap-3">
        <Icon className="w-5 h-5 text-slate-400" />
        <div>
          <p className="text-2xl font-bold text-white">{value}</p>
          <p className="text-slate-400 text-sm">{title}</p>
        </div>
      </div>
    </div>
  )
}

function QuickLink({ href, title, desc }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="block p-4 bg-slate-700/50 rounded-lg hover:bg-slate-700 transition-colors">
      <p className="text-white font-medium">{title}</p>
      <p className="text-slate-400 text-sm">{desc}</p>
    </a>
  )
}
