// React hooks for state, effects, refs, and memoized callbacks
import { useEffect, useState, useRef, useCallback } from 'react';
// React Router hooks for URL query parameters and navigation links
import { useSearchParams, Link } from 'react-router-dom';
// Socket.io client — for real-time bidirectional messaging
import { io } from 'socket.io-client';
// API service for REST-based data fetching
import api from '../services/api';
// Auth context to get the current logged-in user
import { useAuth } from '../context/AuthContext';
// MessageBubble — renders individual chat messages with styling and meet link detection
import MessageBubble from '../components/placeholders/MessageBubble';

// FeedbackForm — modal for rating a completed skill session
import FeedbackForm from '../components/placeholders/FeedbackForm';
// Heroicons for UI elements
import {
  HiChatBubbleLeft,
  HiPaperAirplane,
  HiUserCircle,
  HiMapPin,
  HiAcademicCap,
  HiCheckCircle,
} from 'react-icons/hi2';

/**
 * ChatPage — real-time messaging interface with Socket.io.
 * Features:
 *  - Left sidebar with conversation list (online status, unread counts)
 *  - Right panel with chat messages, typing indicators, and read receipts
 *  - Session management panel for creating/completing skill sessions
 *  - Feedback modal for rating completed sessions
 */
export default function ChatPage() {
  // Current authenticated user from context
  const { user } = useAuth();
  // URL query params — ?peer=<userId> determines which chat is open
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedPeerId = searchParams.get('peer');

  // Refs for persistent values across renders
  const socketRef = useRef(null);      // Socket.io connection instance
  const messagesEndRef = useRef(null); // Scroll anchor at bottom of messages
  const inputRef = useRef(null);       // Text input ref for auto-focus

  // ── Core Chat State ──
  const [conversations, setConversations] = useState([]);   // List of all conversations
  const [messages, setMessages] = useState([]);             // Messages for selected peer
  const [messageInput, setMessageInput] = useState('');     // Current input text
  const [selectedPeer, setSelectedPeer] = useState(null);   // Profile of selected peer
  const [onlineUsers, setOnlineUsers] = useState(new Set()); // Set of online user IDs
  const [typingUsers, setTypingUsers] = useState(new Set()); // Set of currently typing user IDs
  const [loading, setLoading] = useState(true);             // Initial loading state
  const [sendingMsg, setSendingMsg] = useState(false);      // Prevents double-send

  // ── Session & Feedback State ──
  const [sessions, setSessions] = useState([]);              // Skill sessions with selected peer
  const [peerSkills, setPeerSkills] = useState([]);          // Selected peer's teachable skills
  const [showSessionPanel, setShowSessionPanel] = useState(false); // Toggle session panel
  const [feedbackSession, setFeedbackSession] = useState(null);    // Session being rated
  const [creatingSession, setCreatingSession] = useState(false);   // Session creation in progress

  // Helper: generates a default avatar URL using initials when no photo is available
  const defaultAvatar = (name) =>
    `https://ui-avatars.com/api/?name=${encodeURIComponent(name || 'U')}&background=6366f1&color=fff&size=200&bold=true&font-size=0.4`;

  /**
   * Socket.io Connection Setup — runs once when the component mounts.
   * Establishes a WebSocket connection using the JWT token for authentication.
   * Listens for real-time events: online status, new messages, typing indicators,
   * and read receipts. Cleans up by disconnecting on unmount.
   */
  // ── Connect to Socket.io ──
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return;

    const socket = io({
      auth: { token },
      transports: ['websocket', 'polling'],
    });

    socketRef.current = socket;

    // Event: connection established successfully
    socket.on('connect', () => {
      console.log('Socket connected');
    });

    // Event: receive the initial list of online user IDs
    socket.on('online_users', (users) => {
      setOnlineUsers(new Set(users));
    });

    // Event: a user came online — add to the online set
    socket.on('user_online', ({ userId }) => {
      setOnlineUsers((prev) => new Set(prev).add(userId));
    });

    // Event: a user went offline — remove from the online set
    socket.on('user_offline', ({ userId }) => {
      setOnlineUsers((prev) => {
        const next = new Set(prev);
        next.delete(userId);
        return next;
      });
    });

    // Event: a new message was received in real-time
    // Deduplicates to prevent showing the same message twice
    socket.on('new_message', (message) => {
      setMessages((prev) => {
        const exists = prev.some((m) => m._id === message._id);
        if (exists) return prev;
        return [...prev, message];
      });
      // Refresh conversation list to update last message and unread counts
      fetchConversations();
    });

    // Event: typing indicator from another user
    socket.on('user_typing', ({ userId, isTyping }) => {
      setTypingUsers((prev) => {
        const next = new Set(prev);
        if (isTyping) next.add(userId);
        else next.delete(userId);
        return next;
      });
    });

    // Event: messages marked as read by the other user (show double-check marks)
    socket.on('messages_read', () => {
      setMessages((prev) =>
        prev.map((m) =>
          m.sender_id?._id === user?._id ? { ...m, is_read: true } : m
        )
      );
    });

    // Event: notification that a new message arrived in a different conversation
    socket.on('message_notification', () => {
      fetchConversations();
    });

    // Cleanup: disconnect socket when component unmounts
    return () => {
      socket.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  /**
   * fetchConversations — loads the list of all conversations with
   * last message preview, unread count, and peer info.
   * Memoized with useCallback to prevent unnecessary re-renders.
   */
  // ── Fetch conversations ──
  const fetchConversations = useCallback(async () => {
    try {
      const { data } = await api.get('/chat/conversations');
      setConversations(data);
    } catch {
      console.error('Failed to fetch conversations');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchConversations();
  }, [fetchConversations]);

  /**
   * Peer Selection Effect — when selectedPeerId changes (via URL param),
   * loads the peer's profile, chat history, sessions, and skills.
   * Also joins the Socket.io conversation room for real-time updates.
   */
  // ── Select a peer ──
  useEffect(() => {
    if (!selectedPeerId) {
      setSelectedPeer(null);
      return;
    }

    const loadPeer = async () => {
      try {
        const [peerRes, messagesRes] = await Promise.all([
          api.get(`/users/${selectedPeerId}`),
          api.get(`/chat/messages/${selectedPeerId}`),
        ]);
        setSelectedPeer(peerRes.data);
        setMessages(messagesRes.data.messages || []);

        // Join conversation room
        socketRef.current?.emit('join_conversation', selectedPeerId);

        // Fetch sessions with this peer
        const sessRes = await api.get(`/sessions?peer_id=${selectedPeerId}`);
        setSessions(sessRes.data);

        // Fetch peer's skills for session creation
        const skillsRes = await api.get(`/skills/users/${selectedPeerId}/skills`);
        setPeerSkills(skillsRes.data);
      } catch {
        console.error('Failed to load chat');
      }
    };

    loadPeer();

    return () => {
      if (selectedPeerId) {
        socketRef.current?.emit('leave_conversation', selectedPeerId);
      }
    };
  }, [selectedPeerId]);

  // Auto-scroll to bottom when new messages arrive
  // ── Auto-scroll ──
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  /**
   * sendMessage — emits a message via Socket.io to the selected peer.
   * Uses a callback acknowledgment to handle errors.
   * Clears the input and re-focuses it after sending.
   */
  // ── Send message ──
  const sendMessage = async (content, type = 'text') => {
    if (!content?.trim() || !selectedPeerId || sendingMsg) return;

    setSendingMsg(true);
    socketRef.current?.emit(
      'send_message',
      {
        receiverId: selectedPeerId,
        content: content.trim(),
        messageType: type,
      },
      (res) => {
        if (res?.error) {
          alert(res.error);
        }
        setSendingMsg(false);
      }
    );

    setMessageInput('');
    inputRef.current?.focus();
  };

  // Handle Enter key to send message (Shift+Enter for newline)
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(messageInput);
    }
  };

  /**
   * Typing indicator — emits typing status to the peer via Socket.io.
   * Uses a 2-second debounce timeout to automatically stop the indicator.
   */
  // ── Typing indicator ──
  const typingTimeoutRef = useRef(null);
  const handleTyping = () => {
    if (!selectedPeerId) return;
    socketRef.current?.emit('typing', { receiverId: selectedPeerId, isTyping: true });
    clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      socketRef.current?.emit('typing', { receiverId: selectedPeerId, isTyping: false });
    }, 2000);
  };

  /**
   * Session Management — creates new skill sessions and marks them complete.
   * Sessions track skill-exchange interactions between peers.
   * After completion, users can leave feedback/ratings.
   */
  // ── Session management ──
  const createSession = async (skillId) => {
    setCreatingSession(true);
    try {
      await api.post('/sessions', { peer_id: selectedPeerId, skill_id: skillId });
      const sessRes = await api.get(`/sessions?peer_id=${selectedPeerId}`);
      setSessions(sessRes.data);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create session');
    } finally {
      setCreatingSession(false);
    }
  };

  const completeSession = async (sessionId) => {
    try {
      await api.put(`/sessions/${sessionId}/complete`);
      const sessRes = await api.get(`/sessions?peer_id=${selectedPeerId}`);
      setSessions(sessRes.data);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to complete session');
    }
  };

  // selectPeer — updates the URL query parameter to switch conversations
  const selectPeer = (peerId) => {
    setSearchParams({ peer: peerId });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-56px)] text-gray-500">
        Loading chats...
      </div>
    );
  }

  return (
    // Full-height two-panel layout: conversation sidebar + chat area
    <div className="flex h-[calc(100vh-56px)] bg-blue-50">
      {/* ── Left Sidebar: Conversations List ──
          Shows all active conversations with avatar, last message preview,
          timestamp, unread count badge, and online indicator */}
      <div className="w-80 bg-white border-r border-gray-200 flex flex-col">
        <div className="p-4 border-b border-gray-100">
          <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <HiChatBubbleLeft className="text-indigo-500" /> Chats
          </h2>
        </div>
        <div className="flex-1 overflow-y-auto">
          {conversations.length === 0 ? (
            <div className="text-center py-12 px-4 text-gray-400">
              <HiChatBubbleLeft className="text-4xl mx-auto mb-2 text-gray-300" />
              <p className="text-sm">No conversations yet</p>
              <p className="text-xs mt-1">Connect with peers to start chatting</p>
            </div>
          ) : (
            conversations.map((conv) => {
              const isSelected = conv.peer._id === selectedPeerId;
              const isOnline = onlineUsers.has(conv.peer._id);

              return (
                <button
                  key={conv.conversationId}
                  onClick={() => selectPeer(conv.peer._id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-gray-50 transition border-b border-gray-50 ${
                    isSelected ? 'bg-indigo-50 border-l-4 border-l-indigo-500' : ''
                  }`}
                >
                  <div className="relative flex-shrink-0">
                    <img
                      src={conv.peer.avatar_url || defaultAvatar(conv.peer.full_name)}
                      alt={conv.peer.full_name}
                      className="w-11 h-11 rounded-full object-cover"
                      onError={(e) => { e.target.src = defaultAvatar(conv.peer.full_name); }}
                    />
                    {isOnline && (
                      <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-semibold text-gray-900 truncate">
                        {conv.peer.full_name}
                      </p>
                      {conv.lastMessage && (
                        <span className="text-[10px] text-gray-400">
                          {new Date(conv.lastMessage.created_at).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center justify-between">
                      <p className="text-xs text-gray-500 truncate">
                        {conv.lastMessage
                          ? conv.lastMessage.content.substring(0, 40)
                          : 'Start a conversation'}
                      </p>
                      {conv.unreadCount > 0 && (
                        <span className="bg-indigo-600 text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0">
                          {conv.unreadCount}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* ── Right Panel: Chat Area ──
          Contains the chat header, optional session panel, message list,
          typing indicator, and message input bar */}
      <div className="flex-1 flex flex-col">
        {!selectedPeer ? (
          <div className="flex-1 flex items-center justify-center text-gray-400">
            <div className="text-center">
              <HiChatBubbleLeft className="text-6xl mx-auto mb-3 text-gray-300" />
              <p className="text-lg font-medium">Select a conversation</p>
              <p className="text-sm mt-1">Choose a peer from the left to start chatting</p>
            </div>
          </div>
        ) : (
          <>
            {/* ── Chat Header ── shows peer info, online status, and session toggle */}
            <div className="bg-white border-b border-gray-200 px-5 py-3 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <img
                    src={selectedPeer.avatar_url || defaultAvatar(selectedPeer.full_name)}
                    alt={selectedPeer.full_name}
                    className="w-10 h-10 rounded-full object-cover"
                    onError={(e) => { e.target.src = defaultAvatar(selectedPeer.full_name); }}
                  />
                  {onlineUsers.has(selectedPeerId) && (
                    <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 border-2 border-white rounded-full" />
                  )}
                </div>
                <div>
                  <Link
                    to={`/profile/${selectedPeer._id}`}
                    className="font-semibold text-gray-900 hover:text-indigo-600 transition"
                  >
                    {selectedPeer.full_name}
                  </Link>
                  <p className="text-xs text-gray-500 flex items-center gap-1">
                    {onlineUsers.has(selectedPeerId) ? (
                      <span className="text-green-500">Online</span>
                    ) : (
                      'Offline'
                    )}
                    {selectedPeer.location && (
                      <>
                        <span className="mx-1">·</span>
                        <HiMapPin className="w-3 h-3" />
                        {selectedPeer.location}
                      </>
                    )}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowSessionPanel(!showSessionPanel)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition ${
                    showSessionPanel
                      ? 'bg-indigo-100 text-indigo-700'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  <HiAcademicCap className="w-4 h-4" />
                  Sessions
                </button>
                <Link
                  to={`/profile/${selectedPeer._id}`}
                  className="p-2 text-gray-400 hover:text-indigo-600 transition"
                >
                  <HiUserCircle className="w-5 h-5" />
                </Link>
              </div>
            </div>

            {/* ── Session Panel (collapsible) ──
                Shows active sessions, completed sessions awaiting feedback,
                and buttons to start new skill sessions */}
            {showSessionPanel && (
              <div className="bg-indigo-50 border-b border-indigo-200 px-5 py-3">
                <h4 className="text-sm font-bold text-indigo-700 mb-2">Skill Sessions</h4>

                {/* Active sessions */}
                {sessions.filter((s) => s.status === 'scheduled').length > 0 && (
                  <div className="mb-3">
                    <p className="text-xs font-semibold text-gray-500 uppercase mb-1">Active</p>
                    {sessions
                      .filter((s) => s.status === 'scheduled')
                      .map((s, idx) => (
                        <div key={s._id} className="flex items-center justify-between bg-white rounded-lg px-3 py-2 mb-1 border">
                          <span className="text-sm font-medium text-gray-700">
                            {s.skill_id?.name}
                            <span className="text-xs text-gray-400 ml-1">
                              #{idx + 1} · {new Date(s.created_at).toLocaleDateString()}
                            </span>
                          </span>
                          <button
                            onClick={() => completeSession(s._id)}
                            className="flex items-center gap-1 text-xs bg-green-500 text-white px-2 py-1 rounded hover:bg-green-600 transition"
                          >
                            <HiCheckCircle className="w-3.5 h-3.5" /> Complete
                          </button>
                        </div>
                      ))}
                  </div>
                )}

                {/* Completed sessions awaiting feedback */}
                {sessions.filter((s) => s.status === 'completed').length > 0 && (
                  <div className="mb-3">
                    <p className="text-xs font-semibold text-gray-500 uppercase mb-1">Completed</p>
                    {sessions
                      .filter((s) => s.status === 'completed')
                      .map((s, idx) => (
                        <div key={s._id} className="flex items-center justify-between bg-white rounded-lg px-3 py-2 mb-1 border">
                          <span className="text-sm font-medium text-gray-700">
                            {s.skill_id?.name}
                            <span className="text-xs text-green-600 ml-2">✓ Completed</span>
                            <span className="text-xs text-gray-400 ml-1">
                              #{idx + 1} · {new Date(s.completed_at || s.created_at).toLocaleDateString()}
                            </span>
                          </span>
                          <button
                            onClick={() => setFeedbackSession(s)}
                            className="text-xs bg-yellow-500 text-white px-2 py-1 rounded hover:bg-yellow-600 transition"
                          >
                            Give Feedback
                          </button>
                        </div>
                      ))}
                  </div>
                )}

                {/* Create new session */}
                <div>
                  <p className="text-xs font-semibold text-gray-500 uppercase mb-1">Start New Session</p>
                  <div className="flex flex-wrap gap-1">
                    {peerSkills
                      .filter((s) => s.direction === 'teach')
                      .map((s) => (
                        <button
                          key={s._id}
                          onClick={() => createSession(s.skill_id?._id || s.skill_id)}
                          disabled={creatingSession}
                          className="text-xs bg-indigo-600 text-white px-2.5 py-1 rounded-full hover:bg-indigo-700 transition disabled:opacity-50"
                        >
                          {s.skill_id?.name || 'Unknown'}
                        </button>
                      ))}
                    {peerSkills.filter((s) => s.direction === 'teach').length === 0 && (
                      <p className="text-xs text-gray-400">No teachable skills found</p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* ── Messages Area ── scrollable list of chat messages with typing indicator */}
            <div className="flex-1 overflow-y-auto px-5 py-4 bg-blue-50">
              {messages.length === 0 ? (
                <div className="text-center py-16 text-gray-400">
                  <p className="text-sm">No messages yet. Say hello! 👋</p>
                </div>
              ) : (
                messages.map((msg) => (
                  <MessageBubble
                    key={msg._id}
                    message={msg}
                    isOwn={
                      (msg.sender_id?._id || msg.sender_id) === user?._id
                    }
                  />
                ))
              )}
              {typingUsers.has(selectedPeerId) && (
                <div className="flex items-center gap-2 text-gray-400 text-xs py-1">
                  <span className="flex gap-1">
                    <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </span>
                  typing...
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* ── Message Input Bar ── text input with send button */}
            <div className="bg-white border-t border-gray-200 px-4 py-3">
              <div className="flex items-center gap-2">
                <input
                  ref={inputRef}
                  type="text"
                  value={messageInput}
                  onChange={(e) => {
                    setMessageInput(e.target.value);
                    handleTyping();
                  }}
                  onKeyDown={handleKeyDown}
                  placeholder="Type a message..."
                  className="flex-1 px-4 py-2.5 bg-gray-100 rounded-xl border-none focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                />
                <button
                  onClick={() => sendMessage(messageInput)}
                  disabled={!messageInput.trim() || sendingMsg}
                  className="p-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition disabled:opacity-40"
                >
                  <HiPaperAirplane className="w-5 h-5" />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* ── Feedback Modal ── shown when user clicks "Give Feedback" on a completed session */}
      {feedbackSession && (
        <FeedbackForm
          session={feedbackSession}
          peerId={selectedPeerId}
          onClose={() => setFeedbackSession(null)}
          onSubmitted={async () => {
            const sessRes = await api.get(`/sessions?peer_id=${selectedPeerId}`);
            setSessions(sessRes.data);
          }}
        />
      )}
    </div>
  );
}
