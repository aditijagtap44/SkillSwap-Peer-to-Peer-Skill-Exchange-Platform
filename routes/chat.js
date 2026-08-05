const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Message = require('../models/Message');
const Connection = require('../models/Connection');

/**
 * Generate a deterministic conversation ID from two user IDs
 */
function getConversationId(userId1, userId2) {
  return [userId1, userId2].sort().join('_');
}

// GET /api/chat/conversations — Get all conversations with last message
router.get('/conversations', auth, async (req, res, next) => {
  try {
    // Get accepted connections
    const connections = await Connection.find({
      $or: [
        { requester_id: req.user.id },
        { responder_id: req.user.id },
      ],
      status: 'accepted',
    })
      .populate('requester_id', 'full_name avatar_url')
      .populate('responder_id', 'full_name avatar_url');

    // Build conversation list with last message
    const conversations = [];

    for (const conn of connections) {
      const peer =
        conn.requester_id._id.toString() === req.user.id
          ? conn.responder_id
          : conn.requester_id;

      const conversationId = getConversationId(req.user.id, peer._id.toString());

      const lastMessage = await Message.findOne({ conversation_id: conversationId })
        .sort({ created_at: -1 })
        .lean();

      const unreadCount = await Message.countDocuments({
        conversation_id: conversationId,
        receiver_id: req.user.id,
        is_read: false,
      });

      conversations.push({
        conversationId,
        peer,
        lastMessage,
        unreadCount,
      });
    }

    // Sort: conversations with messages first, then by last message time
    conversations.sort((a, b) => {
      if (a.lastMessage && b.lastMessage) {
        return new Date(b.lastMessage.created_at) - new Date(a.lastMessage.created_at);
      }
      if (a.lastMessage) return -1;
      if (b.lastMessage) return 1;
      return 0;
    });

    res.json(conversations);
  } catch (error) {
    next(error);
  }
});

// GET /api/chat/messages/:peerId — Get message history with a peer
router.get('/messages/:peerId', auth, async (req, res, next) => {
  try {
    const conversationId = getConversationId(req.user.id, req.params.peerId);
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const skip = (page - 1) * limit;

    const messages = await Message.find({ conversation_id: conversationId })
      .sort({ created_at: -1 })
      .skip(skip)
      .limit(limit)
      .populate('sender_id', 'full_name avatar_url')
      .populate('receiver_id', 'full_name avatar_url')
      .lean();

    const total = await Message.countDocuments({ conversation_id: conversationId });

    // Mark fetched messages as read
    await Message.updateMany(
      {
        conversation_id: conversationId,
        receiver_id: req.user.id,
        is_read: false,
      },
      { $set: { is_read: true } }
    );

    res.json({
      messages: messages.reverse(),
      total,
      page,
      hasMore: skip + limit < total,
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
