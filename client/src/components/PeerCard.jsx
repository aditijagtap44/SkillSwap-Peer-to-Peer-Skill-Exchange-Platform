// React Router Link for navigation to profile and chat pages
import { Link } from 'react-router-dom';
// Heroicons for location, star rating, chat, and clock icons
import { HiMapPin, HiStar, HiChatBubbleLeft, HiClock } from 'react-icons/hi2';

/**
 * PeerCard — displays a matched or recommended peer in a card layout.
 * Shows the user's avatar, name, location, bio, match type, match score,
 * matching skills, credibility score, and a contextual action button
 * (Connect, Request Sent, or Chat depending on connection status).
 *
 * @param {object} user - The peer's profile data (name, avatar, location, bio, credibility_score)
 * @param {string} matchType - Type of match: MUTUAL, THEY_HELP_ME, or I_HELP_THEM
 * @param {number} score - Match percentage (0-100)
 * @param {object} matchingSkills - Object with theyTeachYou and youTeachThem arrays
 * @param {function} onConnect - Callback to send a connection request
 * @param {string} connectionStatus - Current connection status: 'accepted', 'pending', or undefined
 */
export default function PeerCard({ user, matchType, score, matchingSkills, onConnect, connectionStatus }) {
  // Color mapping for match type badges
  const matchColors = {
    MUTUAL: 'bg-green-500',       // Both can help each other
    THEY_HELP_ME: 'bg-blue-500',  // They have skills I want to learn
    I_HELP_THEM: 'bg-yellow-500', // I have skills they want to learn
  };

  // Human-readable labels for match types
  const matchLabels = {
    MUTUAL: 'Mutual Match',
    THEY_HELP_ME: 'Can Help You',
    I_HELP_THEM: 'You Can Help',
  };

  // Default avatar using initials when no photo is available
  const defaultAvatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(user.full_name || 'U')}&background=6366f1&color=fff&size=200&bold=true&font-size=0.4`;

  return (
    // Card container with hover shadow effect
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 hover:shadow-lg transition-all">
      {/* Header: avatar + name/location on left, match badge + score on right */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          {/* Peer avatar */}
          <img
            src={user.avatar_url || defaultAvatar}
            alt={user.full_name}
            className="w-12 h-12 rounded-full object-cover border-2 border-gray-100"
            onError={(e) => { e.target.src = defaultAvatar; }}
          />
          <div>
            {/* Peer name — links to their profile page */}
            <Link to={`/profile/${user._id}`} className="text-lg font-bold text-gray-900 hover:text-indigo-600 transition">
              {user.full_name}
            </Link>
            {/* Location with pin icon */}
            {user.location && (
              <p className="text-sm text-gray-500 flex items-center gap-0.5">
                <HiMapPin className="w-3.5 h-3.5 text-gray-400" /> {user.location}
              </p>
            )}
          </div>
        </div>
        {/* Match type badge and percentage score */}
        <div className="text-right">
          <span className={`inline-block px-2.5 py-0.5 rounded-full text-white text-xs font-semibold ${matchColors[matchType]}`}>
            {matchLabels[matchType]}
          </span>
          {score > 0 && <p className="text-2xl font-extrabold text-indigo-600 mt-1">{score}%</p>}
        </div>
      </div>

      {/* Bio excerpt — truncated to 2 lines */}
      {user.bio && (
        <p className="text-sm text-gray-600 mb-3 line-clamp-2">{user.bio}</p>
      )}

      {/* Skills the peer can teach the current user */}
      {matchingSkills?.theyTeachYou?.length > 0 && (
        <div className="mb-2">
          <span className="text-xs text-gray-500">Can teach you: </span>
          {matchingSkills.theyTeachYou.map((s, i) => (
            <span key={i} className="inline-block bg-green-100 text-green-700 text-xs px-2 py-0.5 rounded-full mr-1 mb-1">
              {s.name}
            </span>
          ))}
        </div>
      )}

      {/* Skills the peer wants to learn from the current user */}
      {matchingSkills?.youTeachThem?.length > 0 && (
        <div className="mb-3">
          <span className="text-xs text-gray-500">Wants to learn: </span>
          {matchingSkills.youTeachThem.map((s, i) => (
            <span key={i} className="inline-block bg-blue-100 text-blue-700 text-xs px-2 py-0.5 rounded-full mr-1 mb-1">
              {s.name}
            </span>
          ))}
        </div>
      )}

      {/* Footer: credibility score + action button (Connect / Pending / Chat) */}
      <div className="flex items-center justify-between pt-3 border-t border-gray-100">
        {/* Credibility score with star icon */}
        <span className="text-sm text-gray-500 flex items-center gap-1">
          <HiStar className="w-4 h-4 text-yellow-400" /> {user.credibility_score?.toFixed(1) || '0.0'}
        </span>
        {/* Contextual action button based on connection status */}
        {connectionStatus === 'accepted' ? (
          // Already connected — show Chat button linking to chat page
          <Link
            to={`/chat?peer=${user._id}`}
            className="bg-green-500 text-white px-4 py-1.5 rounded-lg text-sm font-semibold hover:bg-green-600 transition flex items-center gap-1.5"
          >
            <HiChatBubbleLeft className="w-4 h-4" /> Connected · Chat
          </Link>
        ) : connectionStatus === 'pending' ? (
          // Request already sent — show pending indicator
          <span className="bg-yellow-100 text-yellow-700 px-4 py-1.5 rounded-lg text-sm font-semibold flex items-center gap-1.5">
            <HiClock className="w-4 h-4" /> Request Sent
          </span>
        ) : (
          // Not connected — show Connect button to send request
          <button
            onClick={() => onConnect?.(user._id)}
            className="bg-indigo-600 text-white px-4 py-1.5 rounded-lg text-sm font-semibold hover:bg-indigo-700 transition"
          >
            Connect
          </button>
        )}
      </div>
    </div>
  );
}
