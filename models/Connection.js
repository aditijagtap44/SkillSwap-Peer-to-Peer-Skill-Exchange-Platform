const mongoose = require('mongoose');

const connectionSchema = new mongoose.Schema({
  requester_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  responder_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  status: {
    type: String,
    enum: ['pending', 'accepted', 'declined'],
    default: 'pending',
  },
  created_at: {
    type: Date,
    default: Date.now,
  },
});

// Prevent duplicate connection requests between same users
connectionSchema.index({ requester_id: 1, responder_id: 1 }, { unique: true });

module.exports = mongoose.model('Connection', connectionSchema);
