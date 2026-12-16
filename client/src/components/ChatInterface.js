import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Send, MoreVertical, Check, CheckCheck, X, Shield, Sparkles, Link2 } from 'lucide-react';

function ChatInterface({
  chatData,
  user,
  sendMessage,
  handleTyping,
  partnerTyping,
  seenMessages,
  onLeave,
  onlineCount = 0
}) {
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [typingTimeout, setTypingTimeout] = useState(null);
  const [isTyping, setIsTyping] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const messagesEndRef = useRef(null);
  const messagesContainerRef = useRef(null);
  const inputRef = useRef(null);

  // Scroll to bottom on new messages
  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  // Sync messages from chatData
  useEffect(() => {
    if (chatData.messages) {
      setMessages(chatData.messages);
    }
  }, [chatData.messages]);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  // Handle typing indicator
  useEffect(() => {
    if (inputValue.trim() && !isTyping) {
      setIsTyping(true);
      handleTyping(true);
    } else if (!inputValue.trim() && isTyping) {
      setIsTyping(false);
      handleTyping(false);
    }

    if (typingTimeout) clearTimeout(typingTimeout);
    const timeout = setTimeout(() => {
      if (isTyping) {
        setIsTyping(false);
        handleTyping(false);
      }
    }, 2000);

    setTypingTimeout(timeout);
    return () => clearTimeout(timeout);
  }, [inputValue, isTyping, handleTyping, typingTimeout]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    sendMessage(inputValue.trim());
    setInputValue('');
    setIsTyping(false);
    handleTyping(false);
    inputRef.current?.focus();
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend(e);
    }
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const getMessageStatus = (message) => {
    if (message.senderId === user.id) {
      if (seenMessages[message.id]) return 'seen';
      if (message.status === 'delivered') return 'delivered';
      return 'sent';
    }
    return null;
  };

  return (
    <div className="flex-1 flex flex-col relative min-h-screen bg-[var(--bg-primary)]">
      {/* Header */}
      <header className="sticky top-0 z-20 bg-[var(--bg-primary)]/90 backdrop-blur-md border-b border-[var(--border-primary)] px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="avatar-lg bg-[var(--accent-blue-light)] text-[var(--accent-blue)] flex items-center justify-center">
            {chatData.partner.username.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <h2 className="text-lg font-bold text-[var(--fg-primary)]">Chatting with a stranger</h2>
            <p className="text-xs text-[var(--fg-secondary)]">{chatData.partner.username}</p>
          </div>
          <span className="badge badge-connected text-xs font-semibold ml-auto">Connected</span>
          <span className="badge badge-online text-xs font-semibold ml-2 animate-ping">● {onlineCount.toLocaleString()}</span>
        </div>
      </header>

      {/* Messages Area */}
      <div
        ref={messagesContainerRef}
        className="flex-1 overflow-y-auto chat-scroll p-6 space-y-6 relative"
        role="log"
        aria-live="polite"
        aria-label="Chat messages"
      >
        {/* Welcome message */}
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full min-h-[300px] text-center animate-fadeIn">
            <div className="w-20 h-20 rounded-2xl bg-[var(--accent-blue-light)] flex-center mb-6">
              <Sparkles className="w-10 h-10 text-[var(--accent-blue)]" />
            </div>
            <h3 className="text-2xl font-bold gradient-text-blue mb-2">Say hello to {chatData.partner.username}</h3>
            <p className="text-[var(--fg-muted)] max-w-sm">Start the conversation. They're waiting to hear from you.</p>
            <div className="mt-6 flex items-center justify-center gap-4 text-xs text-[var(--fg-muted)]">
              <span className="flex items-center gap-1">
                <Shield className="w-3 h-3" />
                End-to-end encrypted
              </span>
              <span className="flex items-center gap-1">
                <Sparkles className="w-3 h-3" />
                Anonymous
              </span>
            </div>
          </div>
        )}

        {/* Messages */}
        <div className="flex flex-col gap-4">
          {messages.map((message, index) => (
            <MessageBubble
              key={message.id}
              message={message}
              isOwn={message.senderId === user.id}
              status={getMessageStatus(message)}
              formatTime={formatTime}
              seenBy={seenMessages[message.id]}
              index={index}
            />
          ))}

          {/* Typing indicator */}
          {partnerTyping && (
            <div className="flex items-start gap-3 animate-slideUp" style={{ animationDelay: '0.1s' }}>
              <div className="avatar-sm bg-[var(--accent-blue-light)] text-[var(--accent-blue)]">
                {chatData.partner.username.slice(0, 2).toUpperCase()}
              </div>
              <div className="message-other py-2 px-4">
                <div className="typing-indicator">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input Area */}
      <div className="border-t border-[var(--border-primary)] bg-[var(--bg-primary)] p-4 pb-8">
        <div className="container mx-auto px-4 max-w-2xl">
          <form onSubmit={handleSend} className="flex items-end gap-3">
            {/* Next button */}
            <button
              type="button"
              onClick={onLeave}
              className="btn-outline px-6 py-2.5 text-sm font-medium whitespace-nowrap"
            >
              <X className="w-4 h-4 mr-2" />
              Next
            </button>

            {/* Text input */}
            <div className="flex-1 relative">
              <textarea
                ref={inputRef}
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Type a message..."
                className="input-field resize-none min-h-[48px] max-h-48 pr-12 bg-[var(--bg-card)]"
                rows={1}
                aria-label="Message input"
              />
              {/* Character count */}
              {inputValue.length > 0 && (
                <div className="absolute bottom-1 right-1 text-xs text-[var(--fg-muted)]">
                  {inputValue.length}/2000
                </div>
              )}
            </div>

            {/* Send button */}
            <button
              type="submit"
              disabled={!inputValue.trim()}
              className="btn-primary px-4 py-2.5 min-w-[52px] h-[48px] flex items-center justify-center flex-shrink-0 shadow-lg shadow-[var(--accent-blue)]/20 transition-all"
              aria-label="Send message"
            >
              <Send className="w-5 h-5" />
            </button>

            {/* Menu button */}
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="p-3 rounded-xl text-[var(--fg-muted)] hover:text-[var(--accent-blue)] hover:bg-[var(--accent-blue-light)] transition-colors min-w-[52px] h-[48px] flex-center flex-shrink-0"
              aria-label="More options"
            >
              <MoreVertical className="w-5 h-5" />
            </button>
          </form>

          {/* Menu dropdown */}
          {showMenu && (
            <div className="fixed bottom-24 right-4 z-50 card rounded-2xl p-2 shadow-2xl border border-[var(--border-primary)] animate-scaleIn" style={{ minWidth: '200px' }}>
              <button
                onClick={() => { navigator.clipboard.writeText(chatData.chatId); setShowMenu(false); }}
                className="w-full px-4 py-2 rounded-xl text-left text-[var(--fg-secondary)] hover:bg-[var(--accent-blue-light)] hover:text-[var(--accent-blue)] transition-colors flex items-center gap-3"
              >
                <Link2 className="w-4 h-4" />
                Copy Chat ID
              </button>
              <button
                onClick={() => { navigator.clipboard.writeText(chatData.partner.username); setShowMenu(false); }}
                className="w-full px-4 py-2 rounded-xl text-left text-[var(--fg-secondary)] hover:bg-[var(--accent-blue-light)] hover:text-[var(--accent-blue)] transition-colors flex items-center gap-3"
              >
                <Sparkles className="w-4 h-4" />
                Copy Partner Username
              </button>
              <hr className="my-2 border-[var(--border-primary)]" />
              <button
                onClick={onLeave}
                className="w-full px-4 py-2 rounded-xl text-left text-[var(--accent-blue)] hover:bg-[var(--accent-blue-light)] transition-colors flex items-center gap-3"
              >
                <X className="w-4 h-4" />
                Leave Chat
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Click outside to close menu */}
      <div
        className={showMenu ? 'fixed inset-0 z-40' : 'hidden'}
        onClick={() => setShowMenu(false)}
        aria-hidden="true"
      />
    </div>
  );
}

function MessageBubble({ message, isOwn, status, formatTime, seenBy, index }) {
  const time = formatTime(message.timestamp);

  return (
    <div
      className={`flex gap-3 animate-slideInRight ${isOwn ? 'flex-row-reverse' : ''}`}
      style={{ animationDelay: `${Math.min(index * 0.05, 0.3)}s` }}
    >
      {!isOwn && (
        <div className="avatar-sm bg-[var(--accent-blue-light)] text-[var(--accent-blue)] flex-shrink-0 mt-1">
          {message.senderUsername.slice(0, 2).toUpperCase()}
        </div>
      )}

      <div className={`flex-1 ${isOwn ? 'text-right' : ''} max-w-[70%]`}>
        {!isOwn && (
          <p className="text-xs font-medium text-[var(--fg-muted)] mb-1 ml-1">{message.senderUsername}</p>
        )}

        <div className={`inline-block relative ${isOwn ? 'text-right' : ''}`}>
          <div
            className={`message-bubble ${isOwn ? 'message-own' : 'message-other'}`}
          >
            <p className="whitespace-pre-wrap break-words">{message.content}</p>
          </div>

          <div className="flex items-center gap-1 mt-1.5 text-xs">
            {isOwn && (
              <>
                <span className="text-[var(--fg-muted)]">{time}</span>
                {(() => {
                  switch (status) {
                    case 'seen':
                      return <CheckCheck className="w-4 h-4 text-[var(--success-green)]" />;
                    case 'delivered':
                      return <CheckCheck className="w-4 h-4 text-[var(--fg-muted)]" />;
                    case 'sent':
                      return <Check className="w-4 h-4 text-[var(--fg-muted)]" />;
                    default:
                      return null;
                  }
                })()}
                {status === 'seen' && seenBy && (
                  <span className="text-[var(--success-green)]">Seen by {seenBy}</span>
                )}
              </>
            )}
            {!isOwn && (
              <span className="text-[var(--fg-muted)]">{time}</span>
            )}
          </div>
        </div>
      </div>

      {isOwn && (
        <div className="avatar-sm bg-[var(--accent-blue-light)] text-[var(--accent-blue)] flex-shrink-0 mt-1">
          {message.senderUsername.slice(0, 2).toUpperCase()}
        </div>
      )}
    </div>
  );
}

export default ChatInterface;