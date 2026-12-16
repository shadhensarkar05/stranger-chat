const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');

const app = express();
const allowedOrigins = (
  process.env.CORS_ORIGIN ||
  "http://localhost:3000,http://localhost:3002,https://2strangersmeet.netlify.app"
)
  .split(",")
  .map(origin => origin.trim())
  .filter(Boolean);

const corsOptions = {
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(new Error("Not allowed by CORS"));
  },
  methods: ["GET", "POST"],
  credentials: true
};

app.use(cors(corsOptions));
app.use(express.json());

// Health check endpoint for monitoring
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    activeChats: activeChats.size,
    waitingUsers: waitingUsers.size,
    totalUsers: waitingUsers.size + activeChats.size * 2
  });
});

// Stats endpoint
app.get('/stats', (req, res) => {
  res.json({
    onlineUsers: waitingUsers.size + activeChats.size * 2,
    activeChats: activeChats.size,
    waitingUsers: waitingUsers.size
  });
});

const server = http.createServer(app);
const io = new Server(server, {
  cors: corsOptions
});

// Store waiting users and active chats
const waitingUsers = new Map(); // socketId -> { id, username, joinedAt }
const activeChats = new Map(); // chatId -> { user1, user2, messages: [] }
const userSockets = new Map(); // userId -> socketId
const socketToUser = new Map(); // socketId -> userId

