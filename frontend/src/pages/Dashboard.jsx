import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../utils/api'
import { useTheme } from '../ThemeContext'

// Typing effect hook
function useTypingEffect(text, speed = 50) {
  const [displayText, setDisplayText] = useState('')
  
  useEffect(() => {
    let index = 0
    const timer = setInterval(() => {
      if (index < text.length) {
        setDisplayText(text.slice(0, index + 1))
        index++
      } else {
        clearInterval(timer)
      }
    }, speed)
    
    return () => clearInterval(timer)
  }, [text, speed])
  
  return displayText
}

function Dashboard() {
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [userName, setUserName] = useState('User')
  const [apps, setApps] = useState([])
  const [showProfile, setShowProfile] = useState(false)
  const navigate = useNavigate()
  const { theme, toggleTheme } = useTheme()

  const typedGreeting = useTypingEffect(`Hi, ${userName}! Welcome back!`, 80)

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) navigate('/login')
    
    const name = localStorage.getItem('userName') || 'User'
    setUserName(name)
    fetchApps()
  }, [navigate])

  const fetchApps = async () => {
    try {
      const res = await api.get('/apps')
      setApps(res.data)
    } catch {
      console.log('Could not fetch apps')
    }
  }

  const handleGenerate = async () => {
    if (!input.trim()) return
    setLoading(true)
    
    try {
      const res = await api.post('/apps/generate', { 
        description: input,
        role: 'general'
      })
      navigate(`/app/${res.data.app_id}`)
    } catch {
      alert('Failed to generate app. Try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (appId, e) => {
    e.stopPropagation()
    
    if (!confirm('Are you sure you want to delete this app? This cannot be undone.')) {
      return
    }
    
    try {
      await api.delete(`/apps/${appId}`)
      fetchApps()
    } catch {
      alert('Failed to delete app')
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('userName')
    navigate('/')
  }

  return (
    <div className="h-screen bg-white dark:bg-black text-black dark:text-white flex overflow-hidden">
      {/* Left Sidebar */}
      <div className="w-64 border-r border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900 flex flex-col">
        {/* Logo */}
        <div className="p-6 border-b border-gray-200 dark:border-gray-800">
          <h1 className="text-2xl font-bold text-blue-500 dark:text-blue-400 cursor-pointer">
            TASKA
          </h1>
        </div>

        {/* My Apps List */}
        <div className="flex-1 overflow-auto p-4">
          <div className="flex items-center justify-between mb-3 px-2">
            <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-500 uppercase">
              My Apps
            </h3>
            <span className="text-xs text-gray-400">{apps.length}</span>
          </div>
          <div className="space-y-2">
            {apps.map((app) => (
              <div key={app.id} className="group relative">
                <button
                  onClick={() => navigate(`/app/${app.id}`)}
                  className="w-full text-left px-3 py-2 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-800 transition text-sm truncate pr-8"
                >
                  {app.title}
                </button>
                <button
                  onClick={(e) => handleDelete(app.id, e)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 text-red-500 hover:text-red-600 text-xs transition"
                  title="Delete app"
                >
                  🗑️
                </button>
              </div>
            ))}
            {apps.length === 0 && (
              <p className="text-xs text-gray-500 dark:text-gray-500 px-2">No apps yet</p>
            )}
          </div>
        </div>

        {/* Bottom Section */}
        <div className="p-4 border-t border-gray-200 dark:border-gray-800 space-y-2">
          <button
            onClick={() => navigate('/explore')}
            className="w-full text-left px-4 py-2.5 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-800 transition text-sm"
          >
            🔍 Explore
          </button>
          <button
            onClick={() => navigate('/templates')}
            className="w-full text-left px-4 py-2.5 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-800 transition text-sm"
          >
            📋 Templates
          </button>
          <button
            onClick={toggleTheme}
            className="w-full text-left px-4 py-2.5 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-800 transition text-sm"
          >
            {theme === 'dark' ? '☀️ Light Mode' : '🌙 Dark Mode'}
          </button>
          
          {/* Profile Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowProfile(!showProfile)}
              className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-800 transition text-sm"
            >
              <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white font-bold text-xs">
                {userName.charAt(0).toUpperCase()}
              </div>
              <span className="flex-1 truncate">{userName}</span>
            </button>
            
            {showProfile && (
              <div className="absolute bottom-full left-0 right-0 mb-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg overflow-hidden">
                <button
                  onClick={() => {
                    setShowProfile(false)
                    navigate('/profile')
                  }}
                  className="w-full text-left px-4 py-2.5 hover:bg-gray-100 dark:hover:bg-gray-700 transition text-sm"
                >
                  👤 Profile
                </button>
                <button
                  onClick={() => {
                    setShowProfile(false)
                    navigate('/settings')
                  }}
                  className="w-full text-left px-4 py-2.5 hover:bg-gray-100 dark:hover:bg-gray-700 transition text-sm"
                >
                  ⚙️ Settings
                </button>
                <button
                  onClick={handleLogout}
                  className="w-full text-left px-4 py-2.5 hover:bg-red-100 dark:hover:bg-red-900 transition text-sm text-red-600 dark:text-red-400 border-t border-gray-200 dark:border-gray-700"
                >
                  🚪 Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col items-center justify-center px-8 pb-32 overflow-auto">
        {/* Welcome Message with Typing Effect */}
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-gray-900 dark:text-white mb-3 min-h-[48px]">
            {typedGreeting}
            <span className="animate-pulse">|</span>
          </h2>
          <p className="text-gray-600 dark:text-gray-400 text-lg">
            Describe your app and let AI build it for you
          </p>
        </div>

        {/* Input Box */}
        <div className="w-full max-w-3xl">
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl shadow-lg overflow-hidden">
            <textarea
              placeholder="Describe your app..."
              className="w-full bg-transparent text-black dark:text-white px-6 py-5 focus:outline-none resize-none text-base"
              rows="4"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  handleGenerate()
                }
              }}
            />
            
            <div className="flex items-center justify-between px-6 py-4 bg-gray-50 dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
              <div className="text-xs text-gray-500 dark:text-gray-500">
                {input.length} characters
              </div>
              
              <button
                onClick={handleGenerate}
                disabled={loading || !input.trim()}
                className="px-6 py-2.5 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition font-semibold text-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Creating...' : 'Generate App ✨'}
              </button>
            </div>
          </div>

          
        </div>

        {/* Quick Actions */}
        <div className="mt-12 flex flex-wrap gap-3 justify-center">
          <button 
            onClick={() => setInput('Create a modern task manager app with categories')}
            className="px-4 py-2 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg text-sm transition"
          >
            📝 Task Manager
          </button>
          <button 
            onClick={() => setInput('Build a beautiful study planner with calendar')}
            className="px-4 py-2 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg text-sm transition"
          >
            📚 Study Planner
          </button>
          <button 
            onClick={() => setInput('Create a professional budget tracker with charts')}
            className="px-4 py-2 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg text-sm transition"
          >
            💰 Budget Tracker
          </button>
          <button 
            onClick={() => setInput('Generate a note-taking app with markdown support')}
            className="px-4 py-2 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg text-sm transition"
          >
            📋 Note App
          </button>
        </div>
      </div>
    </div>
  )
}

export default Dashboard