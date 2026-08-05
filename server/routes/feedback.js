const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Feedback = require('../models/Feedback');
const Session = require('../models/Session');
const { calculateCredibility } = require('../services/credibilityScore');

// POST /api/feedback — Submit feedback for a completed session
router.post('/', auth, async (req, res, next) => {
  try {
    const { session_id, to_user, rating, comment } = req.body;

    if (!session_id || !to_user || !rating) {
      return res.status(400).json({ message: 'session_id, to_user, and rating are required.' });
    }

    if (rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'Rating must be between 1 and 5.' });
    }

    // Verify session exists and is completed
    const session = await Session.findOne({
      _id: session_id,
      status: 'completed',
      $or: [
        { participant_1: req.user.id },
        { participant_2: req.user.id },
      ],
    });

    if (!session) {
      return res.status(404).json({ message: 'Completed session not found.' });
    }

    // Verify to_user is the other participant
    const isParticipant =
      session.participant_1.toString() === to_user ||
      session.participant_2.toString() === to_user;

    if (!isParticipant || to_user === req.user.id) {
      return res.status(400).json({ message: 'Invalid feedback recipient.' });
    }

    // Check if feedback already given
    const existing = await Feedback.findOne({
      session_id,
      from_user: req.user.id,
    });

    if (existing) {
      return res.status(400).json({ message: 'You have already submitted feedback for this session.' });
    }

    const feedback = await Feedback.create({
      session_id,
      from_user: req.user.id,
      to_user,
      rating,
      comment: comment || '',
    });

    // Recalculate credibility score for the recipient
    await calculateCredibility(to_user);

    const populated = await Feedback.findById(feedback._id)
      .populate('from_user', 'full_name avatar_url')
      .populate('to_user', 'full_name avatar_url')
      .populate({
        path: 'session_id',
        populate: { path: 'skill_id', select: 'name' },
      });

    res.status(201).json({ message: 'Feedback submitted.', feedback: populated });
  } catch (error) {
    next(error);
  }
});

// GET /api/feedback/user/:id — Get all feedback for a specific user
router.get('/user/:id', auth, async (req, res, next) => {
  try {
    const feedback = await Feedback.find({ to_user: req.params.id })
      .populate('from_user', 'full_name avatar_url')
      .populate({
        path: 'session_id',
        populate: { path: 'skill_id', select: 'name category' },
      })
      .sort({ created_at: -1 });

    // Calculate average rating
    const avgRating =
      feedback.length > 0
        ? feedback.reduce((sum, f) => sum + f.rating, 0) / feedback.length
        : 0;

    res.json({
      feedback,
      averageRating: Math.round(avgRating * 10) / 10,
      totalReviews: feedback.length,
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/feedback/session/:id — Check if current user has given feedback for a session
router.get('/session/:id', auth, async (req, res, next) => {
  try {
    const feedback = await Feedback.findOne({
      session_id: req.params.id,
      from_user: req.user.id,
    });

    res.json({ hasGivenFeedback: !!feedback, feedback });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
