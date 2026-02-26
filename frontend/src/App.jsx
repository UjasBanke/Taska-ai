import { Routes, Route } from 'react-router-dom'
import Landing from './pages/Landing'
import Login from './pages/Login'
import Signup from './pages/Signup'
import Dashboard from './pages/Dashboard'
import Profile from './pages/Profile'
import AppView from './pages/AppView'
import Explore from './pages/Explore'
import Templates from './pages/Templates'
import Collaborate from './pages/Collaborate'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/profile" element={<Profile />} />
      <Route path="/app/:id/collaborate" element={<Collaborate />} />
      <Route path="/app/:id" element={<AppView />} />
      <Route path="/explore" element={<Explore />} />
      <Route path="/templates" element={<Templates />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}

function NotFound() {
  return (
    <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center">
      <h1 className="text-6xl font-bold text-blue-400">404</h1>
      <p className="text-gray-400 mt-4 text-xl">Page not found</p>
      <a href="/" className="mt-8 px-6 py-3 bg-blue-600 rounded-lg hover:bg-blue-500 transition">Go Home</a>
    </div>
  )
}

export default App