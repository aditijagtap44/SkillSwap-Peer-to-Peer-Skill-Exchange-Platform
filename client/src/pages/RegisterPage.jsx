// React hooks and routing utilities
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
// Custom auth context hook — provides register functionality
import { useAuth } from '../context/AuthContext';

/**
 * RegisterPage — allows new users to create an account.
 * Collects name, email, password, optional location and bio.
 * On success, the user is automatically logged in and redirected to /skills.
 */
export default function RegisterPage() {
  // Destructure register function from auth context
  const { register } = useAuth();
  // useNavigate for programmatic redirect after registration
  const navigate = useNavigate();

  // Form state — all registration fields stored as a single object
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    password: '',
    confirmPassword: '',
    location: '',
    bio: '',
  });
  const [error, setError] = useState('');   // Server or validation error message
  const [loading, setLoading] = useState(false); // Loading state for submit button

  /**
   * handleChange — generic handler for all form inputs.
   * Uses the input's `name` attribute as the key to update the corresponding field.
   */
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  /**
   * handleSubmit — validates form data (password match, length),
   * then sends registration request to the backend via AuthContext.
   * On success, navigates to the skills page.
   */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Client-side validation: passwords must match
    if (form.password !== form.confirmPassword) {
      return setError('Passwords do not match');
    }
    // Client-side validation: minimum password length
    if (form.password.length < 6) {
      return setError('Password must be at least 6 characters');
    }

    setLoading(true);
    try {
      // Send registration data to the backend (location and bio are optional)
      await register({
        full_name: form.full_name,
        email: form.email,
        password: form.password,
        location: form.location || undefined,
        bio: form.bio || undefined,
      });
      navigate('/skills'); // Redirect to skills page on success
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    // Full-page centered layout with light blue background
    <div className="min-h-screen bg-blue-50 flex items-center justify-center py-12 px-4">
      {/* White card container for the registration form */}
      <div className="max-w-md w-full bg-white rounded-lg shadow-md p-8">
        <h2 className="text-2xl font-bold text-center text-gray-900 mb-6">
          Create your account
        </h2>

        {/* Conditionally render error banner if registration fails */}
        {error && (
          <div className="bg-red-50 text-red-700 px-4 py-3 rounded mb-4 text-sm">
            {error}
          </div>
        )}

        {/* Registration form — collects user details with validation */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Full Name — required field */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
            <input
              type="text"
              name="full_name"
              value={form.full_name}
              onChange={handleChange}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="John Doe"
            />
          </div>

          {/* Email — required, must be a valid email address */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="john@example.com"
            />
          </div>

          {/* Password — required, minimum 6 characters */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password *</label>
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="At least 6 characters"
            />
          </div>

          {/* Confirm Password — must match the password field above */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Confirm Password *</label>
            <input
              type="password"
              name="confirmPassword"
              value={form.confirmPassword}
              onChange={handleChange}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="Repeat password"
            />
          </div>

          {/* Location — optional field for user's city/country */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
            <input
              type="text"
              name="location"
              value={form.location}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="e.g. Hyderabad, India"
            />
          </div>

          {/* Bio — optional short description about the user */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Bio</label>
            <textarea
              name="bio"
              value={form.bio}
              onChange={handleChange}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
              placeholder="Tell others about yourself..."
            />
          </div>

          {/* Submit button — disabled while registration request is in progress */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 text-white py-2 rounded-lg font-medium hover:bg-indigo-700 transition disabled:opacity-50"
          >
            {loading ? 'Creating account...' : 'Sign Up'}
          </button>
        </form>

        {/* Link to login page for users who already have an account */}
        <p className="mt-4 text-center text-sm text-gray-600">
          Already have an account?{' '}
          <Link to="/login" className="text-indigo-600 hover:underline font-medium">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
