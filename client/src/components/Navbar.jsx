// React Router utilities for navigation links and programmatic navigation
import { Link, useNavigate } from 'react-router-dom';
// Custom auth hook — provides current user data and logout function
import { useAuth } from '../context/AuthContext';

/**
 * Navbar — persistent top navigation bar displayed on every page.
 * Shows different links depending on authentication state:
 *  - Logged in: Skills, Search, Connections, Chat, Profile name, Logout button
 *  - Guest: Login link and Sign Up button
 * Uses an indigo-600 background for consistent branding.
 */
export default function Navbar() {
  // Get the current user object and logout function from auth context
  const { user, logout } = useAuth();
  // useNavigate for programmatic redirect after logout
  const navigate = useNavigate();

  /**
   * handleLogout — clears auth state and redirects to the login page.
   */
  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    // Navigation bar with indigo background and white text
    <nav className="bg-indigo-600 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
        {/* Brand logo/name — links to home page */}
        <Link to="/" className="text-xl font-bold tracking-tight">
          SkillSwap
        </Link>

        {/* Conditional navigation: show different links based on auth state */}
        {user ? (
          // Authenticated user navigation links
          <div className="flex items-center gap-6">
            <Link to="/skills" className="hover:text-indigo-200 transition">Skills</Link>
            <Link to="/search" className="hover:text-indigo-200 transition">Search</Link>
            <Link to="/connections" className="hover:text-indigo-200 transition">Connections</Link>
            <Link to="/chat" className="hover:text-indigo-200 transition">Chat</Link>
            {/* Profile link — shows the user's name, links to their profile */}
            <Link to={`/profile/${user._id}`} className="hover:text-indigo-200 transition">
              {user.full_name}
            </Link>
            {/* Logout button */}
            <button
              onClick={handleLogout}
              className="bg-indigo-500 hover:bg-indigo-400 px-3 py-1 rounded text-sm transition"
            >
              Logout
            </button>
          </div>
        ) : (
          // Guest navigation — login and sign up links
          <div className="flex items-center gap-4">
            <Link to="/login" className="hover:text-indigo-200 transition">Login</Link>
            <Link
              to="/register"
              className="bg-white text-indigo-600 px-4 py-1.5 rounded font-medium hover:bg-indigo-50 transition"
            >
              Sign Up
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
}
