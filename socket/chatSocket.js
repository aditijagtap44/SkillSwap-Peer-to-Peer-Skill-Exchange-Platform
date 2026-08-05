const jwt = require('jsonwebtoken');
const Message = require('../models/Message');
const Connection = require('../models/Connection');

/**
 * Generate a deterministic conversation ID from two user IDs
 */
function getConversationId(userId1, userId2) {
  return [userId1, userId2].sort().join('_');
}

/**
 * Sets up Socket.io event handlers for real-time chat
 */
function setupChatSocket(io) {
  // Authentication middleware — verify JWT on handshake
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error('Authentication required'));

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId = decoded.id;
      next();
    } catch {
      next(new Error('Invalid token'));
    }
  });

  // Track online users
  const onlineUsers = new Map(); // userId -> Set<socketId>

  io.on('connection', (socket) => {
    console.log(`✅ Socket connected: ${socket.userId} (${socket.id})`);

    // Track online status
    if (!onlineUsers.has(socket.userId)) {
      onlineUsers.set(socket.userId, new Set());
    }
    onlineUsers.get(socket.userId).add(socket.id);

    // Join personal room for direct notifications
    socket.join(socket.userId);

    // Broadcast online status
    io.emit('user_online', { userId: socket.userId });

    // Send current online users to newly connected socket
    const currentlyOnline = Array.from(onlineUsers.keys());
    socket.emit('online_users', currentlyOnline);

    // ── Join a conversation room ──
    socket.on('join_conversation', async (peerId) => {
      const conversationId = getConversationId(socket.userId, peerId);
      socket.join(conversationId);

      // Mark unread messages as read
      await Message.updateMany(
        {
          conversation_id: conversationId,
          receiver_id: socket.userId,
          is_read: false,
        },
        { $set: { is_read: true } }
      );

      socket.to(conversationId).emit('messages_read', {
        userId: socket.userId,
        conversationId,
      });
    });

    // ── Leave a conversation room ──
    socket.on('leave_conversation', (peerId) => {
      const conversationId = getConversationId(socket.userId, peerId);
      socket.leave(conversationId);
    });

    // ── Send a message ──
    socket.on('send_message', async (data, callback) => {
      try {
        const { receiverId, content, messageType = 'text' } = data;

        if (!receiverId || !content?.trim()) {
          return callback?.({ error: 'receiverId and content are required.' });
        }

        // Verify users are connected
        const connection = await Connection.findOne({
          $or: [
            { requester_id: socket.userId, responder_id: receiverId },
            { requester_id: receiverId, responder_id: socket.userId },
          ],
          status: 'accepted',
        });

        if (!connection) {
          return callback?.({ error: 'You must be connected to send messages.' });
        }

        const conversationId = getConversationId(socket.userId, receiverId);

        const message = await Message.create({
          conversation_id: conversationId,
          sender_id: socket.userId,
          receiver_id: receiverId,
          content: content.trim(),
          message_type: messageType,
        });

        const populated = await Message.findById(message._id)
          .populate('sender_id', 'full_name avatar_url')
          .populate('receiver_id', 'full_name avatar_url');

        // Emit to conversation room
        io.to(conversationId).emit('new_message', populated);

        // Also notify receiver if not in the conversation room
        io.to(receiverId).emit('message_notification', {
          from: socket.userId,
          conversationId,
          preview: content.trim().substring(0, 50),
        });

        callback?.({ success: true, message: populated });
      } catch (error) {
        console.error('send_message error:', error.message);
        callback?.({ error: 'Failed to send message.' });
      }
    });

    // ── Typing indicator ──
    socket.on('typing', (data) => {
      const conversationId = getConversationId(socket.userId, data.receiverId);
      socket.to(conversationId).emit('user_typing', {
        userId: socket.userId,
        isTyping: data.isTyping,
      });
    });

    // ── Mark messages as read ──
    socket.on('mark_read', async (data) => {
      try {
        const conversationId = getConversationId(socket.userId, data.peerId);
        await Message.updateMany(
          {
            conversation_id: conversationId,
            receiver_id: socket.userId,
            is_read: false,
          },
          { $set: { is_read: true } }
        );
        socket.to(conversationId).emit('messages_read', {
          userId: socket.userId,
          conversationId,
        });
      } catch (error) {
        console.error('mark_read error:', error.message);
      }
    });

    // ── Disconnect ──
    socket.on('disconnect', () => {
      console.log(`❌ Socket disconnected: ${socket.userId} (${socket.id})`);
      const userSockets = onlineUsers.get(socket.userId);
      if (userSockets) {
        userSockets.delete(socket.id);
        if (userSockets.size === 0) {
          onlineUsers.delete(socket.userId);
          io.emit('user_offline', { userId: socket.userId });
        }
      }
    });
  });
}

module.exports = { setupChatSocket };
