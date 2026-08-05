const mongoose = require('mongoose');

const skillSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Skill name is required'],
    unique: true,
    trim: true,
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    trim: true,
  },
});

// Index for search (name index already created by `unique: true`)
skillSchema.index({ category: 1 });

module.exports = mongoose.model('Skill', skillSchema);
