const mongoose = require('mongoose');

const sessionSchema = new mongoose.Schema({
  participant_1: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  participant_2: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  skill_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Skill',
    required: true,
  },
  status: {
    type: String,
    enum: ['scheduled', 'completed', 'cancelled'],
    default: 'scheduled',
  },
  created_at: {
    type: Date,
    default: Date.now,
  },
  completed_at: {
    type: Date,
    default: null,
  },
});

// Index for finding sessions by participant
sessionSchema.index({ participant_1: 1, status: 1 });
sessionSchema.index({ participant_2: 1, status: 1 });

module.exports = mongoose.model('Session', sessionSchema);
