// React hook for managing form state
import { useState } from 'react';
// StarRating component for interactive rating input
import StarRating from './StarRating';
// API service for submitting feedback to the backend
import api from '../../services/api';

/**
 * FeedbackForm — modal overlay for submitting a rating and optional comment
 * after completing a skill session. Displays the skill name, an interactive
 * star rating selector, a text area for comments, and submit/cancel buttons.
 * On successful submission, refreshes the parent's session list via onSubmitted.
 *
 * @param {object} session - The completed session being rated (includes skill info)
 * @param {string} peerId - The ID of the peer being rated
 * @param {function} onClose - Callback to close the modal
 * @param {function} onSubmitted - Callback after successful feedback submission
 */
export default function FeedbackForm({ session, peerId, onClose, onSubmitted }) {
  // Rating value (1-5 stars, 0 means not yet selected)
  const [rating, setRating] = useState(0);
  // Optional text comment about the session
  const [comment, setComment] = useState('');
  // Submit loading state
  const [loading, setLoading] = useState(false);
  // Error message from submission failure or validation
  const [error, setError] = useState('');

  /**
   * handleSubmit — validates that a rating is selected, then sends
   * the feedback data (session_id, to_user, rating, comment) to the backend.
   * Calls onSubmitted and onClose on success.
   */
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (rating === 0) {
      setError('Please select a rating.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await api.post('/feedback', {
        session_id: session._id,
        to_user: peerId,
        rating,
        comment,
      });
      onSubmitted?.();
      onClose?.();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit feedback.');
    } finally {
      setLoading(false);
    }
  };

  return (
    // Full-screen overlay with centered modal card
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-1">Rate Your Session</h3>
        <p className="text-sm text-gray-500 mb-4">
          How was your session for{' '}
          <span className="font-semibold text-indigo-600">
            {session?.skill_id?.name || 'this skill'}
          </span>
          ?
        </p>

        {error && (
          <div className="bg-red-50 text-red-700 px-3 py-2 rounded-lg text-sm mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="text-center py-2">
            <StarRating value={rating} onChange={setRating} size={8} />
            <p className="text-sm text-gray-500 mt-2">
              {rating === 0 && 'Tap a star to rate'}
              {rating === 1 && 'Poor'}
              {rating === 2 && 'Fair'}
              {rating === 3 && 'Good'}
              {rating === 4 && 'Very Good'}
              {rating === 5 && 'Excellent!'}
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Comment (optional)
            </label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share your experience..."
              rows={3}
              maxLength={500}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none text-sm"
            />
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={loading || rating === 0}
              className="flex-1 bg-indigo-600 text-white py-2.5 rounded-lg font-semibold hover:bg-indigo-700 transition disabled:opacity-50"
            >
              {loading ? 'Submitting...' : 'Submit Feedback'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 border border-gray-300 text-gray-600 rounded-lg hover:bg-gray-50 transition text-sm"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
