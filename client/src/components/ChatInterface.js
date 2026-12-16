import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Send, Image, Paperclip, MoreVertical, Check, CheckCheck, X, Shield, Sparkles, Link2 } from 'lucide-react';

function ChatInterface({
  chatData,
  user,
  sendMessage,
  handleTyping,
  partnerTyping,
  seenMessages,
  onLeave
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
    <div className="flex-1 flex flex-col relative">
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
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-emerald-500/20 to-coral-500/20 flex-center mb-6">
              <Sparkles className="w-10 h-10 text-emerald-400" />
            </div>
            <h3 className="text-2xl font-bold gradient-text-emerald mb-2">Say hello to {chatData.partner.username}</h3>
            <p className="text-slate-400 max-w-sm">Start the conversation. They're waiting to hear from you.</p>
            <div className="mt-6 flex items-center justify-center gap-4 text-xs text-slate-500">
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
              <div className="avatar-sm bg-gradient-to-br from-emerald-500 to-coral-500">
                {chatData.partner.username.slice(0, 2).toUpperCase()}
              </div>
              <div className="message-other py-2 px-4">
                <div className="typing-dots">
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
      <div className="border-t border-border-primary bg-bg-secondary/50 backdrop-blur-xl">
        <div className="container mx-auto px-4 py-4">
          <form onSubmit={handleSend} className="flex items-end gap-3">
            {/* Attachment buttons */}
            <div className="flex items-center gap-1 p-1">
              <button
                type="button"
                className="p-2 rounded-xl text-fg-muted hover:text-emerald-400 hover:bg-bg-accent transition-colors"
                aria-label="Attach image"
              >
                <Image className="w-5 h-5" />
              </button>
              <button
                type="button"
                className="p-2 rounded-xl text-fg-muted hover:text-emerald-400 hover:bg-bg-accent transition-colors"
                aria-label="Attach file"
              >
                <Paperclip className="w-5 h-5" />
              </button>
            </div>

            {/* Text input */}
            <div className="flex-1 relative">
              <textarea
                ref={inputRef}
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Type a message..."
                className="input resize-none min-h-[52px] max-h-48 pr-12 bg-bg-card"
                rows={1}
                aria-label="Message input"
              />
              {/* Character count */}
              {inputValue.length > 0 && (
                <div className="absolute bottom-1 right-1 text-xs text-fg-muted">
                  {inputValue.length}/2000
                </div>
              )}
            </div>

            {/* Send button */}
            <button
              type="submit"
              disabled={!inputValue.trim()}
              className="btn-emerald p-3 rounded-xl min-w-[52px] h-[52px] flex-shrink-0 transition-all"
              aria-label="Send message"
            >
              <Send className="w-5 h-5" />
            </button>

            {/* Menu button */}
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="p-3 rounded-xl text-fg-muted hover:text-emerald-400 hover:bg-bg-accent transition-colors min-w-[52px] h-[52px] flex-center flex-shrink-0"
              aria-label="More options"
            >
              <MoreVertical className="w-5 h-5" />
            </button>
          </form>

          {/* Menu dropdown */}
          {showMenu && (
            <div className="fixed bottom-24 right-4 z-50 glass rounded-2xl p-2 shadow-2xl border border-border-primary animate-scaleIn" style={{ minWidth: '200px' }}>
              <button
                onClick={() => { navigator.clipboard.writeText(chatData.chatId); setShowMenu(false); }}
                className="w-full px-4 py-2 rounded-xl text-left text-fg-secondary hover:bg-bg-accent hover:text-emerald-400 transition-colors flex items-center gap-3"
              >
                <Link2 className="w-4 h-4" />
                Copy Chat ID
              </button>
              <button
                onClick={() => { navigator.clipboard.writeText(chatData.partner.username); setShowMenu(false); }}
                className="w-full px-4 py-2 rounded-xl text-left text-fg-secondary hover:bg-bg-accent hover:text-emerald-400 transition-colors flex items-center gap-3"
              >
                <Sparkles className="w-4 h-4" />
                Copy Partner Username
              </button>
              <hr className="my-2 border-border-primary" />
              <button
                onClick={onLeave}
                className="w-full px-4 py-2 rounded-xl text-left text-coral-400 hover:bg-coral-500/10 transition-colors flex items-center gap-3"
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
        <div className="avatar-sm bg-gradient-to-br from-emerald-500 to-coral-500 flex-shrink-0 mt-1">
          {message.senderUsername.slice(0, 2).toUpperCase()}
        </div>
      )}

      <div className={`flex-1 ${isOwn ? 'text-right' : ''} max-w-[70%]`}>
        {!isOwn && (
          <p className="text-xs font-medium text-fg-muted mb-1 ml-1">{message.senderUsername}</p>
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
                <span className="text-fg-muted">{time}</span>
                {(() => {
                  switch (status) {
                    case 'seen':
                      return <CheckCheck className="w-4 h-4 gradient-text-emerald" />;
                    case 'delivered':
                      return <CheckCheck className="w-4 h-4 text-fg-muted" />;
                    case 'sent':
                      return <Check className="w-4 h-4 text-fg-muted" />;
                    default:
                      return null;
                  }
                })()}
                {status === 'seen' && seenBy && (
                  <span className="gradient-text-emerald">Seen by {seenBy}</span>
                )}
              </>
            )}
            {!isOwn && (
              <span className="text-fg-muted">{time}</span>
            )}
          </div>
        </div>
      </div>

      {isOwn && (
        <div className="avatar-sm bg-gradient-to-br from-emerald-500 to-coral-500 flex-shrink-0 mt-1">
          {message.senderUsername.slice(0, 2).toUpperCase()}
        </div>
      )}
    </div>
  );
}

export default ChatInterface;