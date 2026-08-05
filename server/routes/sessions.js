const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Session = require('../models/Session');
const Connection = require('../models/Connection');
const Skill = require('../models/Skill');

// POST /api/sessions — Create a skill session between connected users
router.post('/', auth, async (req, res, next) => {
  try {
    const { peer_id, skill_id } = req.body;

    if (!peer_id || !skill_id) {
      return res.status(400).json({ message: 'peer_id and skill_id are required.' });
    }

    // Verify connection exists
    const connection = await Connection.findOne({
      $or: [
        { requester_id: req.user.id, responder_id: peer_id },
        { requester_id: peer_id, responder_id: req.user.id },
      ],
      status: 'accepted',
    });

    if (!connection) {
      return res.status(400).json({ message: 'You must be connected to start a session.' });
    }

    // Verify skill exists
    const skill = await Skill.findById(skill_id);
    if (!skill) {
      return res.status(404).json({ message: 'Skill not found.' });
    }

    const session = await Session.create({
      participant_1: req.user.id,
      participant_2: peer_id,
      skill_id,
    });

    const populated = await Session.findById(session._id)
      .populate('participant_1', 'full_name avatar_url')
      .populate('participant_2', 'full_name avatar_url')
      .populate('skill_id', 'name category');

    res.status(201).json({ message: 'Session created.', session: populated });
  } catch (error) {
    next(error);
  }
});

// GET /api/sessions — Get all sessions for current user
router.get('/', auth, async (req, res, next) => {
  try {
    const { status, peer_id } = req.query;

    const query = {
      $or: [
        { participant_1: req.user.id },
        { participant_2: req.user.id },
      ],
    };

    if (status) query.status = status;
    if (peer_id) {
      query.$or = [
        { participant_1: req.user.id, participant_2: peer_id },
        { participant_1: peer_id, participant_2: req.user.id },
      ];
    }

    const sessions = await Session.find(query)
      .populate('participant_1', 'full_name avatar_url')
      .populate('participant_2', 'full_name avatar_url')
      .populate('skill_id', 'name category')
      .sort({ created_at: -1 });

    res.json(sessions);
  } catch (error) {
    next(error);
  }
});

// PUT /api/sessions/:id/complete — Mark session as completed
router.put('/:id/complete', auth, async (req, res, next) => {
  try {
    const session = await Session.findOne({
      _id: req.params.id,
      $or: [
        { participant_1: req.user.id },
        { participant_2: req.user.id },
      ],
      status: 'scheduled',
    });

    if (!session) {
      return res.status(404).json({ message: 'Active session not found.' });
    }

    session.status = 'completed';
    session.completed_at = new Date();
    await session.save();

    const populated = await Session.findById(session._id)
      .populate('participant_1', 'full_name avatar_url')
      .populate('participant_2', 'full_name avatar_url')
      .populate('skill_id', 'name category');

    res.json({ message: 'Session completed.', session: populated });
  } catch (error) {
    next(error);
  }
});

// PUT /api/sessions/:id/cancel — Cancel a session
router.put('/:id/cancel', auth, async (req, res, next) => {
  try {
    const session = await Session.findOne({
      _id: req.params.id,
      $or: [
        { participant_1: req.user.id },
        { participant_2: req.user.id },
      ],
      status: 'scheduled',
    });

    if (!session) {
      return res.status(404).json({ message: 'Active session not found.' });
    }

    session.status = 'cancelled';
    await session.save();

    res.json({ message: 'Session cancelled.' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
