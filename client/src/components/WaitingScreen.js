import React, { useEffect, useRef, useState } from 'react';
import { Users, Sparkles, X, Radio, Wifi, Search } from 'lucide-react';

function WaitingScreen({ onCancel, onlineCount }) {
  const canvasRef = useRef(null);
  const animationRef = useRef(null);
  const particlesRef = useRef([]);

  // Initialize particles
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const resize = () => {
      canvas.width = canvas.offsetWidth * window.devicePixelRatio;
      canvas.height = canvas.offsetHeight * window.devicePixelRatio;
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    };

    resize();
    window.addEventListener('resize', resize);

    // Create particles with emerald/coral colors
    particlesRef.current = Array.from({ length: 50 }, () => ({
      x: Math.random() * canvas.offsetWidth,
      y: Math.random() * canvas.offsetHeight,
      vx: (Math.random() - 0.5) * 0.5,
      vy: (Math.random() - 0.5) * 0.5,
      radius: Math.random() * 2 + 1,
      opacity: Math.random() * 0.5 + 0.1,
      color: Math.random() > 0.5 ? 'rgba(16, 185, 129, ' : 'rgba(251, 113, 133, '
    }));

    const animate = () => {
      ctx.clearRect(0, 0, canvas.offsetWidth, canvas.offsetHeight);

      particlesRef.current.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;

        // Wrap around
        if (p.x < 0) p.x = canvas.offsetWidth;
        if (p.x > canvas.offsetWidth) p.x = 0;
        if (p.y < 0) p.y = canvas.offsetHeight;
        if (p.y > canvas.offsetHeight) p.y = 0;

        // Draw particle
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.color + p.opacity + ')';
        ctx.fill();

        // Draw connections
        particlesRef.current.forEach(p2 => {
          const dx = p.x - p2.x;
          const dy = p.y - p2.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 120) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = `rgba(16, 185, 129, ${0.1 * (1 - dist / 120)})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        });
      });

      animationRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationRef.current);
      window.removeEventListener('resize', resize);
    };
  }, []);

  const searchingMessages = [
    'Finding someone interesting...',
    'Looking for a match...',
    'Connecting you with a stranger...',
    'Almost there...',
    'Someone is waiting to meet you...'
  ];

  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setMessageIndex(prev => (prev + 1) % searchingMessages.length);
    }, 3000);
    return () => clearInterval(interval);
  }, [searchingMessages.length]);

  return (
    <div className="flex-1 flex flex-col relative">
      {/* Canvas background */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none"
        style={{ zIndex: 0 }}
      />

      <div className="relative z-10 flex-1 flex flex-col items-center justify-center p-8">
        {/* Central animation - using search-circles from CSS */}
        <div className="relative mb-12 animate-fadeIn">
          <div className="search-circles">
            <div className="circle circle-1" />
            <div className="circle circle-2" />
            <div className="circle circle-3" />
          </div>

          {/* Center search icon */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 rounded-full bg-gradient-to-br from-emerald-500 to-coral-500 flex-center animate-pulse-slow shadow-lg shadow-emerald-500/30">
            <Search className="w-12 h-12 text-white" />
          </div>
        </div>

        {/* Floating icons around */}
        <div className="absolute inset-0 w-48 h-48 flex-center pointer-events-none -z-10">
          {[
            { icon: Users, angle: 0, color: 'emerald' },
            { icon: Sparkles, angle: 90, color: 'coral' },
            { icon: Wifi, angle: 180, color: 'emerald' },
            { icon: Radio, angle: 270, color: 'coral' }
          ].map((item, i) => (
            <div
              key={i}
              className="absolute w-10 h-10 rounded-xl glass flex-center animate-float-icon"
              style={{
                transform: `rotate(${item.angle}deg) translateX(120px) rotate(${-item.angle}deg)`,
                animationDelay: `${i * 0.5}s`,
                borderColor: item.color === 'emerald' ? 'rgba(16, 185, 129, 0.3)' : 'rgba(251, 113, 133, 0.3)'
              }}
            >
              <item.icon className={`w-5 h-5 text-${item.color === 'emerald' ? 'emerald' : 'rose'}-400`} />
            </div>
          ))}
        </div>

        {/* Status text */}
        <div className="text-center mb-8 animate-slideUp" style={{ animationDelay: '0.1s' }}>
          <h2 className="text-3xl md:text-4xl font-bold gradient-text-emerald mb-4">Searching for a Stranger</h2>
          <p className="text-lg text-slate-300 max-w-md mx-auto" id="searching-message">
            {searchingMessages[messageIndex]}
          </p>
        </div>

        {/* Online count */}
        <div className="flex items-center gap-4 mb-12 animate-slideUp" style={{ animationDelay: '0.2s' }}>
          <div className="glass px-6 py-3 rounded-full flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span className="font-mono text-xl font-bold gradient-text-emerald">{onlineCount.toLocaleString()}</span>
            <span className="text-slate-400">people online</span>
          </div>
        </div>

        {/* Progress steps */}
        <div className="flex items-center justify-center gap-4 md:gap-8 mb-12 animate-slideUp" style={{ animationDelay: '0.3s' }}>
          <StepIndicator step={1} label="Searching" active />
          <div className="hidden md:block w-20 h-px bg-gradient-to-r from-transparent via-emerald-500/30 to-transparent" />
          <StepIndicator step={2} label="Matching" />
          <div className="hidden md:block w-20 h-px bg-gradient-to-r from-transparent via-emerald-500/30 to-transparent" />
          <StepIndicator step={3} label="Connected" />
        </div>

        {/* Cancel button */}
        <button
          onClick={onCancel}
          className="btn-outline px-8 py-3 animate-slideUp w-full max-w-xs"
          style={{ animationDelay: '0.4s' }}
        >
          <X className="w-5 h-5 mr-2" />
          <span>Cancel Search</span>
        </button>

        {/* Tips */}
        <div className="mt-16 w-full max-w-md animate-fadeIn" style={{ animationDelay: '0.6s' }}>
          <div className="glass p-6 rounded-2xl">
            <p className="text-sm text-slate-400 text-center mb-4">Tips for great conversations</p>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <TipItem icon="💬" text="Be respectful & kind" />
              <TipItem icon="🌍" text="Embrace different views" />
              <TipItem icon="🔒" text="Stay anonymous" />
              <TipItem icon="⚡" text="Keep it spontaneous" />
            </div>
          </div>
        </div>
      </div>

      <style jsx global>{`
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes spin-reverse {
          from { transform: rotate(360deg); }
          to { transform: rotate(0deg); }
        }
        @keyframes ping-ring {
          0% { transform: scale(1); opacity: 0.5; }
          100% { transform: scale(1.5); opacity: 0; }
        }
        @keyframes pulse-slow {
          0%, 100% { box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.4); }
          50% { box-shadow: 0 0 0 20px rgba(16, 185, 129, 0); }
        }
        @keyframes float-icon {
          0%, 100% { transform: rotate(var(--angle)) translateX(100px) rotate(calc(var(--angle) * -1)) translateY(0); }
          50% { transform: rotate(var(--angle)) translateX(100px) rotate(calc(var(--angle) * -1)) translateY(-15px); }
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-spin-slow { animation: spin-slow 20s linear infinite; }
        .animate-spin-reverse { animation: spin-reverse 30s linear infinite; }
        .animate-ping-ring { animation: ping-ring 2s cubic-bezier(0, 0, 0.2, 1) infinite; }
        .animate-pulse-slow { animation: pulse-slow 3s cubic-bezier(0.4, 0, 0.6, 1) infinite; }
        .animate-float-icon { animation: float-icon 4s ease-in-out infinite; }
        .animate-fadeIn { animation: fadeIn 0.3s ease-out forwards; }
        .animate-slideUp { animation: slideUp 0.4s ease-out forwards; }
      `}</style>
    </div>
  );
}

function StepIndicator({ step, label, active }) {
  return (
    <div className="flex flex-col items-center gap-2 relative">
      <div className={`w-12 h-12 rounded-full flex-center text-sm font-bold transition-all duration-500 ${
        active
          ? 'bg-gradient-to-br from-emerald-500 to-emerald-600 text-bg-primary shadow-lg shadow-emerald-500/30 animate-pulse-ring'
          : 'bg-bg-accent border border-border-primary text-fg-muted'
      }`}>
        {step}
      </div>
      <span className={`text-sm font-medium ${active ? 'gradient-text-emerald' : 'text-fg-muted'}`}>
        {label}
      </span>
    </div>
  );
}

function TipItem({ icon, text }) {
  return (
    <div className="flex items-center gap-2 p-2 rounded-lg hover:bg-bg-accent transition-colors">
      <span>{icon}</span>
      <span className="text-fg-secondary">{text}</span>
    </div>
  );
}

export default WaitingScreen;