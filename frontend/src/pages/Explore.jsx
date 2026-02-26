import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../utils/api'

function Explore() {
  const [apps, setApps] = useState([])
  const [search, setSearch] = useState('')
  const navigate = useNavigate()

  const fetchApps = async () => {
    try {
      const res = await api.get('/explore')
      setApps(res.data)
    } catch {
      console.log('Could not fetch public apps')
    }
  }

  useEffect(() => {
    fetchApps()
  }, [])

  const filtered = apps.filter(app =>
    app.title.toLowerCase().includes(search.toLowerCase()) ||
    app.description.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Navbar */}
      <div className="flex items-center justify-between px-8 py-4 border-b border-blue-900">
        <h1 className="text-2xl font-bold text-blue-400 cursor-pointer" onClick={() => navigate('/dashboard')}>TASKA</h1>
        <button onClick={() => navigate('/dashboard')} className="text-gray-400 hover:text-white text-sm transition">← Back to Dashboard</button>
      </div>

      <div className="max-w-4xl mx-auto mt-10 px-8">
        <h2 className="text-3xl font-bold text-white mb-2">Explore Public Apps</h2>
        <p className="text-gray-400 mb-6">Discover and clone AI apps built by the community</p>

        {/* Search */}
        <input
          type="text"
          placeholder="Search apps..."
          className="w-full bg-gray-900 text-white px-4 py-3 rounded-lg border border-gray-700 focus:outline-none focus:border-blue-500 mb-8"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        {filtered.length === 0 ? (
          <div className="bg-gray-900 border border-gray-700 rounded-xl p-8 text-center text-gray-500">
            No public apps yet. Be the first to publish one!
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {filtered.map((app) => (
              <div
                key={app.id}
                onClick={() => navigate(`/app/${app.id}`)}
                className="bg-gray-900 border border-gray-700 hover:border-blue-600 rounded-xl p-5 cursor-pointer transition"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-white">{app.title}</h3>
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    app.reusability === 'High' ? 'bg-green-900 text-green-400' :
                    app.reusability === 'Medium' ? 'bg-yellow-900 text-yellow-400' :
                    'bg-red-900 text-red-400'
                  }`}>
                    {app.reusability} Reusability
                  </span>
                </div>
                <p className="text-gray-400 text-sm mt-2">{app.description}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default Explore