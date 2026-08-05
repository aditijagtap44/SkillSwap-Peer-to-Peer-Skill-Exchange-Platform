const mongoose = require('mongoose');

const userSkillSchema = new mongoose.Schema({
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  skill_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Skill',
    required: true,
  },
  direction: {
    type: String,
    enum: ['teach', 'learn'],
    required: [true, 'Direction (teach/learn) is required'],
  },
  proficiency: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced'],
    required: [true, 'Proficiency level is required'],
  },
});

// A user can't have the same skill+direction combo twice
userSkillSchema.index({ user_id: 1, skill_id: 1, direction: 1 }, { unique: true });

module.exports = mongoose.model('UserSkill', userSkillSchema);
