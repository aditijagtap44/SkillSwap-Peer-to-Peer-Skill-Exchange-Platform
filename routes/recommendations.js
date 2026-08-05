const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { getRecommendations } = require('../services/recommendationEngine');

// GET /api/recommendations — Get recommended peers for current user
router.get('/', auth, async (req, res, next) => {
  try {
    const result = await getRecommendations(req.user.id);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
