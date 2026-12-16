import React from 'react';
import { MessageSquare, Users, Shield, Lock, Globe, ArrowRight, Sparkles, Zap } from 'lucide-react';

function LandingPage({ onFindMatch, onlineCount }) {
  const features = [
    {
      icon: Zap,
      title: 'Instant Match',
      description: 'Connect with strangers in seconds. No waiting, no queues.'
    },
    {
      icon: Lock,
      title: 'Anonymous',
      description: 'No sign-ups, no emails, no tracking. Just you and a stranger.'
    },
    {
      icon: Shield,
      title: 'Private',
      description: 'Your conversations are yours. No data stored.'
    },
    {
      icon: Globe,
      title: 'Global',
      description: `${onlineCount.toLocaleString()}+ people online right now.`
    },
    {
      icon: MessageSquare,
      title: 'Realtime',
      description: 'Typing indicators, read receipts, instant delivery.'
    },
    {
      icon: Sparkles,
      title: 'Premium',
      description: 'Beautiful UI, smooth animations, zero ads forever.'
    }
  ];

  return (
    <div className="flex-1 flex flex-col">
      {/* Hero Section */}
      <section className="flex-1 flex-center p-8 relative">
        <div className="container mx-auto px-4 text-center max-w-4xl relative z-10">
          {/* Two-circle logo */}
          <div className="mb-8 animate-slideUp">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass mb-6">
              <Sparkles className="w-4 h-4 text-emerald-400" />
              <span className="text-sm font-medium text-emerald-300">Two Strangers</span>
            </div>

            <h1 className="text-5xl md:text-7xl lg:text-8xl font-bold leading-tight mb-6 text-balance">
              <span className="gradient-text-emerald">Talk to</span>{' '}
              <span className="gradient-text-coral">Strangers</span>
            </h1>

            <p className="text-xl md:text-2xl text-emerald-400 max-w-2xl mx-auto mb-10 leading-relaxed">
              Connect instantly with people worldwide. No accounts, no history, just genuine conversations.
            </p>

            <button
              onClick={onFindMatch}
              className="btn-emerald mb-6 animate-scaleIn hover:animate-pulse"
              style={{ animationDelay: '0.3s' }}
            >
              <Sparkles className="w-5 h-5" />
              <span>Start Chatting Now</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>

          {/* Stats bar */}
          <div className="animate-slideUp grid grid-cols-3 gap-4 max-w-2xl mx-auto">
            <div className="text-center">
              <p className="text-3xl font-bold gradient-text-emerald">{onlineCount.toLocaleString()}</p>
              <p className="text-emerald-400 text-sm mt-1">Online Now</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold gradient-text-coral">100%</p>
              <p className="text-emerald-400 text-sm mt-1">Anonymous</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold">E2E</p>
              <p className="text-emerald-400 text-sm mt-1">Encrypted</p>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20 px-4 relative">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-16 animate-slideUp">
            <h2 className="text-3xl md:text-4xl font-bold gradient-text-emerald mb-4">Why StrangerChat?</h2>
            <p className="text-emerald-400 text-lg max-w-2xl mx-auto">Built for authentic connections without compromise</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {features.map((feature, index) => (
              <div
                key={index}
                className="glass p-5 rounded-2xl card-hover animate-slideUp"
                style={{ animationDelay: `${0.05 * (index + 1)}s` }}
              >
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex-center mb-3">
                  <feature.icon className="w-5 h-5 text-emerald-400" />
                </div>
                <h3 className="font-bold mb-1">{feature.title}</h3>
                <p className="text-emerald-400 text-sm">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 px-4 relative">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-16 animate-slideUp">
            <h2 className="text-3xl md:text-4xl font-bold gradient-text-emerald mb-4">How It Works</h2>
            <p className="text-emerald-400 text-lg max-w-2xl mx-auto">Three steps to start talking</p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <div className="glass p-6 rounded-2xl card-hover animate-slideUp" style={{ animationDelay: '0s' }}>
              <div className="w-14 h-14 rounded-2xl bg-emerald-500/20 flex-center mb-4">
                <Sparkles className="w-7 h-7 text-emerald-400" />
              </div>
              <h3 className="text-xl font-bold mb-2">Click Start</h3>
              <p className="text-emerald-400">Press the button below. No forms, no verification, no waiting.</p>
            </div>
            <div className="glass p-6 rounded-2xl card-hover animate-slideUp" style={{ animationDelay: '0.1s' }}>
              <div className="w-14 h-14 rounded-2xl bg-emerald-500/20 flex-center mb-4">
                <Users className="w-7 h-7 text-emerald-400" />
              </div>
              <h3 className="text-xl font-bold mb-2">Get Matched</h3>
              <p className="text-emerald-400">Our algorithm instantly pairs you with another online stranger.</p>
            </div>
            <div className="glass p-6 rounded-2xl card-hover animate-slideUp" style={{ animationDelay: '0.2s' }}>
              <div className="w-14 h-14 rounded-2xl bg-emerald-500/20 flex-center mb-4">
                <MessageSquare className="w-7 h-7 text-emerald-400" />
              </div>
              <h3 className="text-xl font-bold mb-2">Start Talking</h3>
              <p className="text-emerald-400">Chat in real-time with typing indicators and read receipts.</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 relative">
        <div className="container mx-auto max-w-2xl text-center">
          <div className="glass-strong p-8 rounded-3xl animate-slideUp">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Ready to meet someone new?</h2>
            <p className="text-emerald-400 text-lg mb-8">Join thousands of people having conversations right now</p>
            <button
              onClick={onFindMatch}
              className="btn-emerald mb-6"
            >
              <Sparkles className="w-5 h-5" />
              <span>Find a Stranger</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 border-t border-emerald-500/10">
        <div className="container mx-auto max-w-6xl flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-emerald-400 text-sm">
            StrangerChat &copy; {new Date().getFullYear()} • Made for genuine connections
          </p>
          <div className="flex items-center gap-4">
            <button className="text-emerald-400 hover:text-emerald-300 transition-colors text-sm font-medium">Privacy</button>
            <button className="text-emerald-400 hover:text-emerald-300 transition-colors text-sm font-medium">Terms</button>
            <button className="text-emerald-400 hover:text-emerald-300 transition-colors text-sm font-medium">Safety</button>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default LandingPage;