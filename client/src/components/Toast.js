import React, { useEffect, useState, createContext, useContext, useCallback } from 'react';
import { X, CheckCircle, AlertCircle, Info, Loader2 } from 'lucide-react';

const ToastContext = createContext(null);

function Toast({ toasts, onRemove }) {
  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-6 right-6 z-[100] flex flex-col gap-3 pointer-events-none"
      role="region"
      aria-label="Notifications"
      aria-live="polite"
    >
      {toasts.map((toast) => (
        <ToastItem
          key={toast.id}
          toast={toast}
          onRemove={() => onRemove(toast.id)}
        />
      ))}
    </div>
  );
}

function ToastItem({ toast, onRemove }) {
  const [isExiting, setIsExiting] = useState(false);
  const [progress, setProgress] = useState(100);

  useEffect(() => {
    if (toast.duration !== false && toast.duration !== 0) {
      const duration = toast.duration || 5000;
      const interval = setInterval(() => {
        setProgress((prev) => {
          const next = prev - (100 / (duration / 50));
          if (next <= 0) {
            clearInterval(interval);
            setIsExiting(true);
            setTimeout(onRemove, 300);
            return 0;
          }
          return next;
        });
      }, 50);
      return () => clearInterval(interval);
    }
  }, [toast.duration, onRemove]);

  const getIcon = () => {
    switch (toast.type) {
      case 'success':
        return <CheckCircle className="w-5 h-5 text-[var(--success-green)]" />;
      case 'error':
        return <AlertCircle className="w-5 h-5 text-red-400" />;
      case 'loading':
        return <Loader2 className="w-5 h-5 text-[var(--accent-blue)] animate-spin" />;
      case 'info':
      default:
        return <Info className="w-5 h-5 text-[var(--accent-blue)]" />;
    }
  };

  const getBgClass = () => {
    switch (toast.type) {
      case 'success':
        return 'bg-[var(--success-green)]/10 border-[var(--success-green)]/20';
      case 'error':
        return 'bg-red-500/10 border-red-500/20';
      case 'loading':
        return 'bg-[var(--accent-blue-light)] border-[var(--accent-blue)]/20';
      case 'info':
      default:
        return 'bg-[var(--accent-blue-light)] border-[var(--accent-blue)]/20';
    }
  };

  return (
    <div
      className={`
        pointer-events-auto glass-strong border rounded-2xl p-4 min-w-[300px] max-w-md
        flex items-start gap-3 animate-slideInRight
        ${getBgClass()}
        ${isExiting ? 'animate-fadeOut' : ''}
      `}
      style={{
        transform: isExiting ? 'translateX(100%)' : 'translateX(0)',
        opacity: isExiting ? 0 : 1,
      }}
      role="alert"
      aria-live={toast.type === 'error' ? 'assertive' : 'polite'}
    >
      <div className="flex-shrink-0 mt-0.5">{getIcon()}</div>

      <div className="flex-1 min-w-0">
        {toast.title && (
          <p className="font-semibold text-slate-100">{toast.title}</p>
        )}
        {toast.message && (
          <p className="text-sm text-slate-300 mt-0.5">{toast.message}</p>
        )}
      </div>

      <button
        onClick={onRemove}
        className="flex-shrink-0 p-1 rounded-lg text-slate-500 hover:text-slate-200 hover:bg-slate-800 transition-colors"
        aria-label="Dismiss"
      >
        <X className="w-4 h-4" />
      </button>

      {toast.duration !== false && toast.duration !== 0 && (
        <div
          className="absolute bottom-0 left-0 h-1 rounded-b-2xl bg-current opacity-30"
          style={{
            width: `${progress}%`,
            transition: 'width 50ms linear',
          }}
        />
      )}
    </div>
  );
}

// Toast context/provider for easy access

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((toast) => {
    const id = Date.now().toString() + Math.random().toString(36).substr(2, 9);
    const newToast = {
      id,
      type: 'info',
      duration: 5000,
      ...toast,
    };
    setToasts((prev) => [...prev, newToast]);
    return id;
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const success = useCallback((title, message, options = {}) => {
    return addToast({ type: 'success', title, message, ...options });
  }, [addToast]);

  const error = useCallback((title, message, options = {}) => {
    return addToast({ type: 'error', title, message, duration: 8000, ...options });
  }, [addToast]);

  const info = useCallback((title, message, options = {}) => {
    return addToast({ type: 'info', title, message, ...options });
  }, [addToast]);

  const loading = useCallback((title, message, options = {}) => {
    return addToast({ type: 'loading', title, message, duration: false, ...options });
  }, [addToast]);

  const dismiss = useCallback((id) => {
    removeToast(id);
  }, [removeToast]);

  return (
    <ToastContext.Provider value={{ addToast, removeToast, success, error, info, loading, dismiss }}>
      {children}
      <Toast toasts={toasts} onRemove={removeToast} />
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}

export default Toast;