// Generate anonymous username
function generateUsername() {
  const adjectives = ['Swift', 'Silent', 'Cosmic', 'Neon', 'Velvet', 'Crystal', 'Shadow', 'Lunar', 'Solar', 'Mystic'];
  const nouns = ['Walker', 'Dreamer', 'Seeker', 'Wanderer', 'Observer', 'Listener', 'Explorer', 'Creator', 'Thinker', 'Believer'];
  const adj = adjectives[Math.floor(Math.random() * adjectives.length)];
  const noun = nouns[Math.floor(Math.random() * nouns.length)];
  const num = Math.floor(Math.random() * 9999).toString().padStart(4, '0');
  return `${adj}${noun}${num}`;
}

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  // Assign anonymous username
  const userId = uuidv4();
  const username = generateUsername();
  socketToUser.set(socket.id, userId);
  userSockets.set(userId, socket.id);

  // Send user their ID and username
  socket.emit('init', { userId, username, onlineCount: waitingUsers.size + activeChats.size * 2 });

  // Broadcast updated online count
  io.emit('onlineCountUpdate', waitingUsers.size + activeChats.size * 2);

  // Handle finding a match
  socket.on('findMatch', () => {
    const userId = socketToUser.get(socket.id);
    if (!userId) return;

    // Check if already in a chat
    for (const [chatId, chat] of activeChats) {
      if (chat.user1.id === userId || chat.user2.id === userId) {
        socket.emit('alreadyInChat', { chatId });
        return;
      }
    }

    // Check if already waiting
    if (waitingUsers.has(socket.id)) {
      socket.emit('alreadyWaiting');
      return;
    }

    // Add to waiting list
    waitingUsers.set(socket.id, { id: userId, username, joinedAt: Date.now() });
    socket.emit('waitingForMatch');

    // Try to find a match
    if (waitingUsers.size >= 2) {
      const waitingArray = Array.from(waitingUsers.entries());
      const [user1SocketId, user1] = waitingArray[0];
      const [user2SocketId, user2] = waitingArray[1];

      // Remove from waiting
      waitingUsers.delete(user1SocketId);
      waitingUsers.delete(user2SocketId);

      // Create chat
      const chatId = uuidv4();
      const chat = {
        id: chatId,
        user1: { ...user1, socketId: user1SocketId },
        user2: { ...user2, socketId: user2SocketId },
        messages: [],
        createdAt: Date.now()
      };
      activeChats.set(chatId, chat);

      // Notify both users
      const user1Socket = io.sockets.sockets.get(user1SocketId);
      const user2Socket = io.sockets.sockets.get(user2SocketId);

      if (user1Socket) {
        user1Socket.emit('matchFound', {
          chatId,
          partner: { id: user2.id, username: user2.username },
          youAre: 'user1'
        });
      }
      if (user2Socket) {
        user2Socket.emit('matchFound', {
          chatId,
          partner: { id: user1.id, username: user1.username },
          youAre: 'user2'
        });
      }

      // Update online count
      io.emit('onlineCountUpdate', waitingUsers.size + activeChats.size * 2);
    }
  });

  // Handle sending messages
  socket.on('sendMessage', ({ chatId, content, type = 'text' }) => {
    const userId = socketToUser.get(socket.id);
    if (!userId) return;

    const chat = activeChats.get(chatId);
    if (!chat) return;

    // Determine sender
    const isUser1 = chat.user1.id === userId;
    const sender = isUser1 ? chat.user1 : chat.user2;
    const recipient = isUser1 ? chat.user2 : chat.user1;

    const message = {
      id: uuidv4(),
      chatId,
      senderId: userId,
      senderUsername: sender.username,
      content,
      type,
      timestamp: Date.now(),
      status: 'sent'
    };

    chat.messages.push(message);

    // Send to sender (confirmation)
    socket.emit('messageSent', { messageId: message.id, timestamp: message.timestamp });

    // Send to recipient
    const recipientSocket = io.sockets.sockets.get(recipient.socketId);
    if (recipientSocket) {
      recipientSocket.emit('newMessage', { message });
      // Mark as delivered
      message.status = 'delivered';
      socket.emit('messageDelivered', { messageId: message.id });
    }
  });

  // Handle typing indicator
  socket.on('typing', ({ chatId, isTyping }) => {
    const userId = socketToUser.get(socket.id);
    if (!userId) return;

    const chat = activeChats.get(chatId);
    if (!chat) return;

    const recipient = chat.user1.id === userId ? chat.user2 : chat.user1;
    const recipientSocket = io.sockets.sockets.get(recipient.socketId);

    if (recipientSocket) {
      recipientSocket.emit('partnerTyping', {
        chatId,
        isTyping,
        username: chat.user1.id === userId ? chat.user1.username : chat.user2.username
      });
    }
  });

  // Handle seen/read receipts
  socket.on('markSeen', ({ chatId, messageId }) => {
    const userId = socketToUser.get(socket.id);
    if (!userId) return;

    const chat = activeChats.get(chatId);
    if (!chat) return;

    const sender = chat.user1.id === userId ? chat.user1 : chat.user2;
    const recipient = chat.user1.id === userId ? chat.user2 : chat.user1;
    const recipientSocket = io.sockets.sockets.get(recipient.socketId);

    if (recipientSocket) {
      recipientSocket.emit('messageSeen', { chatId, messageId, seenBy: sender.username });
    }
  });

  // Handle disconnect/leave chat
  socket.on('leaveChat', ({ chatId }) => {
    handleLeaveChat(socket.id, chatId);
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
    const userId = socketToUser.get(socket.id);

    // Remove from waiting
    waitingUsers.delete(socket.id);

    // Find and handle active chat
    for (const [chatId, chat] of activeChats) {
      if (chat.user1.socketId === socket.id || chat.user2.socketId === socket.id) {
        handleLeaveChat(socket.id, chatId);
        break;
      }
    }

    socketToUser.delete(socket.id);
    if (userId) userSockets.delete(userId);

    // Update online count
    io.emit('onlineCountUpdate', waitingUsers.size + activeChats.size * 2);
  });

  function handleLeaveChat(socketId, chatId) {
    const chat = activeChats.get(chatId);
    if (!chat) return;

    const partnerSocketId = chat.user1.socketId === socketId ? chat.user2.socketId : chat.user1.socketId;
    const partnerSocket = io.sockets.sockets.get(partnerSocketId);

    if (partnerSocket) {
      partnerSocket.emit('partnerLeft', { chatId });
      // Put partner back in waiting queue
      const partnerUserId = socketToUser.get(partnerSocketId);
      if (partnerUserId) {
        const partnerUsername = chat.user1.socketId === socketId ? chat.user2.username : chat.user1.username;
        waitingUsers.set(partnerSocketId, {
          id: partnerUserId,
          username: partnerUsername,
          joinedAt: Date.now()
        });
        partnerSocket.emit('waitingForMatch');
      }
    }

    activeChats.delete(chatId);
    io.emit('onlineCountUpdate', waitingUsers.size + activeChats.size * 2);
  }

  // Handle cancel waiting
  socket.on('cancelWaiting', () => {
    waitingUsers.delete(socket.id);
    socket.emit('waitingCancelled');
    io.emit('onlineCountUpdate', waitingUsers.size + activeChats.size * 2);
  });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
});