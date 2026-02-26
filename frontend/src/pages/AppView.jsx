import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../utils/api'
import ReactMarkdown from 'react-markdown'

function AppView() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [app, setApp] = useState(null)
  const [workflow, setWorkflow] = useState(null)
  const [memory, setMemory] = useState([])
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [device, setDevice] = useState('desktop') // desktop, tablet, phone
  const [output, setOutput] = useState('')
  const [htmlCode, setHtmlCode] = useState('')

  useEffect(() => {
    fetchApp()
    fetchMemory()
  }, [id])

  const fetchApp = async () => {
    try {
      const res = await api.get(`/apps/${id}`)
      setApp(res.data)
      setWorkflow(JSON.parse(res.data.workflow))
      setHtmlCode(res.data.code || '')
      
      // Initialize chat with app info
      setMessages([
        {
          role: 'assistant',
          content: `I've loaded your app: **${res.data.title}**\n\n${res.data.description}\n\nYour live app is displayed on the right. You can chat with me to modify it or ask questions!`
        }
      ])
    } catch {
      navigate('/dashboard')
    }
  }

  const fetchMemory = async () => {
    try {
      const res = await api.get(`/memory/${id}`)
      setMemory(res.data)
    } catch {
      console.log('Could not fetch memory')
    }
  }

  const handleSend = async () => {
    if (!input.trim()) return
    
    const userMessage = { role: 'user', content: input }
    setMessages(prev => [...prev, userMessage])
    setInput('')
    setLoading(true)

    try {
      const res = await api.post('/apps/run', { 
        app_id: parseInt(id), 
        user_input: input 
      })
      
      const assistantMessage = { 
        role: 'assistant', 
        content: res.data.output 
      }
      
      setMessages(prev => [...prev, assistantMessage])
      setOutput(res.data.output)
      fetchMemory()
    } catch {
      const errorMessage = { 
        role: 'assistant', 
        content: 'Something went wrong. Please try again.' 
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setLoading(false)
    }
  }

  const handleSaveTemplate = async () => {
    try {
      await api.post('/templates/save', { app_id: parseInt(id) })
      alert('Saved as template!')
    } catch {
      alert('Could not save template.')
    }
  }

  const handlePublish = async () => {
    try {
      await api.post(`/apps/${id}/publish`)
      alert('App published to Explore!')
    } catch {
      alert('Could not publish.')
    }
  }

  const getDeviceClass = () => {
    switch(device) {
      case 'phone':
        return 'w-[375px] h-[667px]'
      case 'tablet':
        return 'w-[768px] h-[1024px]'
      default:
        return 'w-full h-full'
    }
  }

  if (!app || !workflow) return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center">
      <p className="text-blue-400">Loading...</p>
    </div>
  )

  return (
    <div className="h-screen bg-white dark:bg-black text-black dark:text-white flex flex-col overflow-hidden">
      {/* Top Navbar */}
      <div className="flex items-center justify-between px-6 py-3 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-black">
        <div className="flex items-center gap-4">
          <h1 
            className="text-xl font-bold text-blue-500 dark:text-blue-400 cursor-pointer" 
            onClick={() => navigate('/dashboard')}
          >
            TASKA
          </h1>
          <span className="text-gray-400">|</span>
          <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300">{app.title}</h2>
        </div>
        
        <div className="flex items-center gap-3">
          {/* Device Selector */}
          <div className="flex items-center gap-1 border border-gray-300 dark:border-gray-700 rounded-lg p-1">
            <button
              onClick={() => setDevice('phone')}
              className={`px-3 py-1 rounded text-xs transition ${
                device === 'phone' 
                  ? 'bg-blue-500 text-white' 
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
              }`}
            >
              📱 Phone
            </button>
            <button
              onClick={() => setDevice('tablet')}
              className={`px-3 py-1 rounded text-xs transition ${
                device === 'tablet' 
                  ? 'bg-blue-500 text-white' 
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
              }`}
            >
              📱 Tablet
            </button>
            <button
              onClick={() => setDevice('desktop')}
              className={`px-3 py-1 rounded text-xs transition ${
                device === 'desktop' 
                  ? 'bg-blue-500 text-white' 
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
              }`}
            >
              💻 Desktop
            </button>
          </div>

          <button 
            onClick={() => navigate(`/app/${id}/collaborate`)} 
            className="px-3 py-2 text-xs border border-purple-500 dark:border-purple-600 rounded-lg hover:bg-purple-50 dark:hover:bg-purple-900 transition"
          >
            👥 Collaborate
          </button>
          <button 
            onClick={handleSaveTemplate} 
            className="px-3 py-2 text-xs border border-blue-500 dark:border-blue-600 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900 transition"
          >
            Save Template
          </button>
          <button 
            onClick={handlePublish} 
            className="px-4 py-2 text-xs bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition font-semibold"
          >
            🚀 Publish
          </button>
        </div>
      </div>

      {/* Main Split View */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left: Chat Interface */}
        <div className="w-[400px] border-r border-gray-200 dark:border-gray-800 flex flex-col bg-white dark:bg-black">
          {/* Chat Header */}
          <div className="p-4 border-b border-gray-200 dark:border-gray-800">
            <h3 className="font-semibold text-sm text-gray-700 dark:text-gray-300">AI Assistant</h3>
            <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">Chat to modify or interact with your app</p>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] rounded-lg px-4 py-2 ${
                  msg.role === 'user' 
                    ? 'bg-blue-500 text-white' 
                    : 'bg-gray-100 dark:bg-gray-900 text-black dark:text-white'
                }`}>
                  <div className="text-sm prose prose-sm dark:prose-invert max-w-none">
                    <ReactMarkdown>{msg.content}</ReactMarkdown>
                  </div>
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-gray-100 dark:bg-gray-900 rounded-lg px-4 py-2">
                  <p className="text-sm text-gray-500">Thinking...</p>
                </div>
              </div>
            )}
          </div>

          {/* Input */}
          <div className="p-4 border-t border-gray-200 dark:border-gray-800">
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Type your message..."
                className="flex-1 bg-gray-50 dark:bg-gray-900 text-black dark:text-white px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-700 focus:outline-none focus:border-blue-500 text-sm"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSend()}
              />
              <button
                onClick={handleSend}
                disabled={loading || !input.trim()}
                className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition text-sm font-semibold disabled:opacity-50"
              >
                Send
              </button>
            </div>
          </div>
        </div>

        {/* Right: Live App Preview in Iframe */}
        <div className="flex-1 bg-gray-50 dark:bg-gray-950 flex items-center justify-center p-8 overflow-auto">
          <div className={`${getDeviceClass()} bg-white rounded-lg shadow-2xl overflow-hidden transition-all duration-300`}>
            {htmlCode ? (
              <iframe
                srcDoc={htmlCode}
                className="w-full h-full border-0"
                title="Live App Preview"
                sandbox="allow-scripts allow-forms allow-modals allow-popups"
              />
            ) : (
              <div className="flex items-center justify-center h-full bg-gray-100 dark:bg-gray-900">
                <p className="text-gray-500 dark:text-gray-500 text-sm">
                  No preview available
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default AppView