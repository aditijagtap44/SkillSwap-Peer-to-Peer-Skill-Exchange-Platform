const mongoose = require('mongoose');

const feedbackSchema = new mongoose.Schema({
  session_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Session',
    required: true,
  },
  from_user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  to_user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  rating: {
    type: Number,
    required: [true, 'Rating is required'],
    min: [1, 'Rating must be at least 1'],
    max: [5, 'Rating cannot exceed 5'],
  },
  comment: {
    type: String,
    default: '',
    maxlength: [500, 'Comment cannot exceed 500 characters'],
  },
  created_at: {
    type: Date,
    default: Date.now,
  },
});

// One feedback per user per session
feedbackSchema.index({ session_id: 1, from_user: 1 }, { unique: true });
// For looking up all feedback for a user
feedbackSchema.index({ to_user: 1 });

module.exports = mongoose.model('Feedback', feedbackSchema);
