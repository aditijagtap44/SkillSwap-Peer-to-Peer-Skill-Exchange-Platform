const Feedback = require('../models/Feedback');
const Session = require('../models/Session');
const User = require('../models/User');

/**
 * Calculates credibility score based on:
 *   - Average feedback rating (50%)
 *   - Session completion rate (30%)
 *   - Profile completeness (20%)
 *
 * Returns score on 0–5 scale and updates user document
 */
async function calculateCredibility(userId) {
  try {
    const user = await User.findById(userId);
    if (!user) return 0;

    // Factor 1: Average feedback rating (0-5)
    const feedbacks = await Feedback.find({ to_user: userId });
    const avgRating =
      feedbacks.length > 0
        ? feedbacks.reduce((sum, f) => sum + f.rating, 0) / feedbacks.length
        : 0;

    // Factor 2: Session completion rate (0-5)
    const totalSessions = await Session.countDocuments({
      $or: [{ participant_1: userId }, { participant_2: userId }],
      status: { $in: ['completed', 'cancelled'] },
    });
    const completedSessions = await Session.countDocuments({
      $or: [{ participant_1: userId }, { participant_2: userId }],
      status: 'completed',
    });
    const completionRate =
      totalSessions > 0 ? (completedSessions / totalSessions) * 5 : 0;

    // Factor 3: Profile completeness (0-5)
    let profileScore = 0;
    if (user.full_name) profileScore += 1;
    if (user.bio && user.bio.length > 10) profileScore += 1;
    if (user.location) profileScore += 1;
    if (user.avatar_url) profileScore += 1;
    if (user.banner_url) profileScore += 1;

    // Weighted calculation
    const credibilityScore =
      0.5 * avgRating + 0.3 * completionRate + 0.2 * profileScore;

    // Round to 1 decimal place and clamp to 0-5
    const finalScore = Math.min(5, Math.max(0, Math.round(credibilityScore * 10) / 10));

    // Update user
    await User.findByIdAndUpdate(userId, { credibility_score: finalScore });

    return finalScore;
  } catch (error) {
    console.error(`Error calculating credibility for ${userId}:`, error.message);
    return 0;
  }
}

module.exports = { calculateCredibility };
