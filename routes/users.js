const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const User = require('../models/User');

// GET /api/users/me — Get current logged-in user
router.get('/me', auth, async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }
    res.json(user);
  } catch (error) {
    next(error);
  }
});

// PUT /api/users/me — Update current user's profile
router.put('/me', auth, async (req, res, next) => {
  try {
    const { full_name, bio, location, avatar_url, banner_url } = req.body;

    const updateFields = {};
    if (full_name !== undefined) updateFields.full_name = full_name;
    if (bio !== undefined) updateFields.bio = bio;
    if (location !== undefined) updateFields.location = location;
    if (avatar_url !== undefined) updateFields.avatar_url = avatar_url;
    if (banner_url !== undefined) updateFields.banner_url = banner_url;

    const user = await User.findByIdAndUpdate(req.user.id, updateFields, {
      new: true,
      runValidators: true,
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    res.json({ message: 'Profile updated.', user });
  } catch (error) {
    next(error);
  }
});

// GET /api/users/:id — Get any user's public profile
router.get('/:id', auth, async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }
    res.json(user);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
