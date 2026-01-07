import { X, User, Settings, Bell, Shield, Palette } from 'lucide-react'

export default function UserProfile({ onClose }) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={onClose}>
      <div 
        className="bg-slate-900 border border-slate-700 rounded-xl shadow-2xl w-full max-w-2xl max-h-[80vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-700">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
              <User className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold">User Profile</h2>
              <p className="text-sm text-slate-400">Manage your account settings</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-800 rounded-lg transition-colors"
            title="Close"
          >
            <X className="w-5 h-5 text-slate-400 hover:text-white" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(80vh-80px)]">
          <div className="space-y-6">
            {/* Account Section */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <User className="w-5 h-5 text-purple-400" />
                <h3 className="text-lg font-semibold">Account</h3>
              </div>
              <div className="space-y-3 bg-slate-800 rounded-lg p-4">
                <div>
                  <label className="text-sm text-slate-400">Email</label>
                  <input
                    type="email"
                    defaultValue="user@example.com"
                    className="w-full mt-1 px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>
                <div>
                  <label className="text-sm text-slate-400">Username</label>
                  <input
                    type="text"
                    defaultValue="developer"
                    className="w-full mt-1 px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>
              </div>
            </div>

            {/* Preferences Section */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Settings className="w-5 h-5 text-purple-400" />
                <h3 className="text-lg font-semibold">Preferences</h3>
              </div>
              <div className="space-y-3 bg-slate-800 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm">Auto-save files</span>
                  <input type="checkbox" defaultChecked className="w-4 h-4" />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Show line numbers</span>
                  <input type="checkbox" defaultChecked className="w-4 h-4" />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Enable AI suggestions</span>
                  <input type="checkbox" defaultChecked className="w-4 h-4" />
                </div>
              </div>
            </div>

            {/* Notifications Section */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Bell className="w-5 h-5 text-purple-400" />
                <h3 className="text-lg font-semibold">Notifications</h3>
              </div>
              <div className="space-y-3 bg-slate-800 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm">Build notifications</span>
                  <input type="checkbox" defaultChecked className="w-4 h-4" />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Deployment alerts</span>
                  <input type="checkbox" defaultChecked className="w-4 h-4" />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Email summaries</span>
                  <input type="checkbox" className="w-4 h-4" />
                </div>
              </div>
            </div>

            {/* Theme Section */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Palette className="w-5 h-5 text-purple-400" />
                <h3 className="text-lg font-semibold">Appearance</h3>
              </div>
              <div className="bg-slate-800 rounded-lg p-4">
                <label className="text-sm text-slate-400">Theme</label>
                <select className="w-full mt-2 px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500">
                  <option>Dark (Default)</option>
                  <option>Light</option>
                  <option>Auto</option>
                </select>
              </div>
            </div>

            {/* Security Section */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Shield className="w-5 h-5 text-purple-400" />
                <h3 className="text-lg font-semibold">Security</h3>
              </div>
              <div className="bg-slate-800 rounded-lg p-4">
                <button className="w-full px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors">
                  Change Password
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-700 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors"
          >
            Save Changes
          </button>
        </div>
      </div>
    </div>
  )
}
