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
      case 'waiting': return 'text-emerald-400';
      case 'chatting': return 'text-emerald-300';
      case 'disconnected': return 'text-coral-400';
      default: return 'text-emerald-400';
    }
  };

  return (
    <header className="relative z-20 glass border-b border-emerald-500/10 backdrop-blur-xl">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          {/* Logo */}
          <div className="flex items-center gap-3 animate-slideDown">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-600 flex-center relative overflow-hidden">
              <span className="text-white font-bold text-lg z-10">S</span>
              <div className="absolute inset-0 bg-gradient-to-r from-emerald-500 to-emerald-600 animate-ping opacity-20" />
            </div>
            <div>
              <h1 className="text-xl font-bold gradient-text">StrangerChat</h1>
              <p className="text-xs text-slate-500 font-medium">Anonymous conversations</p>
            </div>
          </div>

          {/* Status & Online Count */}
          <div className="flex items-center gap-6 animate-slideDown stagger-1">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full glass">
              <span className={`w-2 h-2 rounded-full ${state === 'chatting' ? 'bg-emerald-400' : state === 'waiting' ? 'bg-emerald-500 animate-ping' : 'bg-emerald-300'}`} />
              <span className={`text-sm font-medium ${getStatusColor()}`}>{getStatusText()}</span>
            </div>

            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full glass">
              <Users className="w-4 h-4 text-emerald-400" />
              <span className="text-sm font-medium text-slate-300">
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
                  className="tooltip flex items-center gap-2 px-3 py-2 rounded-lg glass hover:bg-emerald-500/10 transition-colors"
                  data-tooltip="Copy username"
                >
                  <span className="avatar-sm font-mono text-emerald-300">{user.username.slice(0, 2).toUpperCase()}</span>
                  <span className="font-medium text-sm hidden sm:block">{user.username}</span>
                  <Copy className="w-4 h-4 text-emerald-400" />
                </button>
              </div>
            )}

            {user && state === 'chatting' && chatData && (
              <div className="flex items-center gap-2">
                <button
                  onClick={onCopyChatId}
                  className="tooltip flex items-center gap-2 px-3 py-2 rounded-lg glass hover:bg-emerald-500/10 transition-colors"
                  data-tooltip="Copy chat ID"
                >
                  <span className="font-mono text-xs text-emerald-300">{chatData.chatId.slice(0, 8)}...</span>
                  <Copy className="w-4 h-4 text-emerald-400" />
                </button>

                <button
                  onClick={onLeaveChat}
                  className="tooltip flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/30 transition-colors font-medium"
                  data-tooltip="Leave chat"
                >
                  <X className="w-4 h-4 text-emerald-400" />
                  <span className="hidden sm:block">Leave</span>
                </button>
              </div>
            )}

            {state === 'waiting' && (
              <button
                onClick={onCancelWaiting}
                className="btn-coral px-4 py-2"
              >
                <X className="w-4 h-4 text-emerald-400" />
                <span>Cancel</span>
              </button>
            )}

            {state === 'landing' && (
              <button
                onClick={onFindMatch}
                className="btn-emerald px-6 py-2.5"
              >
                <Sparkles className="w-4 h-4 text-emerald-400" />
                <span>Find Stranger</span>
              </button>
            )}
          </div>
        </div>

        {/* Chat Partner Info */}
        {state === 'chatting' && chatData && (
          <div className="mt-4 pt-4 border-t border-slate-800/50 animate-slideDown stagger-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="avatar-lg bg-gradient-to-br from-emerald-500 to-emerald-600">
                  {chatData.partner.username.slice(0, 2).toUpperCase()}
                </span>
                <div>
                  <p className="font-semibold text-lg">{chatData.partner.username}</p>
                  <p className="text-xs text-emerald-400 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    Active now
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 text-sm text-slate-400">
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