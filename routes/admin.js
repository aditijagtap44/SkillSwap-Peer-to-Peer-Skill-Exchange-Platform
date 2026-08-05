const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const User = require('../models/User');

// Hardcoded admin credentials
const ADMIN_EMAIL = 'admin@gmail.com';
const ADMIN_PASSWORD = 'Admin@123';

// Middleware to verify admin token
const adminAuth = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'No token provided. Access denied.' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (!decoded.isAdmin) {
      return res.status(403).json({ message: 'Admin access only.' });
    }

    req.admin = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Invalid or expired token.' });
  }
};

// POST /api/admin/login — Admin login with hardcoded credentials
router.post('/login', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required.' });
  }

  if (email !== ADMIN_EMAIL || password !== ADMIN_PASSWORD) {
    return res.status(401).json({ message: 'Invalid admin credentials.' });
  }

  const token = jwt.sign({ isAdmin: true, email: ADMIN_EMAIL }, process.env.JWT_SECRET, {
    expiresIn: '2h',
  });

  res.json({ message: 'Admin login successful.', token });
});

// GET /api/admin/users — List all users (admin only)
router.get('/users', adminAuth, async (req, res, next) => {
  try {
    const users = await User.find()
      .select('full_name email avatar_url location credibility_score created_at')
      .sort({ created_at: -1 })
      .lean();

    res.json(users);
  } catch (error) {
    next(error);
  }
});

// PUT /api/admin/users/:id/password — Update a user's password (admin only)
router.put('/users/:id/password', adminAuth, async (req, res, next) => {
  try {
    const { password } = req.body;

    if (!password || password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters.' });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    const salt = await bcrypt.genSalt(10);
    user.password_hash = await bcrypt.hash(password, salt);
    await user.save();

    res.json({ message: `Password updated for ${user.full_name}.` });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
