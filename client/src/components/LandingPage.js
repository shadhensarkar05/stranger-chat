import React from 'react';
import { ArrowRight, Sparkles, Shield, Lock } from 'lucide-react';

function LandingPage({ onFindMatch, onlineCount }) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center p-4 min-h-screen bg-[var(--bg-primary)]">
      {/* Main Card matching Image 1 */}
      <div className="card max-w-lg w-full p-8 shadow-xl animate-fadeIn relative">
        {/* Logo / Circles */}
        <div className="flex items-center gap-2 mb-6">
          <div className="w-8 h-8 rounded-full bg-[var(--accent-blue)] opacity-80" />
          <div className="w-8 h-8 rounded-full bg-[var(--accent-blue-hover)] -ml-4" />
          <span className="text-sm font-semibold text-[var(--fg-secondary)] ml-2">Two Strangers</span>
        </div>

        {/* Heading */}
        <h1 className="text-3xl md:text-4xl font-bold text-[var(--fg-primary)] mb-4">
          Talk to one random stranger.
        </h1>

        {/* Subtitle */}
        <p className="text-[var(--fg-secondary)] text-sm md:text-base mb-6 leading-relaxed">
          Text only. No signup. Type in Bangla or English.<br />
          একজন অচেনা মানুষের সাথে কথা বলুন।
        </p>

        {/* Online Count Badge */}
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[var(--accent-blue-light)] text-[var(--accent-blue)] text-sm font-medium mb-8">
          <span className="w-2 h-2 rounded-full bg-[var(--accent-blue)] animate-ping" />
          <span>{onlineCount.toLocaleString()} strangers online now</span>
        </div>

        {/* Start Chatting Button */}
        <div className="flex items-center gap-3 mb-6">
          <button
            onClick={onFindMatch}
            className="btn-primary flex-1 py-4 text-lg font-semibold flex items-center justify-center gap-2 shadow-lg shadow-[var(--accent-blue)]/20"
          >
            <span>Start chatting</span>
          </button>
          <button
            onClick={onFindMatch}
            className="w-14 h-14 rounded-xl bg-[var(--accent-blue)] text-white flex items-center justify-center hover:bg-[var(--accent-blue-hover)] transition-colors shadow-lg shadow-[var(--accent-blue)]/20 flex-shrink-0"
            aria-label="Start chatting"
          >
            <ArrowRight className="w-6 h-6" />
          </button>
        </div>

        {/* Zero history badge */}
        <div className="flex items-center justify-center gap-2 mb-6">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--accent-blue-light)] text-[var(--accent-blue)] text-xs font-semibold">
            <Shield className="w-3.5 h-3.5" />
            Zero history
          </span>
        </div>

        {/* Feature ticks */}
        <div className="grid grid-cols-2 gap-3 text-xs text-[var(--fg-secondary)] mb-6 font-medium">
          <div className="flex items-center gap-1.5">
            <span className="text-[var(--accent-blue)] font-bold">✓</span> No signup, no profile
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-[var(--accent-blue)] font-bold">✓</span> Chats are temporary
          </div>
          <div className="col-span-2 flex items-center gap-1.5">
            <span className="text-[var(--accent-blue)] font-bold">✓</span> Deleted when you leave
          </div>
        </div>

        {/* Footer text inside card */}
        <p className="text-xs text-[var(--fg-muted)] leading-relaxed border-t border-[var(--border-primary)] pt-4">
          We keep no chat history: a chat is deleted as soon as you both leave it. Only a reported chat is kept, for safety review. You must be 18 or older to use this site.
        </p>
      </div>

      {/* Bottom Footer */}
      <footer className="mt-8 text-center text-xs text-[var(--fg-muted)] space-x-3">
        <a href="#help" onClick={(e) => e.preventDefault()} className="hover:underline">Help</a>
        <span>·</span>
        <a href="#feedback" onClick={(e) => e.preventDefault()} className="hover:underline">Feedback</a>
        <span>·</span>
        <a href="#terms" onClick={(e) => e.preventDefault()} className="hover:underline">Terms</a>
        <span>·</span>
        <a href="#privacy" onClick={(e) => e.preventDefault()} className="hover:underline">Privacy</a>
      </footer>
    </div>
  );
}

export default LandingPage;