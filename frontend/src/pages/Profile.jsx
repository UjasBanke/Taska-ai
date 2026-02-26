import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../utils/api'
import { useTheme } from '../ThemeContext'

function Profile() {
  const navigate = useNavigate()
  const { theme, toggleTheme } = useTheme()
  const [user, setUser] = useState(null)
  const [apps, setApps] = useState([])
  const [currentView, setCurrentView] = useState('apps') // apps, settings
  const [showPasswordModal, setShowPasswordModal] = useState(false)
  const [passwords, setPasswords] = useState({ current: '', new: '', confirm: '' })
  const [passwordError, setPasswordError] = useState('')
  const [passwordSuccess, setPasswordSuccess] = useState('')

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) navigate('/login')
    fetchUserData()
    fetchApps()
  }, [navigate])

  const fetchUserData = async () => {
    try {
      // First try to get from localStorage
      let userName = localStorage.getItem('userName')
      
      // If not in localStorage, fetch from API
      if (!userName) {
        const res = await api.get('/users/me')
        userName = res.data.name
        localStorage.setItem('userName', userName)
      }
      
      setUser({ name: userName || 'User' })
    } catch (error) {
      console.error('Failed to fetch user data:', error)
      setUser({ name: 'User' })
    }
  }

  const fetchApps = async () => {
    try {
      const res = await api.get('/apps')
      setApps(res.data)
    } catch (error) {
      console.log('Could not fetch apps')
    }
  }

  const handleChangePassword = async () => {
    setPasswordError('')
    setPasswordSuccess('')

    if (!passwords.current || !passwords.new || !passwords.confirm) {
      setPasswordError('All fields are required')
      return
    }

    if (passwords.new !== passwords.confirm) {
      setPasswordError('New passwords do not match')
      return
    }

    if (passwords.new.length < 6) {
      setPasswordError('Password must be at least 6 characters')
      return
    }

    try {
      await api.post('/auth/change-password', { old_password: passwords.current, new_password: passwords.new })
      setPasswordSuccess('Password changed successfully!')
      setPasswords({ current: '', new: '', confirm: '' })
      setTimeout(() => setShowPasswordModal(false), 1500)
    } catch (error) {
      setPasswordError('Failed to change password. Check your current password.')
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('userName')
    navigate('/')
  }

  const handleDeleteApp = async (appId, e) => {
    e.stopPropagation()
    if (!confirm('Are you sure you want to delete this app?')) return

    try {
      await api.delete(`/apps/${appId}`)
      fetchApps()
    } catch (error) {
      alert('Failed to delete app')
    }
  }

  return (
    <div className="min-h-screen bg-white dark:bg-black text-black dark:text-white transition-colors flex">
      {/* Left Sidebar */}
      <div className="w-64 border-r border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900 flex flex-col over-flow-hidden">
        {/* Logo */}
        <div className="p-6 border-b border-gray-200 dark:border-gray-800">
          <h1 
            className="text-2xl font-bold text-blue-500 dark:text-blue-400 cursor-pointer" 
            onClick={() => navigate('/dashboard')}
          >
            TASKA
          </h1>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-2 overflow-auto">
          <button
            onClick={() => navigate('/explore')}
            className="w-full text-left px-4 py-3 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-800 transition text-sm"
          >
            🔍 Explore
          </button>
          <button
            onClick={() => navigate('/templates')}
            className="w-full text-left px-4 py-3 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-800 transition text-sm"
          >
            📋 Templates
          </button>
          <button
            onClick={() => navigate('/dashboard')}
            className="w-full text-left px-4 py-3 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-800 transition text-sm"
          >
            ⚡ Create Apps
          </button>
        </nav>

        {/* Bottom Section - User & Settings */}
        <div className="p-4 border-t border-gray-200 dark:border-gray-800 space-y-2">
          {/* Profile */}
          <button
            onClick={() => setCurrentView('apps')}
            className={`w-full text-left px-4 py-3 rounded-lg transition text-sm flex items-center gap-3 ${
              currentView === 'apps'
                ? 'bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-400'
                : 'hover:bg-gray-200 dark:hover:bg-gray-800'
            }`}
          >
            👤 Profile
          </button>

          {/* Appearance */}
          <button
            onClick={toggleTheme}
            className="w-full text-left px-4 py-3 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-800 transition text-sm flex items-center gap-3"
          >
            {theme === 'dark' ? '☀️ Light Mode' : '🌙 Dark Mode'}
          </button>

          {/* Settings */}
          <button
            onClick={() => setCurrentView('settings')}
            className={`w-full text-left px-4 py-3 rounded-lg transition text-sm flex items-center gap-3 ${
              currentView === 'settings'
                ? 'bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-400'
                : 'hover:bg-gray-200 dark:hover:bg-gray-800'
            }`}
          >
            ⚙️ Settings
          </button>

          {/* Logout */}
          <button
            onClick={handleLogout}
            className="w-full text-left px-4 py-3 rounded-lg hover:bg-red-100 dark:hover:bg-red-900 transition text-sm text-red-600 dark:text-red-400"
          >
            🚪 Logout
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto">
        {currentView === 'apps' && (
          <div className="p-8">
            {/* Header */}
            <div className="mb-8">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-3xl">
                  👤
                </div>
                <div>
                  <h1 className="text-3xl font-bold">{user?.name || 'User'}</h1>
                  <p className="text-gray-600 dark:text-gray-400">Your AI Apps</p>
                </div>
              </div>
              <p className="text-gray-600 dark:text-gray-400">
                You have created <span className="font-bold text-blue-500">{apps.length}</span> app{apps.length !== 1 ? 's' : ''}
              </p>
            </div>

            {/* Apps Grid */}
            {apps.length === 0 ? (
              <div className="text-center py-16">
                <p className="text-gray-500 dark:text-gray-400 mb-4">No apps created yet</p>
                <button
                  onClick={() => navigate('/dashboard')}
                  className="px-6 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition"
                >
                  Create Your First App
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {apps.map(app => (
                  <div
                    key={app.id}
                    onClick={() => navigate(`/app/${app.id}`)}
                    className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-6 hover:shadow-lg dark:hover:shadow-lg transition cursor-pointer group"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <h3 className="text-lg font-bold line-clamp-2">{app.title}</h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2 mt-1">
                          {app.description}
                        </p>
                      </div>
                      <button
                        onClick={(e) => handleDeleteApp(app.id, e)}
                        className="text-red-500 hover:text-red-700 transition opacity-0 group-hover:opacity-100"
                        title="Delete app"
                      >
                        🗑️
                      </button>
                    </div>

                    <div className="flex items-center justify-between pt-4 border-t border-gray-200 dark:border-gray-800">
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        app.is_public
                          ? 'bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300'
                          : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300'
                      }`}>
                        {app.is_public ? '🌍 Published' : '🔒 Private'}
                      </span>
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        {new Date(app.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {currentView === 'settings' && (
          <div className="p-8">
            <h1 className="text-3xl font-bold mb-8">Settings</h1>

            <div className="max-w-2xl">
              {/* Change Password */}
              <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-6 mb-6">
                <h2 className="text-xl font-bold mb-4">Security</h2>
                <button
                  onClick={() => setShowPasswordModal(true)}
                  className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition"
                >
                  Change Password
                </button>
              </div>

              {/* Account Info */}
              <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-6">
                <h2 className="text-xl font-bold mb-4">Account Information</h2>
                <p className="text-gray-600 dark:text-gray-400">
                  <span className="font-semibold">Name:</span> {user?.name}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Change Password Modal */}
      {showPasswordModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-900 rounded-lg shadow-2xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold">Change Password</h2>
              <button
                onClick={() => {
                  setShowPasswordModal(false)
                  setPasswordError('')
                  setPasswordSuccess('')
                  setPasswords({ current: '', new: '', confirm: '' })
                }}
                className="text-2xl hover:text-red-500 transition"
              >
                ✕
              </button>
            </div>

            {passwordError && (
              <div className="mb-4 p-3 bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300 rounded-lg text-sm">
                {passwordError}
              </div>
            )}

            {passwordSuccess && (
              <div className="mb-4 p-3 bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300 rounded-lg text-sm">
                {passwordSuccess}
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold mb-2">Current Password</label>
                <input
                  type="password"
                  value={passwords.current}
                  onChange={(e) => setPasswords({ ...passwords, current: e.target.value })}
                  className="w-full px-4 py-2 bg-gray-100 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg focus:outline-none focus:border-blue-500"
                  placeholder="Enter current password"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2">New Password</label>
                <input
                  type="password"
                  value={passwords.new}
                  onChange={(e) => setPasswords({ ...passwords, new: e.target.value })}
                  className="w-full px-4 py-2 bg-gray-100 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg focus:outline-none focus:border-blue-500"
                  placeholder="Enter new password"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2">Confirm New Password</label>
                <input
                  type="password"
                  value={passwords.confirm}
                  onChange={(e) => setPasswords({ ...passwords, confirm: e.target.value })}
                  className="w-full px-4 py-2 bg-gray-100 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg focus:outline-none focus:border-blue-500"
                  placeholder="Confirm new password"
                />
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => {
                  setShowPasswordModal(false)
                  setPasswordError('')
                  setPasswordSuccess('')
                  setPasswords({ current: '', new: '', confirm: '' })
                }}
                className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleChangePassword}
                className="flex-1 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition font-semibold"
              >
                Change Password
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Profile
