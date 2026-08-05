// React hooks for state management and side effects
import { useState, useEffect } from 'react';
// useNavigate for programmatic redirect (e.g., on auth failure)
import { useNavigate } from 'react-router-dom';
// Axios is used directly here (not the shared api instance) because admin
// uses a separate token stored as 'adminToken' in localStorage
import axios from 'axios';

/**
 * AdminDashboard — protected admin panel for managing users.
 * Features:
 *  - Displays all registered users in a searchable table
 *  - Allows admins to reset any user's password
 *  - Uses a dark theme (gray-900) consistent with the admin login page
 *  - Authenticates using a separate admin JWT token
 * Note: Uses its own axios instance with adminToken interceptor,
 * separate from the regular user auth flow.
 */
export default function AdminDashboard() {
  const navigate = useNavigate();
  // List of all registered users
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  // ID of the user currently being edited (password reset)
  const [editingId, setEditingId] = useState(null);
  const [newPassword, setNewPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  // Search filter for users table
  const [search, setSearch] = useState('');

  /**
   * adminApi — separate Axios instance for admin requests.
   * Uses the adminToken from localStorage instead of the regular user token.
   * This ensures admin and user authentication are completely isolated.
   */
  const adminApi = axios.create({ baseURL: '/api' });
  adminApi.interceptors.request.use((config) => {
    const token = localStorage.getItem('adminToken');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  });

  /**
   * useEffect — on mount, verifies admin authentication by checking
   * for the adminToken. If missing, redirects to admin login.
   * Otherwise, fetches the user list.
   */
  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    if (!token) {
      navigate('/admin'); // Redirect to admin login if no token
      return;
    }
    fetchUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navigate]);

  /**
   * fetchUsers — loads all registered users from the admin API.
   * Handles 401/403 errors by clearing the admin token and redirecting.
   */
  const fetchUsers = async () => {
    try {
      setLoading(true);
      const { data } = await adminApi.get('/admin/users');
      setUsers(data);
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        localStorage.removeItem('adminToken');
        navigate('/admin');
      } else {
        setError('Failed to load users.');
      }
    } finally {
      setLoading(false);
    }
  };

  /**
   * handlePasswordUpdate — resets a user's password to the new value.
   * Validates minimum length before sending the request.
   */
  const handlePasswordUpdate = async (userId) => {
    if (!newPassword || newPassword.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setSaving(true);
    setError('');
    setSuccessMsg('');
    try {
      const { data } = await adminApi.put(`/admin/users/${userId}/password`, {
        password: newPassword,
      });
      setSuccessMsg(data.message);
      setEditingId(null);
      setNewPassword('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update password.');
    } finally {
      setSaving(false);
    }
  };

  /**
   * handleLogout — clears the admin token and redirects to admin login.
   */
  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    navigate('/admin');
  };

  // Filter users by name or email based on search input
  const filteredUsers = users.filter(
    (u) =>
      u.full_name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <p className="text-gray-400 text-lg">Loading users...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Header */}
      <div className="bg-gray-800 border-b border-gray-700 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-red-600 rounded-full flex items-center justify-center">
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <h1 className="text-xl font-bold">Admin Dashboard</h1>
          <span className="bg-red-600/20 text-red-400 text-xs px-2 py-1 rounded-full border border-red-700">
            {users.length} users
          </span>
        </div>
        <button
          onClick={handleLogout}
          className="bg-gray-700 hover:bg-gray-600 text-gray-300 px-4 py-2 rounded-lg text-sm transition"
        >
          Logout
        </button>
      </div>

      <div className="max-w-6xl mx-auto p-6">
        {/* Messages */}
        {error && (
          <div className="bg-red-900/50 text-red-300 px-4 py-3 rounded mb-4 text-sm border border-red-700 flex items-center justify-between">
            {error}
            <button onClick={() => setError('')} className="text-red-400 hover:text-red-200">✕</button>
          </div>
        )}
        {successMsg && (
          <div className="bg-green-900/50 text-green-300 px-4 py-3 rounded mb-4 text-sm border border-green-700 flex items-center justify-between">
            {successMsg}
            <button onClick={() => setSuccessMsg('')} className="text-green-400 hover:text-green-200">✕</button>
          </div>
        )}

        {/* Search */}
        <div className="mb-4">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or email..."
            className="w-full md:w-96 px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-red-500"
          />
        </div>

        {/* Users Table */}
        <div className="bg-gray-800 rounded-lg border border-gray-700 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-gray-750 border-b border-gray-700">
                  <th className="px-4 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">#</th>
                  <th className="px-4 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">User</th>
                  <th className="px-4 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">Email</th>
                  <th className="px-4 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">Location</th>
                  <th className="px-4 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">Score</th>
                  <th className="px-4 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">Joined</th>
                  <th className="px-4 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">Password</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-700">
                {filteredUsers.map((user, idx) => (
                  <tr key={user._id} className="hover:bg-gray-750/50 transition">
                    <td className="px-4 py-3 text-sm text-gray-400">{idx + 1}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {user.avatar_url ? (
                          <img
                            src={user.avatar_url}
                            alt={user.full_name}
                            className="w-8 h-8 rounded-full object-cover"
                          />
                        ) : (
                          <div className="w-8 h-8 bg-gray-600 rounded-full flex items-center justify-center text-sm font-bold text-gray-300">
                            {user.full_name.charAt(0).toUpperCase()}
                          </div>
                        )}
                        <span className="text-sm font-medium text-white">{user.full_name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-300">{user.email}</td>
                    <td className="px-4 py-3 text-sm text-gray-400">{user.location || '—'}</td>
                    <td className="px-4 py-3 text-sm text-gray-300">{user.credibility_score}</td>
                    <td className="px-4 py-3 text-sm text-gray-400">
                      {new Date(user.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3">
                      {editingId === user._id ? (
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            placeholder="New password"
                            className="w-32 px-2 py-1 bg-gray-700 border border-gray-600 rounded text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-red-500"
                            autoFocus
                          />
                          <button
                            onClick={() => handlePasswordUpdate(user._id)}
                            disabled={saving}
                            className="px-2 py-1 bg-green-600 hover:bg-green-700 text-white text-xs rounded transition disabled:opacity-50"
                          >
                            {saving ? '...' : 'Save'}
                          </button>
                          <button
                            onClick={() => { setEditingId(null); setNewPassword(''); }}
                            className="px-2 py-1 bg-gray-600 hover:bg-gray-500 text-gray-300 text-xs rounded transition"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => { setEditingId(user._id); setNewPassword(''); setError(''); setSuccessMsg(''); }}
                          className="px-3 py-1 bg-red-600/20 hover:bg-red-600/40 text-red-400 text-xs rounded border border-red-700 transition"
                        >
                          Reset Password
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredUsers.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              No users found.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
