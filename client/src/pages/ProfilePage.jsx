// React hooks for state management and side effects
import { useState, useEffect } from 'react';
// useParams extracts dynamic route parameters (e.g., user ID from URL)
import { useParams } from 'react-router-dom';
// Auth context to check if the viewer is the profile owner
import { useAuth } from '../context/AuthContext';
// API service for authenticated HTTP requests
import api from '../services/api';
// SkillChip \u2014 displays a skill tag with proficiency badge
import SkillChip from '../components/SkillChip';
// StarRating \u2014 interactive or display-only star rating component
import StarRating from '../components/placeholders/StarRating';
// Heroicons for location pin, star, academic cap, book, and chat icons
import { HiMapPin, HiStar, HiAcademicCap, HiBookOpen, HiChatBubbleBottomCenter } from 'react-icons/hi2';

/**
 * ProfilePage \u2014 displays a user's public profile including:
 *  - Banner image and avatar
 *  - Name, location, bio, and credibility score
 *  - Stats bar (connections, teaching, learning counts)
 *  - Skills grouped by teach/learn direction
 *  - Reviews and ratings from other users
 *  - Edit form (visible only to the profile owner)
 */
export default function ProfilePage() {
  // Extract user ID from URL params (e.g., /profile/:id)
  const { id } = useParams();
  // Get current logged-in user and updateUser function from auth context
  const { user: currentUser, updateUser } = useAuth();

  // \u2500\u2500 Component State \u2500\u2500
  const [profile, setProfile] = useState(null);           // Profile data for the viewed user
  const [skills, setSkills] = useState([]);                // User's skills (teach + learn)
  const [connectionCount, setConnectionCount] = useState(0); // Number of accepted connections
  const [reviews, setReviews] = useState({ feedback: [], averageRating: 0, totalReviews: 0 }); // Reviews data
  const [editing, setEditing] = useState(false);           // Whether edit mode is active
  const [form, setForm] = useState({ full_name: '', bio: '', location: '', avatar_url: '', banner_url: '' }); // Edit form state
  const [loading, setLoading] = useState(true);            // Initial loading state
  const [error, setError] = useState('');                  // Error message

  // Check if the current user is viewing their own profile
  const isOwner = currentUser && id === currentUser._id;

  /**
   * useEffect — fetches all profile data when the component mounts or
   * when the profile ID changes. Loads profile info, skills, connections,
   * and reviews in parallel for efficiency.
   */
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        // Fetch all profile data in parallel for faster loading
        const [profileRes, skillsRes, connRes, reviewsRes] = await Promise.all([
          api.get(`/users/${id}`),                // User profile details
          api.get(`/skills/users/${id}/skills`),   // User's skills
          api.get('/connections'),                  // Connection count
          api.get(`/feedback/user/${id}`),          // Reviews and ratings
        ]);
        setProfile(profileRes.data);
        setSkills(skillsRes.data);
        setConnectionCount(connRes.data.accepted?.length || 0);
        setReviews(reviewsRes.data);
        // Pre-fill edit form if the visitor is the profile owner
        if (isOwner) {
          setForm({
            full_name: profileRes.data.full_name,
            bio: profileRes.data.bio || '',
            location: profileRes.data.location || '',
            avatar_url: profileRes.data.avatar_url || '',
            banner_url: profileRes.data.banner_url || '',
          });
        }
      } catch {
        setError('Failed to load profile');
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [id, isOwner]);

  /**
   * handleUpdate \u2014 submits the edit form to update the user's profile.
   * Updates both the profile display and the auth context with new data.
   */
  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      const res = await api.put('/users/me', form);
      setProfile(res.data.user);    // Update profile state
      updateUser(res.data.user);    // Sync with auth context
      setEditing(false);            // Exit edit mode
    } catch {
      setError('Failed to update profile');
    }
  };

  // Separate skills into teaching and learning categories
  const teachSkills = skills.filter((s) => s.direction === 'teach');
  const learnSkills = skills.filter((s) => s.direction === 'learn');

  // Default images for banner and avatar when none are provided
  const defaultBanner = 'https://images.unsplash.com/photo-1614850523459-c2f4c699c52e?w=800&h=200&fit=crop';
  const defaultAvatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(profile?.full_name || 'U')}&background=6366f1&color=fff&size=200&bold=true&font-size=0.4`;

  // Loading and error states
  if (loading) return <div className="text-center py-12 text-gray-500">Loading profile...</div>;
  if (error) return <div className="text-center py-12 text-red-500">{error}</div>;
  if (!profile) return null;

  return (
    // Profile page container
    <div className="max-w-4xl mx-auto py-8 px-4">
      <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
        {/* ── Banner Image ── full-width cover photo with gradient overlay */}
        {/* Banner */}
        <div className="relative h-48 md:h-56">
          <img
            src={profile.banner_url || defaultBanner}
            alt="Banner"
            className="w-full h-full object-cover"
            onError={(e) => { e.target.src = defaultBanner; }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
        </div>

        {/* ── Avatar + Header Section ──
            Avatar overlaps the banner by using negative margin.
            Shows name, location, and edit button for profile owners. */}
        {/* Avatar + Header */}
        <div className="relative px-6 md:px-8 pb-6">
          {/* Avatar — overlaps banner */}
          <div className="-mt-16 md:-mt-20 mb-4">
            <img
              src={profile.avatar_url || defaultAvatar}
              alt={profile.full_name}
              className="w-28 h-28 md:w-36 md:h-36 rounded-full border-4 border-white shadow-lg object-cover bg-white"
              onError={(e) => { e.target.src = defaultAvatar; }}
            />
          </div>

          {/* Name + Location — fully below banner */}
          <div className="flex flex-col md:flex-row md:items-start md:justify-between">
            <div>
              <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900 tracking-tight">
                {profile.full_name}
              </h1>
              {profile.location && (
                <p className="text-gray-500 flex items-center gap-1 mt-1">
                  <HiMapPin className="w-4 h-4 text-gray-400" /> {profile.location}
                </p>
              )}
            </div>

            <div className="flex items-center gap-4 mt-4 md:mt-0">
              {isOwner && !editing && (
                <button
                  onClick={() => setEditing(true)}
                  className="bg-indigo-600 text-white px-5 py-2 rounded-full text-sm font-semibold hover:bg-indigo-700 transition shadow-md"
                >
                  Edit Profile
                </button>
              )}
            </div>
          </div>

          {/* ── Stats Bar ── displays counts for connections, teaching, learning, and credibility score */}
          {/* Stats Bar */}
          <div className="flex items-center gap-6 mt-5 py-4 px-5 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl">
            <div className="text-center">
              <p className="text-2xl font-bold text-indigo-600">{connectionCount}</p>
              <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">Connections</p>
            </div>
            <div className="w-px h-10 bg-gray-200" />
            <div className="text-center">
              <p className="text-2xl font-bold text-green-600">{teachSkills.length}</p>
              <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">Teaching</p>
            </div>
            <div className="w-px h-10 bg-gray-200" />
            <div className="text-center">
              <p className="text-2xl font-bold text-blue-600">{learnSkills.length}</p>
              <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">Learning</p>
            </div>
            <div className="w-px h-10 bg-gray-200" />
            <div className="text-center">
              <p className="text-2xl font-bold text-yellow-500 flex items-center justify-center gap-1"><HiStar className="w-6 h-6" /> {profile.credibility_score?.toFixed(1) || '0.0'}</p>
              <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">Credibility</p>
            </div>
          </div>

          {/* ── Edit Form ── only visible to the profile owner when editing is enabled.
              Allows updating name, location, avatar URL, banner URL, and bio. */}
          {/* Edit Form */}
          {editing && (
            <form onSubmit={handleUpdate} className="mt-6 bg-gray-50 rounded-xl p-6 space-y-4 border border-gray-100">
              <h3 className="font-bold text-gray-700 text-lg mb-2">Edit Profile</h3>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1 uppercase">Full Name</label>
                  <input
                    type="text"
                    value={form.full_name}
                    onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition"
                    placeholder="Full Name"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1 uppercase">Location</label>
                  <input
                    type="text"
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition"
                    placeholder="City, Country"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1 uppercase">Avatar URL</label>
                <input
                  type="url"
                  value={form.avatar_url}
                  onChange={(e) => setForm({ ...form, avatar_url: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition"
                  placeholder="https://example.com/photo.jpg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1 uppercase">Banner URL</label>
                <input
                  type="url"
                  value={form.banner_url}
                  onChange={(e) => setForm({ ...form, banner_url: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition"
                  placeholder="https://example.com/banner.jpg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1 uppercase">Bio</label>
                <textarea
                  value={form.bio}
                  onChange={(e) => setForm({ ...form, bio: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-lg resize-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition"
                  rows={3}
                  placeholder="Tell others about yourself..."
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="submit" className="bg-indigo-600 text-white px-6 py-2 rounded-lg text-sm font-semibold hover:bg-indigo-700 transition">
                  Save Changes
                </button>
                <button type="button" onClick={() => setEditing(false)} className="text-gray-500 px-4 py-2 text-sm border border-gray-200 rounded-lg hover:bg-gray-100 transition">
                  Cancel
                </button>
              </div>
            </form>
          )}

          {/* ── Bio Section ── shown when user has a bio and is not in edit mode */}
          {/* Bio */}
          {profile.bio && !editing && (
            <div className="mt-6 bg-white rounded-xl border border-gray-100 p-5">
              <h3 className="text-sm font-bold text-gray-700 uppercase tracking-wider mb-2">About</h3>
              <p className="text-gray-600 leading-relaxed">{profile.bio}</p>
            </div>
          )}

          {/* ── Skills Section ── two-column grid showing teach skills (green)
              and learn skills (blue) with SkillChip components */}
          {/* Skills */}
          <div className="mt-6 grid md:grid-cols-2 gap-5">
            <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-5 border border-green-100">
              <h3 className="text-sm font-bold text-green-700 uppercase tracking-wider mb-3 flex items-center gap-2">
                <HiAcademicCap className="w-5 h-5" /> Can Teach ({teachSkills.length})
              </h3>
              <div className="flex flex-wrap gap-2">
                {teachSkills.length > 0 ? (
                  teachSkills.map((us) => (
                    <SkillChip
                      key={us._id}
                      name={us.skill_id?.name || 'Unknown'}
                      proficiency={us.proficiency}
                      direction="teach"
                    />
                  ))
                ) : (
                  <p className="text-sm text-gray-400 italic">No teaching skills added yet</p>
                )}
              </div>
            </div>

            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-5 border border-blue-100">
              <h3 className="text-sm font-bold text-blue-700 uppercase tracking-wider mb-3 flex items-center gap-2">
                <HiBookOpen className="w-5 h-5" /> Wants to Learn ({learnSkills.length})
              </h3>
              <div className="flex flex-wrap gap-2">
                {learnSkills.length > 0 ? (
                  learnSkills.map((us) => (
                    <SkillChip
                      key={us._id}
                      name={us.skill_id?.name || 'Unknown'}
                      proficiency={us.proficiency}
                      direction="learn"
                    />
                  ))
                ) : (
                  <p className="text-sm text-gray-400 italic">No learning skills added yet</p>
                )}
              </div>
            </div>
          </div>

          {/* Reviews Section */}
          <div className="mt-6">
            <div className="bg-white rounded-xl border border-gray-100 p-5">
              <h3 className="text-sm font-bold text-gray-700 uppercase tracking-wider mb-4 flex items-center gap-2">
                <HiChatBubbleBottomCenter className="w-5 h-5 text-yellow-500" />
                Reviews ({reviews.totalReviews})
                {reviews.totalReviews > 0 && (
                  <span className="text-yellow-500 font-normal text-xs flex items-center gap-1 ml-2">
                    <HiStar className="w-4 h-4" /> {reviews.averageRating} avg
                  </span>
                )}
              </h3>

              {reviews.feedback.length > 0 ? (
                <div className="space-y-4">
                  {reviews.feedback.map((fb) => (
                    <div key={fb._id} className="bg-gray-50 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <img
                            src={fb.from_user?.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(fb.from_user?.full_name || 'U')}&background=6366f1&color=fff&size=200`}
                            alt={fb.from_user?.full_name}
                            className="w-8 h-8 rounded-full object-cover"
                          />
                          <div>
                            <p className="text-sm font-semibold text-gray-800">{fb.from_user?.full_name}</p>
                            <p className="text-xs text-gray-400">
                              {fb.session_id?.skill_id?.name && (
                                <span className="text-indigo-500">{fb.session_id.skill_id.name}</span>
                              )}
                              {' · '}
                              {new Date(fb.created_at).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <StarRating value={fb.rating} size={4} />
                      </div>
                      {fb.comment && (
                        <p className="text-sm text-gray-600 ml-10">{fb.comment}</p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-400 italic text-center py-4">No reviews yet</p>
              )}
            </div>
          </div>

          {/* Footer */}
          <p className="text-xs text-gray-400 mt-8 text-center">
            Member since {new Date(profile.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>
      </div>
    </div>
  );
}
