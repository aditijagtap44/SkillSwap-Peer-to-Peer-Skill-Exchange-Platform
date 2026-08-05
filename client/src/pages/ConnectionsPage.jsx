// React hooks for state management and side effects
import { useState, useEffect } from 'react';
// React Router Link for client-side navigation
import { Link } from 'react-router-dom';
// API service for authenticated HTTP requests
import api from '../services/api';
// PeerCard component for displaying matched/recommended users
import PeerCard from '../components/PeerCard';
// Heroicons for tab icons and visual indicators
import { HiSparkles, HiEnvelope, HiPaperAirplane, HiUserGroup, HiMapPin, HiStar, HiChatBubbleLeft, HiClock } from 'react-icons/hi2';

/**
 * ConnectionsPage \u2014 central hub for managing the user's peer network.
 * Displays four tabs:
 *   1. Recommended \u2014 AI-suggested peers based on skill matching
 *   2. Pending \u2014 incoming connection requests awaiting acceptance
 *   3. Sent \u2014 outgoing connection requests still pending
 *   4. Connected \u2014 accepted connections with chat access
 */
export default function ConnectionsPage() {
  // Recommended peers from the recommendation engine
  const [recommendations, setRecommendations] = useState([]);
  // Connection lists grouped by status: pending, sent, accepted
  const [connections, setConnections] = useState({ pending: [], sent: [], accepted: [] });
  // Currently active tab (recommended, pending, sent, accepted)
  const [activeTab, setActiveTab] = useState('recommended');
  // UI state
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Fetch data on initial mount
  useEffect(() => {
    fetchData();
  }, []);

  /**
   * fetchData \u2014 loads both recommendations and connections in parallel.
   * This is called on mount and after any connection action (accept/decline/connect).
   */
  const fetchData = async () => {
    try {
      setLoading(true);
      const [recRes, connRes] = await Promise.all([
        api.get('/recommendations'), // Get AI-recommended peers
        api.get('/connections'),      // Get all connection lists
      ]);
      setRecommendations(recRes.data.results || []);
      setConnections(connRes.data);
    } catch {
      setError('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  /**
   * handleConnect \u2014 sends a connection request to a recommended user.
   * Removes the user from recommendations and refreshes all connection data.
   */
  const handleConnect = async (userId) => {
    try {
      await api.post('/connections/request', { responder_id: userId });
      // Optimistically remove from recommendations list
      setRecommendations(recommendations.filter((r) => r.user._id !== userId));
      fetchData(); // Refresh to show updated sent requests
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to send request');
    }
  };

  /**
   * handleAccept \u2014 accepts an incoming connection request.
   * The connection moves from 'pending' to 'accepted' status.
   */
  const handleAccept = async (connectionId) => {
    try {
      await api.put(`/connections/${connectionId}/accept`);
      fetchData(); // Refresh all connection lists
    } catch {
      alert('Failed to accept');
    }
  };

  /**
   * handleDecline \u2014 declines an incoming connection request.
   * The connection is removed from the pending list.
   */
  const handleDecline = async (connectionId) => {
    try {
      await api.put(`/connections/${connectionId}/decline`);
      fetchData(); // Refresh all connection lists
    } catch {
      alert('Failed to decline');
    }
  };

  // Tab configuration \u2014 defines the four tabs with labels, counts, and icons
  const tabs = [
    { id: 'recommended', label: 'Recommended', count: recommendations.length, icon: <HiSparkles className="w-4 h-4 inline" /> },
    { id: 'pending', label: 'Pending', count: connections.pending?.length || 0, icon: <HiEnvelope className="w-4 h-4 inline" /> },
    { id: 'sent', label: 'Sent', count: connections.sent?.length || 0, icon: <HiPaperAirplane className="w-4 h-4 inline" /> },
    { id: 'accepted', label: 'Connected', count: connections.accepted?.length || 0, icon: <HiUserGroup className="w-4 h-4 inline" /> },
  ];

  // Show loading indicator while fetching data
  if (loading) return <div className="text-center py-12 text-gray-500">Loading...</div>;

  // Helper function to generate a default avatar URL using initials
  const defaultAvatar = (name) =>
    `https://ui-avatars.com/api/?name=${encodeURIComponent(name || 'U')}&background=6366f1&color=fff&size=200&bold=true&font-size=0.4`;

  return (
    // Page container
    <div className="max-w-6xl mx-auto py-8 px-4">
      {/* Page heading */}
      <h1 className="text-3xl font-extrabold text-gray-900 mb-1">Connections</h1>
      <p className="text-gray-500 mb-6">Manage your peer network</p>

      {/* Error banner */}
      {error && <div className="bg-red-50 text-red-700 px-4 py-3 rounded-lg mb-4 text-sm">{error}</div>}

      {/* ── Tab Navigation ── pill-style tab bar with count badges */}
      <div className="flex gap-1 bg-gray-100 rounded-xl p-1.5 mb-8">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all ${
              activeTab === tab.id
                ? 'bg-white text-indigo-600 shadow-md'
                : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
            }`}
          >
            <span className="mr-1.5">{tab.icon}</span>
            {tab.label}
            {tab.count > 0 && (
              <span className={`ml-2 text-xs px-2 py-0.5 rounded-full ${
                activeTab === tab.id ? 'bg-indigo-100 text-indigo-700' : 'bg-gray-200 text-gray-600'
              }`}>
                {tab.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* ── Recommended Tab ── shows AI-matched peers with connect buttons */}
      {activeTab === 'recommended' && (
        <div>
          {recommendations.length > 0 ? (
            <div className="grid md:grid-cols-2 gap-4">
              {recommendations.map((rec) => (
                <PeerCard
                  key={rec.user._id}
                  user={rec.user}
                  matchType={rec.matchType}
                  score={rec.score}
                  matchingSkills={rec.matchingSkills}
                  onConnect={handleConnect}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-16 text-gray-400">
              <HiSparkles className="text-5xl mb-3 text-gray-300" />
              <p className="text-lg font-medium">No recommendations yet</p>
              <p className="text-sm mt-1">Add more skills to get better matches!</p>
            </div>
          )}
        </div>
      )}

      {/* ── Pending Tab ── incoming connection requests with accept/decline buttons */}
      {activeTab === 'pending' && (
        <div>
          {connections.pending?.length > 0 ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {connections.pending.map((conn) => (
                <div key={conn._id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow">
                  <div className="h-20 bg-gradient-to-r from-yellow-400 to-orange-400" />
                  <div className="text-center -mt-8 relative z-10">
                    <img
                      src={conn.requester_id?.avatar_url || defaultAvatar(conn.requester_id?.full_name)}
                      alt={conn.requester_id?.full_name}
                      className="w-16 h-16 rounded-full border-3 border-white shadow-md mx-auto object-cover bg-white"
                      onError={(e) => { e.target.src = defaultAvatar(conn.requester_id?.full_name); }}
                    />
                  </div>
                  <div className="p-5 text-center">
                    <Link to={`/profile/${conn.requester_id?._id}`} className="block">
                      <h3 className="font-bold text-gray-900 hover:text-indigo-600 transition">{conn.requester_id?.full_name}</h3>
                    </Link>
                    <p className="text-sm text-gray-500 mt-0.5">{conn.requester_id?.location || 'No location'}</p>
                    {conn.requester_id?.bio && (
                      <p className="text-xs text-gray-400 mt-2 line-clamp-2">{conn.requester_id.bio}</p>
                    )}
                    <div className="flex gap-2 mt-4">
                      <button
                        onClick={() => handleAccept(conn._id)}
                        className="flex-1 bg-green-500 text-white px-3 py-2 rounded-lg text-sm font-semibold hover:bg-green-600 transition"
                      >
                        Accept
                      </button>
                      <button
                        onClick={() => handleDecline(conn._id)}
                        className="flex-1 bg-gray-100 text-gray-600 px-3 py-2 rounded-lg text-sm font-semibold hover:bg-gray-200 transition"
                      >
                        Decline
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-16 text-gray-400">
              <HiEnvelope className="text-5xl mb-3 text-gray-300" />
              <p className="text-lg font-medium">No pending requests</p>
            </div>
          )}
        </div>
      )}

      {/* ── Sent Tab ── outgoing requests that are still awaiting response */}
      {activeTab === 'sent' && (
        <div>
          {connections.sent?.length > 0 ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {connections.sent.map((conn) => (
                <div key={conn._id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow">
                  <div className="h-20 bg-gradient-to-r from-blue-400 to-indigo-500" />
                  <div className="text-center -mt-8 relative z-10">
                    <img
                      src={conn.responder_id?.avatar_url || defaultAvatar(conn.responder_id?.full_name)}
                      alt={conn.responder_id?.full_name}
                      className="w-16 h-16 rounded-full border-3 border-white shadow-md mx-auto object-cover bg-white"
                      onError={(e) => { e.target.src = defaultAvatar(conn.responder_id?.full_name); }}
                    />
                  </div>
                  <div className="p-5 text-center">
                    <Link to={`/profile/${conn.responder_id?._id}`} className="block">
                      <h3 className="font-bold text-gray-900 hover:text-indigo-600 transition">{conn.responder_id?.full_name}</h3>
                    </Link>
                    <p className="text-sm text-gray-500 mt-0.5">{conn.responder_id?.location || 'No location'}</p>
                    <span className="inline-block mt-3 bg-yellow-100 text-yellow-700 text-xs font-semibold px-3 py-1 rounded-full">
                      <HiClock className="w-3.5 h-3.5 inline" /> Pending
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-16 text-gray-400">
              <HiPaperAirplane className="text-5xl mb-3 text-gray-300" />
              <p className="text-lg font-medium">No sent requests</p>
            </div>
          )}
        </div>
      )}

      {/* ── Accepted Tab ── established connections with profile cards and chat links */}
      {activeTab === 'accepted' && (
        <div>
          {connections.accepted?.length > 0 ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {connections.accepted.map((conn) => {
                const peer = conn.peer;
                return (
                  <div key={conn._id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-lg transition-all group">
                    {/* Mini banner */}
                    <div className="h-24 relative overflow-hidden">
                      <img
                        src={peer?.banner_url || 'https://images.unsplash.com/photo-1614850523459-c2f4c699c52e?w=400&h=100&fit=crop'}
                        alt="Banner"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1614850523459-c2f4c699c52e?w=400&h=100&fit=crop'; }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
                    </div>
                    <div className="text-center -mt-10 relative z-10">
                      <img
                        src={peer?.avatar_url || defaultAvatar(peer?.full_name)}
                        alt={peer?.full_name}
                        className="w-20 h-20 rounded-full border-4 border-white shadow-lg mx-auto object-cover bg-white"
                        onError={(e) => { e.target.src = defaultAvatar(peer?.full_name); }}
                      />
                    </div>
                    <div className="p-5 text-center">
                      <Link to={`/profile/${peer?._id}`} className="block">
                        <h3 className="text-lg font-bold text-gray-900 hover:text-indigo-600 transition">{peer?.full_name}</h3>
                      </Link>
                      <p className="text-sm text-gray-500 mt-0.5 flex items-center justify-center gap-1">
                        {peer?.location ? <><HiMapPin className="w-3.5 h-3.5" /> {peer.location}</> : 'No location'}
                      </p>
                      {peer?.bio && (
                        <p className="text-xs text-gray-400 mt-2 line-clamp-2">{peer.bio}</p>
                      )}
                      <div className="flex items-center justify-center gap-1 mt-3">
                        <HiStar className="w-4 h-4 text-yellow-400" />
                        <span className="text-sm font-semibold text-gray-600">
                          {peer?.credibility_score?.toFixed(1) || '0.0'}
                        </span>
                      </div>
                      <div className="flex gap-2 mt-4">
                        <Link
                          to={`/chat?peer=${peer?._id}`}
                          className="flex-1 bg-indigo-600 text-white px-3 py-2 rounded-lg text-sm font-semibold hover:bg-indigo-700 transition text-center"
                        >
                          <HiChatBubbleLeft className="w-4 h-4 inline" /> Chat
                        </Link>
                        <Link
                          to={`/profile/${peer?._id}`}
                          className="flex-1 bg-gray-100 text-gray-700 px-3 py-2 rounded-lg text-sm font-semibold hover:bg-gray-200 transition text-center"
                        >
                          View Profile
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-16 text-gray-400">
              <HiUserGroup className="text-5xl mb-3 text-gray-300" />
              <p className="text-lg font-medium">No connections yet</p>
              <p className="text-sm mt-1">Start connecting with peers!</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
