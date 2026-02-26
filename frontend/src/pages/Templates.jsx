import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../utils/api'

function Templates() {
  const [templates, setTemplates] = useState([])
  const navigate = useNavigate()

  const fetchTemplates = async () => {
    try {
      const res = await api.get('/templates')
      setTemplates(res.data)
    } catch {
      console.log('Could not fetch templates')
    }
  }

  useEffect(() => {
    fetchTemplates()
  }, [])

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Navbar */}
      <div className="flex items-center justify-between px-8 py-4 border-b border-blue-900">
        <h1 className="text-2xl font-bold text-blue-400 cursor-pointer" onClick={() => navigate('/dashboard')}>TASKA</h1>
        <button onClick={() => navigate('/dashboard')} className="text-gray-400 hover:text-white text-sm transition">← Back to Dashboard</button>
      </div>

      <div className="max-w-4xl mx-auto mt-10 px-8">
        <h2 className="text-3xl font-bold text-white mb-2">Templates</h2>
        <p className="text-gray-400 mb-8">Reuse saved app templates to get started faster</p>

        {templates.length === 0 ? (
          <div className="bg-gray-900 border border-gray-700 rounded-xl p-8 text-center text-gray-500">
            No templates yet. Save an app as a template from the app page!
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {templates.map((t) => (
              <div
                key={t.id}
                onClick={() => navigate(`/app/${t.app_id}`)}
                className="bg-gray-900 border border-gray-700 hover:border-blue-600 rounded-xl p-5 cursor-pointer transition"
              >
                <h3 className="text-lg font-semibold text-white">{t.title}</h3>
                <p className="text-gray-400 text-sm mt-2">{t.description}</p>
                <p className="text-gray-600 text-xs mt-2">{new Date(t.created_at).toLocaleDateString()}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default Templates