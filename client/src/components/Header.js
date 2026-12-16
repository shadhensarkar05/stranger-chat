import React from 'react';
import { Users, Shield, Sparkles, Copy, X } from 'lucide-react';

function Header({
  user,
  state,
  onlineCount,
  chatData,
  onFindMatch,
  onCancelWaiting,
  onLeaveChat,
  onCopyUsername,
  onCopyChatId
}) {
  const getStatusText = () => {
    switch (state) {
      case 'waiting': return 'Searching...';
      case 'chatting': return 'Connected';
      case 'disconnected': return 'Reconnecting...';
      default: return 'Ready to connect';
    }
  };

  const getStatusColor = () => {
    switch (state) {
      case 'waiting': return 'text-[var(--accent-blue)]';
      case 'chatting': return 'text-[var(--success-green)]';
      case 'disconnected': return 'text-[var(--accent-blue)]';
      default: return 'text-[var(--accent-blue)]';
    }
  };

  return (
    <header className="relative z-20 card border-b border-[var(--border-primary)] backdrop-blur-xl">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          {/* Logo */}
          <div className="flex items-center gap-3 animate-slideDown">
            <div className="w-10 h-10 rounded-xl bg-[var(--accent-blue)] flex-center relative overflow-hidden">
              <span className="text-white font-bold text-lg z-10">S</span>
              <div className="absolute inset-0 bg-[var(--accent-blue)] animate-ping opacity-20" />
            </div>
            <div>
              <h1 className="text-xl font-bold gradient-text-blue">StrangerChat</h1>
              <p className="text-xs text-[var(--fg-muted)] font-medium">Anonymous conversations</p>
            </div>
          </div>

          {/* Status & Online Count */}
          <div className="flex items-center gap-6 animate-slideDown stagger-1">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full card">
              <span className={`w-2 h-2 rounded-full ${state === 'chatting' ? 'bg-[var(--success-green)]' : state === 'waiting' ? 'bg-[var(--accent-blue)] animate-ping' : 'bg-[var(--accent-blue)]'}`} />
              <span className={`text-sm font-medium ${getStatusColor()}`}>{getStatusText()}</span>
            </div>

            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full card">
              <Users className="w-4 h-4 text-[var(--accent-blue)]" />
              <span className="text-sm font-medium text-[var(--fg-secondary)]">
                {onlineCount.toLocaleString()} online
              </span>
            </div>
          </div>

          {/* User Info / Actions */}
          <div className="flex items-center gap-3 animate-slideDown stagger-2">
            {user && state === 'landing' && (
              <div className="flex items-center gap-2">
                <button
                  onClick={onCopyUsername}
                  className="tooltip flex items-center gap-2 px-3 py-2 rounded-lg card hover:bg-[var(--accent-blue-light)] transition-colors"
                  data-tooltip="Copy username"
                >
                  <span className="avatar-sm font-mono text-[var(--accent-blue)]">{user.username.slice(0, 2).toUpperCase()}</span>
                  <span className="font-medium text-sm hidden sm:block">{user.username}</span>
                  <Copy className="w-4 h-4 text-[var(--accent-blue)]" />
                </button>
              </div>
            )}

            {user && state === 'chatting' && chatData && (
              <div className="flex items-center gap-2">
                <button
                  onClick={onCopyChatId}
                  className="tooltip flex items-center gap-2 px-3 py-2 rounded-lg card hover:bg-[var(--accent-blue-light)] transition-colors"
                  data-tooltip="Copy chat ID"
                >
                  <span className="font-mono text-xs text-[var(--accent-blue)]">{chatData.chatId.slice(0, 8)}...</span>
                  <Copy className="w-4 h-4 text-[var(--accent-blue)]" />
                </button>

                <button
                  onClick={onLeaveChat}
                  className="tooltip flex items-center gap-2 px-4 py-2 rounded-lg bg-[var(--accent-blue-light)] border border-[var(--border-primary)] text-[var(--accent-blue)] hover:bg-[var(--accent-blue)] hover:text-white transition-colors font-medium"
                  data-tooltip="Leave chat"
                >
                  <X className="w-4 h-4" />
                  <span className="hidden sm:block">Leave</span>
                </button>
              </div>
            )}

            {state === 'waiting' && (
              <button
                onClick={onCancelWaiting}
                className="btn-secondary px-4 py-2"
              >
                <X className="w-4 h-4" />
                <span>Cancel</span>
              </button>
            )}

            {state === 'landing' && (
              <button
                onClick={onFindMatch}
                className="btn-primary px-6 py-2.5"
              >
                <Sparkles className="w-4 h-4" />
                <span>Find Stranger</span>
              </button>
            )}
          </div>
        </div>

        {/* Chat Partner Info */}
        {state === 'chatting' && chatData && (
          <div className="mt-4 pt-4 border-t border-[var(--border-primary)] animate-slideDown stagger-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="avatar-lg bg-[var(--accent-blue-light)] text-[var(--accent-blue)]">
                  {chatData.partner.username.slice(0, 2).toUpperCase()}
                </span>
                <div>
                  <p className="font-semibold text-lg">{chatData.partner.username}</p>
                  <p className="text-xs text-[var(--success-green)] flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-[var(--success-green)] animate-ping" />
                    Active now
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 text-sm text-[var(--fg-muted)]">
                <Shield className="w-4 h-4" />
                <span>End-to-end encrypted</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}

export default Header;