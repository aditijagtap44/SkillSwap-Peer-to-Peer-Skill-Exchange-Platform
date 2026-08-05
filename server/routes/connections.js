const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Connection = require('../models/Connection');

// POST /api/connections/request — Send connection request
router.post('/request', auth, async (req, res, next) => {
  try {
    const { responder_id } = req.body;

    if (!responder_id) {
      return res.status(400).json({ message: 'responder_id is required.' });
    }

    if (responder_id === req.user.id) {
      return res.status(400).json({ message: 'Cannot connect with yourself.' });
    }

    // Check if connection already exists (in either direction)
    const existing = await Connection.findOne({
      $or: [
        { requester_id: req.user.id, responder_id },
        { requester_id: responder_id, responder_id: req.user.id },
      ],
    });

    if (existing) {
      return res.status(400).json({
        message: `Connection already exists (${existing.status}).`,
      });
    }

    const connection = await Connection.create({
      requester_id: req.user.id,
      responder_id,
    });

    res.status(201).json({ message: 'Connection request sent.', connection });
  } catch (error) {
    next(error);
  }
});

// PUT /api/connections/:id/accept — Accept a connection request
router.put('/:id/accept', auth, async (req, res, next) => {
  try {
    const connection = await Connection.findOne({
      _id: req.params.id,
      responder_id: req.user.id,
      status: 'pending',
    });

    if (!connection) {
      return res.status(404).json({ message: 'Pending connection request not found.' });
    }

    connection.status = 'accepted';
    await connection.save();

    res.json({ message: 'Connection accepted.', connection });
  } catch (error) {
    next(error);
  }
});

// PUT /api/connections/:id/decline — Decline a connection request
router.put('/:id/decline', auth, async (req, res, next) => {
  try {
    const connection = await Connection.findOne({
      _id: req.params.id,
      responder_id: req.user.id,
      status: 'pending',
    });

    if (!connection) {
      return res.status(404).json({ message: 'Pending connection request not found.' });
    }

    connection.status = 'declined';
    await connection.save();

    res.json({ message: 'Connection declined.', connection });
  } catch (error) {
    next(error);
  }
});

// GET /api/connections — Get all connections for current user
router.get('/', auth, async (req, res, next) => {
  try {
    const connections = await Connection.find({
      $or: [
        { requester_id: req.user.id },
        { responder_id: req.user.id },
      ],
    })
      .populate('requester_id', 'full_name email location avatar_url banner_url bio credibility_score')
      .populate('responder_id', 'full_name email location avatar_url banner_url bio credibility_score')
      .sort({ created_at: -1 });

    const pending = connections.filter(
      (c) =>
        c.status === 'pending' &&
        c.responder_id._id.toString() === req.user.id
    );
    const sent = connections.filter(
      (c) =>
        c.status === 'pending' &&
        c.requester_id._id.toString() === req.user.id
    );
    const accepted = connections
      .filter((c) => c.status === 'accepted')
      .map((c) => {
        const obj = c.toObject();
        // Attach 'peer' pointing to the other user
        obj.peer =
          c.requester_id._id.toString() === req.user.id
            ? c.responder_id
            : c.requester_id;
        return obj;
      });

    res.json({ pending, sent, accepted });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
