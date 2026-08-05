const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Skill = require('../models/Skill');
const UserSkill = require('../models/UserSkill');

// GET /api/skills — Get all skills in the catalog
router.get('/', auth, async (req, res, next) => {
  try {
    const skills = await Skill.find().sort({ category: 1, name: 1 });
    res.json(skills);
  } catch (error) {
    next(error);
  }
});

// POST /api/users/skills — Add a skill to current user
router.post('/users/skills', auth, async (req, res, next) => {
  try {
    const { skill_id, direction, proficiency } = req.body;

    if (!skill_id || !direction || !proficiency) {
      return res.status(400).json({ message: 'skill_id, direction, and proficiency are required.' });
    }

    // Verify skill exists
    const skill = await Skill.findById(skill_id);
    if (!skill) {
      return res.status(404).json({ message: 'Skill not found in catalog.' });
    }

    // Check if already added
    const existing = await UserSkill.findOne({
      user_id: req.user.id,
      skill_id,
      direction,
    });
    if (existing) {
      return res.status(400).json({ message: `You already have this skill as ${direction}.` });
    }

    const userSkill = await UserSkill.create({
      user_id: req.user.id,
      skill_id,
      direction,
      proficiency,
    });

    // Populate skill name for response
    await userSkill.populate('skill_id');

    res.status(201).json({ message: 'Skill added.', userSkill });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/users/skills/:id — Remove a skill from current user
router.delete('/users/skills/:id', auth, async (req, res, next) => {
  try {
    const userSkill = await UserSkill.findOneAndDelete({
      _id: req.params.id,
      user_id: req.user.id,
    });

    if (!userSkill) {
      return res.status(404).json({ message: 'User skill not found.' });
    }

    res.json({ message: 'Skill removed.' });
  } catch (error) {
    next(error);
  }
});

// GET /api/skills/users/skills — Get current user's skills
router.get('/users/skills', auth, async (req, res, next) => {
  try {
    const userSkills = await UserSkill.find({ user_id: req.user.id }).populate('skill_id');
    res.json(userSkills);
  } catch (error) {
    next(error);
  }
});

// GET /api/skills/users/:id/skills — Get any user's skills
router.get('/users/:id/skills', auth, async (req, res, next) => {
  try {
    const userSkills = await UserSkill.find({ user_id: req.params.id }).populate('skill_id');
    res.json(userSkills);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
