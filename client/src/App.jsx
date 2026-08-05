// React Router imports for client-side routing (Routes, Route, Navigate for redirects)
import { Routes, Route, Navigate } from 'react-router-dom'
// Custom hook to access the currently authenticated user from context
import { useAuth } from './context/AuthContext'

// Layout component — the navigation bar shown on every page
import Navbar from './components/Navbar'

// Page-level components — each represents a full route/view
import RegisterPage from './pages/RegisterPage'
import LoginPage from './pages/LoginPage'
import ProfilePage from './pages/ProfilePage'
import SkillRegistrationPage from './pages/SkillRegistrationPage'
import SearchPage from './pages/SearchPage'
import ConnectionsPage from './pages/ConnectionsPage'
import ChatPage from './pages/ChatPage'
import AdminLoginPage from './pages/AdminLoginPage'
import AdminDashboard from './pages/AdminDashboard'

/**
 * ProtectedRoute — wrapper that ensures only logged-in users can access
 * child routes. If the user is not authenticated, they are redirected
 * to the login page. A loading state is shown while auth status is pending.
 */
function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="text-center py-12 text-gray-500">Loading...</div>
  return user ? children : <Navigate to="/login" />
}

/**
 * GuestRoute — wrapper that ensures only unauthenticated (guest) users
 * can access child routes (e.g. login/register). If the user is already
 * logged in, they are redirected to the skills page.
 */
function GuestRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="text-center py-12 text-gray-500">Loading...</div>
  return !user ? children : <Navigate to="/skills" />
}

/**
 * App — the root component of the application.
 * Defines the layout (Navbar + page content) and all client-side routes.
 * Uses a light blue background (bg-blue-50) for a clean, modern feel.
 */
function App() {
  return (
    <div className="min-h-screen bg-blue-50">
      {/* Persistent navigation bar displayed across all pages */}
      <Navbar />

      {/* Route definitions — React Router renders the matching page component */}
      <Routes>
        {/* Guest-only routes: login and registration (redirects to /skills if logged in) */}
        <Route path="/register" element={<GuestRoute><RegisterPage /></GuestRoute>} />
        <Route path="/login" element={<GuestRoute><LoginPage /></GuestRoute>} />

        {/* Protected routes: require authentication (redirects to /login if not logged in) */}
        <Route path="/skills" element={<ProtectedRoute><SkillRegistrationPage /></ProtectedRoute>} />
        <Route path="/search" element={<ProtectedRoute><SearchPage /></ProtectedRoute>} />
        <Route path="/connections" element={<ProtectedRoute><ConnectionsPage /></ProtectedRoute>} />
        <Route path="/profile/:id" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
        <Route path="/chat" element={<ProtectedRoute><ChatPage /></ProtectedRoute>} />
        <Route path="/chat/:peerId" element={<ProtectedRoute><ChatPage /></ProtectedRoute>} />

        {/* Default route: redirect root URL to the skills page */}
        <Route path="/" element={<Navigate to="/skills" />} />

        {/* Admin routes: separate login and dashboard for admin users */}
        <Route path="/admin" element={<AdminLoginPage />} />
        <Route path="/admin/dashboard" element={<AdminDashboard />} />

        {/* Catch-all: any unknown route redirects to the root */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </div>
  )
}

export default App
