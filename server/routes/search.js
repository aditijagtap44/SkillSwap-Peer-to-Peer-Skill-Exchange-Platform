const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Connection = require('../models/Connection');
const { search } = require('../services/searchService');

// GET /api/search?q=python&direction=teach&proficiency=advanced
router.get('/', auth, async (req, res, next) => {
  try {
    const { q, direction, proficiency } = req.query;

    if (!q) {
      return res.status(400).json({ message: 'Search query (q) is required.' });
    }

    const result = await search(q, { direction, proficiency, userId: req.user.id });

    // Attach connection status for each result
    const connections = await Connection.find({
      $or: [
        { requester_id: req.user.id },
        { responder_id: req.user.id },
      ],
    });

    const connMap = {};
    for (const c of connections) {
      const otherId =
        c.requester_id.toString() === req.user.id
          ? c.responder_id.toString()
          : c.requester_id.toString();
      connMap[otherId] = c.status; // 'pending' | 'accepted' | 'declined'
    }

    if (result.results) {
      result.results = result.results.map((r) => ({
        ...r,
        connectionStatus: connMap[r.user._id.toString()] || null,
      }));
    }

    res.json(result);
  } catch (error) {
    next(error);
  }
});

// GET /api/search/skills?q=py — Search skill catalog (for autocomplete)
router.get('/skills', async (req, res, next) => {
  try {
    const { q } = req.query;
    if (!q) {
      return res.status(400).json({ message: 'Search query (q) is required.' });
    }

    const Skill = require('../models/Skill');
    const skills = await Skill.find({
      $or: [
        { name: { $regex: q, $options: 'i' } },
        { category: { $regex: q, $options: 'i' } },
      ],
    }).limit(10);

    res.json(skills);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
