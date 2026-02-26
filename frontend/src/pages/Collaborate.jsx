import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../utils/api'

function Collaborate() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [app, setApp] = useState(null)
  const [collaborators, setCollaborators] = useState([])
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    fetchApp()
    fetchCollaborators()
  }, [id])

  const fetchApp = async () => {
    try {
      const res = await api.get(`/apps/${id}`)
      setApp(res.data)
    } catch {
      navigate('/dashboard')
    }
  }

  const fetchCollaborators = async () => {
    try {
      const res = await api.get(`/apps/${id}/collaborators`)
      setCollaborators(res.data)
    } catch {
      console.log('Could not fetch collaborators')
    }
  }

  const handleShare = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    
    if (!email.trim()) return
    
    try {
      await api.post(`/apps/${id}/share?email=${email}`)
      setSuccess(`App shared with ${email}!`)
      setEmail('')
      fetchCollaborators()
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to share app')
    }
  }

  if (!app) return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center">
      <p className="text-blue-400">Loading...</p>
    </div>
  )

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Navbar */}
      <div className="flex items-center justify-between px-8 py-4 border-b border-blue-900">
        <h1 className="text-2xl font-bold text-blue-400 cursor-pointer" onClick={() => navigate('/dashboard')}>TASKA</h1>
        <button onClick={() => navigate(`/app/${id}`)} className="text-gray-400 hover:text-white text-sm transition">← Back to App</button>
      </div>

      <div className="max-w-4xl mx-auto mt-10 px-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-white mb-2">Collaborate on "{app.title}"</h2>
          <p className="text-gray-400">Share this app with your team and work together</p>
        </div>

        {/* Share Section */}
        <div className="bg-gray-900 border border-blue-800 rounded-xl p-6 mb-8">
          <h3 className="text-xl font-semibold text-blue-400 mb-4">Share with Team Member</h3>
          <form onSubmit={handleShare} className="flex gap-3">
            <input
              type="email"
              placeholder="Enter team member's email"
              className="flex-1 bg-gray-800 text-white px-4 py-3 rounded-lg border border-gray-700 focus:outline-none focus:border-blue-500"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <button
              type="submit"
              className="px-6 py-3 bg-blue-600 hover:bg-blue-500 transition rounded-lg font-semibold"
            >
              Share
            </button>
          </form>
          {error && <p className="text-red-400 mt-3 text-sm">{error}</p>}
          {success && <p className="text-green-400 mt-3 text-sm">{success}</p>}
        </div>

        {/* Collaborators List */}
        <div className="bg-gray-900 border border-blue-800 rounded-xl p-6 mb-8">
          <h3 className="text-xl font-semibold text-blue-400 mb-4">Team Members ({collaborators.length})</h3>
          {collaborators.length === 0 ? (
            <p className="text-gray-500">No collaborators yet. Share the app to get started!</p>
          ) : (
            <div className="flex flex-col gap-3">
              {collaborators.map((collab, i) => (
                <div key={i} className="flex items-center gap-4 bg-gray-800 rounded-lg p-4">
                  <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold">
                    {collab.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-white font-semibold">{collab.name}</p>
                    <p className="text-gray-400 text-sm">{collab.email}</p>
                  </div>
                  <div className="ml-auto">
                    <span className="text-xs px-3 py-1 rounded-full bg-green-900 text-green-400">
                      Active
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Activity Feed */}
        <div className="bg-gray-900 border border-blue-800 rounded-xl p-6">
          <h3 className="text-xl font-semibold text-blue-400 mb-4">Recent Activity</h3>
          <div className="flex flex-col gap-4">
            <div className="flex items-start gap-4">
              <div className="w-2 h-2 rounded-full bg-blue-400 mt-2 shrink-0"></div>
              <div>
                <p className="text-white font-semibold">App Created</p>
                <p className="text-gray-400 text-sm">You created this app</p>
                <p className="text-gray-600 text-xs mt-1">{new Date(app.created_at).toLocaleString()}</p>
              </div>
            </div>
            {collaborators.map((collab, i) => (
              <div key={i} className="flex items-start gap-4">
                <div className="w-2 h-2 rounded-full bg-green-400 mt-2 shrink-0"></div>
                <div>
                  <p className="text-white font-semibold">Collaborator Added</p>
                  <p className="text-gray-400 text-sm">Shared with {collab.name}</p>
                  <p className="text-gray-600 text-xs mt-1">Just now</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Collaborate