// React hooks and routing utilities
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
// Custom auth context hook — provides login/logout functionality
import { useAuth } from '../context/AuthContext';

/**
 * LoginPage — allows existing users to authenticate with email & password.
 * On success, the user is redirected to the skills page.
 * On failure, an error message is displayed.
 */
export default function LoginPage() {
  // Destructure login function from auth context
  const { login } = useAuth();
  // useNavigate allows programmatic navigation after login
  const navigate = useNavigate();

  // Form state — tracks email, password, error message, and loading spinner
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  /**
   * handleSubmit — called when the login form is submitted.
   * Prevents default form action, calls the login API via context,
   * and navigates to /skills on success or shows an error on failure.
   */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');     // Clear any previous error
    setLoading(true); // Show loading indicator

    try {
      await login(email, password); // Authenticate with backend
      navigate('/skills');          // Redirect to skills page on success
    } catch (err) {
      // Display server error or a generic fallback message
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false); // Always hide loading indicator
    }
  };

  return (
    // Full-page centered layout with light blue background
    <div className="min-h-screen bg-blue-50 flex items-center justify-center py-12 px-4">
      {/* White card container for the login form */}
      <div className="max-w-md w-full bg-white rounded-lg shadow-md p-8">
        <h2 className="text-2xl font-bold text-center text-gray-900 mb-6">
          Welcome back
        </h2>

        {/* Conditionally render error banner if login fails */}
        {error && (
          <div className="bg-red-50 text-red-700 px-4 py-3 rounded mb-4 text-sm">
            {error}
          </div>
        )}

        {/* Login form — email and password fields with submit button */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Email input field */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="john@example.com"
            />
          </div>

          {/* Password input field */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="Your password"
            />
          </div>

          {/* Submit button — disabled while request is in flight */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 text-white py-2 rounded-lg font-medium hover:bg-indigo-700 transition disabled:opacity-50"
          >
            {loading ? 'Logging in...' : 'Log In'}
          </button>
        </form>

        {/* Link to registration page for new users */}
        <p className="mt-4 text-center text-sm text-gray-600">
          Don&apos;t have an account?{' '}
          <Link to="/register" className="text-indigo-600 hover:underline font-medium">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
}
