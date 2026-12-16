import React, { useState, useEffect, useCallback, useRef } from 'react';
import { io } from 'socket.io-client';
import { Loader2 } from 'lucide-react';
import ChatInterface from './components/ChatInterface';
import LandingPage from './components/LandingPage';
import WaitingScreen from './components/WaitingScreen';
import Header from './components/Header';
import { ToastProvider, useToast } from './components/Toast';

// Use environment variable for production, fallback to localhost for development
const SOCKET_URL = process.env.REACT_APP_SOCKET_URL || 'http://localhost:3001';

function AppContent() {
  const [socket, setSocket] = useState(null);
  const [user, setUser] = useState(null);
  const [state, setState] = useState('landing'); // landing, waiting, chatting, disconnected
  const [chatData, setChatData] = useState(null);
  const [onlineCount, setOnlineCount] = useState(0);
  const [seenMessages, setSeenMessages] = useState({});
  const [partnerTyping, setPartnerTyping] = useState(false);
  const { success, error, info } = useToast();

  // Keep the latest state and toast functions without reconnecting socket
const stateRef = useRef(state);
stateRef.current = state;

const toastRef = useRef({ success, error, info });
toastRef.current = { success, error, info };

  // Initialize socket connection
  useEffect(() => {
    const newSocket = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    newSocket.on('connect', () => {
      console.log('Connected to server');
      toastRef.current.success('Connected');
    });

    newSocket.on('disconnect', (reason) => {
      console.log('Disconnected:', reason);
      toastRef.current.info('Disconnected. Reconnecting...');
      if (stateRef.current === 'chatting') {
        setState('disconnected');
      }
    });

   newSocket.on('connect_error', (err) => {
    console.error('Connection error:', err);
    toastRef.current.error('Connection failed. Retrying...');
    });

    newSocket.on('init', (data) => {
      setUser({ id: data.userId, username: data.username });
      setOnlineCount(data.onlineCount);
    });

    newSocket.on('onlineCountUpdate', (count) => {
      setOnlineCount(count);
    });

    newSocket.on('waitingForMatch', () => {
      setState('waiting');
      toastRef.current.info('Looking for a stranger...');
    });

    newSocket.on('alreadyWaiting', () => {
      toastRef.current.info('Already searching...');
    });

    newSocket.on('alreadyInChat', ({ chatId }) => {
      toastRef.current.info('Already in a chat');
    });

    newSocket.on('matchFound', (data) => {
      setChatData({
        chatId: data.chatId,
        partner: data.partner,
        youAre: data.youAre,
        messages: []
      });
      setState('chatting');
      toastRef.current.success(`Connected with ${data.partner.username}`);
    });

    newSocket.on('newMessage', ({ message }) => {
      setChatData(prev => prev ? {
        ...prev,
        messages: [...prev.messages, message]
      } : null);

      // Auto-mark as seen after a short delay
      setTimeout(() => {
        newSocket.emit('markSeen', { chatId: message.chatId, messageId: message.id });
      }, 500);
    });

    newSocket.on('messageSent', ({ messageId, timestamp }) => {
      setChatData(prev => prev ? {
        ...prev,
        messages: prev.messages.map(m =>
          m.id === messageId ? { ...m, timestamp, status: 'sent' } : m
        )
      } : null);
    });

    newSocket.on('messageDelivered', ({ messageId }) => {
      setChatData(prev => prev ? {
        ...prev,
        messages: prev.messages.map(m =>
          m.id === messageId ? { ...m, status: 'delivered' } : m
        )
      } : null);
    });

    newSocket.on('messageSeen', ({ messageId, seenBy }) => {
      setSeenMessages(prev => ({ ...prev, [messageId]: seenBy }));
    });

    newSocket.on('partnerTyping', ({ isTyping, username }) => {
      setPartnerTyping(isTyping);
    });

    newSocket.on('partnerLeft', ({ chatId }) => {
      setChatData(null);
      setState('landing');
      toastRef.current.info('Stranger disconnected. You can find a new one.');
    });

    newSocket.on('waitingCancelled', () => {
      setState('landing');
      toastRef.current.info('Search cancelled');
    });

    setSocket(newSocket);

    return () => {
      newSocket.close();
    };
  }, []);

  const findMatch = useCallback(() => {
    if (socket) {
      socket.emit('findMatch');
    }
  }, [socket]);

  const cancelWaiting = useCallback(() => {
    if (socket) {
      socket.emit('cancelWaiting');
    }
  }, [socket]);

  const sendMessage = useCallback((content, type = 'text') => {
    if (socket && chatData) {
      socket.emit('sendMessage', { chatId: chatData.chatId, content, type });
    }
  }, [socket, chatData]);

  const handleTyping = useCallback((isTyping) => {
    if (socket && chatData) {
      socket.emit('typing', { chatId: chatData.chatId, isTyping });
    }
  }, [socket, chatData]);

  const leaveChat = useCallback(() => {
    if (socket && chatData) {
      socket.emit('leaveChat', { chatId: chatData.chatId });
    }
  }, [socket, chatData]);

  const copyUsername = () => {
    if (user) {
      navigator.clipboard.writeText(user.username);
      success('Username copied!');
    }
  };

  const copyChatId = () => {
    if (chatData) {
      navigator.clipboard.writeText(chatData.chatId);
      success('Chat ID copied!');
    }
  };

  // Render background effects
  const backgroundEffects = (
    <>
      <div className="bg-grid" />
      <div className="bg-glow bg-glow-1" />
      <div className="bg-glow bg-glow-2" />
      <div className="bg-glow bg-glow-3" />
    </>
  );

  return (
    <div className="min-h-screen relative page-wrapper">
      {backgroundEffects}

      <Header
        user={user}
        state={state}
        onlineCount={onlineCount}
        chatData={chatData}
        onFindMatch={findMatch}
        onCancelWaiting={cancelWaiting}
        onLeaveChat={leaveChat}
        onCopyUsername={copyUsername}
        onCopyChatId={copyChatId}
      />

      <main className="relative z-10 flex-1">
        {state === 'landing' && <LandingPage onFindMatch={findMatch} onlineCount={onlineCount} />}
        {state === 'waiting' && <WaitingScreen onCancel={cancelWaiting} onlineCount={onlineCount} />}
        {state === 'chatting' && chatData && (
          <ChatInterface
            chatData={chatData}
            user={user}
            sendMessage={sendMessage}
            handleTyping={handleTyping}
            partnerTyping={partnerTyping}
            seenMessages={seenMessages}
            onLeave={leaveChat}
            onlineCount={onlineCount}
          />
        )}
        {state === 'disconnected' && (
          <div className="flex-1 flex-center p-4 animate-fadeIn">
            <div className="card p-8 rounded-2xl text-center max-w-md mx-4 card-hover">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-[var(--accent-blue-light)] flex-center">
                <Loader2 className="w-8 h-8 text-[var(--accent-blue)] animate-spin" />
              </div>
              <h2 className="text-2xl font-bold mb-2">Reconnecting...</h2>
              <p className="text-[var(--fg-muted)] mb-6">Connection lost. Attempting to reconnect automatically.</p>
              <button
                onClick={() => window.location.reload()}
                className="btn-primary"
              >
                Refresh Page
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

function App() {
  return (
    <ToastProvider>
      <AppContent />
    </ToastProvider>
  );
}

export default App;