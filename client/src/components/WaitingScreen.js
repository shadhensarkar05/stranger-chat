import React, { useState, useEffect, useRef } from 'react';
import { ArrowLeft, Check, Search, X } from 'lucide-react';

function WaitingScreen({ onCancel, onlineCount }) {
  const [agreed, setAgreed] = useState(true);
  const [region, setRegion] = useState('worldwide');
  const [isSearching, setIsSearching] = useState(false);

  const canvasRef = useRef(null);
  const animationRef = useRef(null);
  const particlesRef = useRef([]);

  // Initialize particles for searching state
  useEffect(() => {
    if (!isSearching) return;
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

    particlesRef.current = Array.from({ length: 40 }, () => ({
      x: Math.random() * canvas.offsetWidth,
      y: Math.random() * canvas.offsetHeight,
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.3,
      radius: Math.random() * 1.5 + 0.5,
      opacity: Math.random() * 0.3 + 0.05,
      color: 'rgba(37, 99, 235, '
    }));

    const animate = () => {
      ctx.clearRect(0, 0, canvas.offsetWidth, canvas.offsetHeight);

      particlesRef.current.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0) p.x = canvas.offsetWidth;
        if (p.x > canvas.offsetWidth) p.x = 0;
        if (p.y < 0) p.y = canvas.offsetHeight;
        if (p.y > canvas.offsetHeight) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.color + p.opacity + ')';
        ctx.fill();

        particlesRef.current.forEach(p2 => {
          const dx = p.x - p2.x;
          const dy = p.y - p2.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 100) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = `rgba(37, 99, 235, ${0.05 * (1 - dist / 100)})`;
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
  }, [isSearching]);

  const rules = [
    { tag: 'AGE 18', text: 'You must be 18 or older. If you are younger, please leave.' },
    { tag: 'RESPECT', text: 'No harassment, threats, bullying or hate.' },
    { tag: 'CLEAN', text: 'No sexual content. Do not send or ask for it.' },
    { tag: 'PRIVATE', text: 'No phone numbers, social media, addresses or links.' },
    { tag: 'NO SPAM', text: 'No ads, scams or selling. Nothing illegal.' },
    { tag: 'REPORT', text: 'Report rule breakers. We review and ban them.' }
  ];

  if (isSearching) {
    return (
      <div className="max-w-[600px] mx-auto w-full px-8 py-8 min-h-screen bg-[var(--bg-primary)]">
        <div className="relative min-h-[60vh] flex flex-col items-center justify-center">
          <canvas
            ref={canvasRef}
            className="absolute inset-0 w-full h-full pointer-events-none"
            style={{ zIndex: 0 }}
          />
          <div className="relative z-10 flex flex-col items-center justify-center p-8 w-full">
            <div className="relative mb-8 animate-fadeIn">
              <div className="search-circles">
                <div className="search-circle search-circle-1" />
                <div className="search-circle search-circle-2" />
                <div className="search-circle search-circle-3" />
              </div>
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 rounded-full bg-[var(--accent-blue-light)] flex items-center justify-center animate-pulse">
                <Search className="w-10 h-10 text-[var(--accent-blue)]" />
              </div>
            </div>

            <div className="text-center mb-8 animate-slideUp">
              <h2 className="text-2xl md:text-3xl font-bold text-[var(--fg-primary)] mb-3">Finding someone...</h2>
              <p className="text-lg text-[var(--fg-secondary)] max-w-md mx-auto">
                Connecting you with a stranger around the world...
              </p>
            </div>

            <button
              onClick={onCancel}
              className="btn-outline px-8 py-2.5 animate-slideUp w-full max-w-xs"
            >
              <X className="w-5 h-5 mr-2 inline" />
              <span>Cancel Search</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[600px] mx-auto w-full px-8 py-8 min-h-screen bg-[var(--bg-primary)]">
      <div className="card p-6 md:p-8 shadow-xl bg-[var(--bg-card)] border border-[var(--border-primary)] animate-fadeIn">
        {/* Back header */}
        <div className="flex items-center gap-3 mb-6">
          <button
            onClick={onCancel}
            className="p-2 rounded-xl bg-[var(--bg-secondary)] hover:bg-[var(--border-primary)] text-[var(--fg-secondary)] transition-colors"
            aria-label="Go back"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-2xl font-bold text-[var(--fg-primary)]">Before you start</h1>
        </div>

        {/* Rules List */}
        <div className="space-y-2 mb-6">
          {rules.map((rule, idx) => (
            <div key={idx} className="flex items-center gap-3 p-3 rounded-xl bg-[var(--bg-secondary)]/50 border border-[var(--border-primary)]">
              <span className="badge badge-searching flex-shrink-0 px-2.5 py-1">{rule.tag}</span>
              <p className="text-sm text-[var(--fg-secondary)] flex-1">{rule.text}</p>
            </div>
          ))}
        </div>

        <p className="text-xs text-[var(--fg-muted)] mb-6">
          Chats are deleted when they end. Reported chats are saved so we can review them.
        </p>

        {/* Region selection */}
        <div className="mb-6">
          <label className="block text-sm font-semibold text-[var(--fg-primary)] mb-2">Who do you want to meet?</label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setRegion('worldwide')}
              className={`p-3 rounded-xl border text-sm font-medium flex items-center justify-center gap-2 transition-all ${
                region === 'worldwide'
                  ? 'border-[var(--accent-blue)] bg-[var(--accent-blue-light)] text-[var(--accent-blue)]'
                  : 'border-[var(--border-primary)] bg-[var(--bg-card)] text-[var(--fg-secondary)] hover:bg-[var(--bg-secondary)]'
              }`}
            >
              <span>🌍 Worldwide</span>
            </button>
            <button
              type="button"
              onClick={() => setRegion('bd')}
              className={`p-3 rounded-xl border text-sm font-medium flex items-center justify-center gap-2 transition-all ${
                region === 'bd'
                  ? 'border-[var(--accent-blue)] bg-[var(--accent-blue-light)] text-[var(--accent-blue)]'
                  : 'border-[var(--border-primary)] bg-[var(--bg-card)] text-[var(--fg-secondary)] hover:bg-[var(--bg-secondary)]'
              }`}
            >
              <span>🇧🇩 Only Bangladesh</span>
            </button>
          </div>
        </div>

        {/* Checkbox agreement */}
        <div className="flex items-start gap-3 mb-8 cursor-pointer" onClick={() => setAgreed(!agreed)}>
          <div className={`w-5 h-5 rounded-md border flex items-center justify-center flex-shrink-0 mt-0.5 transition-colors ${
            agreed ? 'bg-[var(--accent-blue)] border-[var(--accent-blue)] text-white' : 'border-[var(--border-primary)] bg-[var(--bg-card)]'
          }`}>
            {agreed && <Check className="w-3.5 h-3.5" />}
          </div>
          <span className="text-xs md:text-sm text-[var(--fg-secondary)] select-none">
            I am 18 or older and agree to the rules, <span className="text-[var(--accent-blue)] underline">Terms</span> and <span className="text-[var(--accent-blue)] underline">Privacy Policy</span>.
          </span>
        </div>

        {/* Start Chatting Button */}
        <button
          onClick={() => {
            if (agreed) {
              setIsSearching(true);
              onCancel();
            }
          }}
          disabled={!agreed}
          className="btn-primary py-4 text-lg font-semibold flex items-center justify-center gap-2 w-full shadow-lg shadow-[var(--accent-blue)]/20"
        >
          <span>Start chatting</span>
        </button>
      </div>
    </div>
  );
}

export default WaitingScreen;