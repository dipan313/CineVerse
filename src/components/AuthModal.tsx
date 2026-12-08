import React, { useState, useEffect } from 'react';
import { X, ShieldAlert } from 'lucide-react';
import { authService } from '../db/supabaseClient';
import { cinemaDb } from '../db/cinemaDatabase';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onGuestAccess: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, onGuestAccess }) => {
  const [view, setView] = useState<'login' | 'signup'>('login');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      if (view === 'login') {
        const res = await authService.signIn(email, password);
        if (res.error || !res.user) {
          setError(res.error || 'Invalid credentials.');
          return;
        }
        cinemaDb.switchUserContext(res.user.id);
        onClose();
      } else {
        if (!displayName.trim()) {
          setError('Please enter your display name.');
          return;
        }
        const res = await authService.signUp(email, password, displayName);
        if (res.error || !res.user) {
          setError(res.error || 'Registration failed.');
          return;
        }
        cinemaDb.switchUserContext(res.user.id);
        cinemaDb.initCleanSlateForNewUser();
        onClose();
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-3xl bg-[#0e111a] border border-white/10 p-8 shadow-2xl space-y-6 relative"
      >
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-slate-400 hover:text-white"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="text-center space-y-1">
          <div className="font-heading font-extrabold text-3xl tracking-tighter text-white">
            CINE<span className="text-red-500">VERSE</span>
          </div>
          <h3 className="font-heading font-bold text-lg text-white">
            {view === 'login' ? 'Sign In to Cineverse' : 'Create Account'}
          </h3>
          <p className="text-xs text-slate-400">Track and rate your global cinema collections</p>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 flex items-center gap-2 text-xs text-red-400">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {view === 'signup' && (
            <div>
              <label className="text-[11px] font-semibold text-slate-300 block mb-1">Display Name</label>
              <input
                type="text"
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="John Doe"
                className="w-full bg-[#141724] border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-red-500"
              />
            </div>
          )}

          <div>
            <label className="text-[11px] font-semibold text-slate-300 block mb-1">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full bg-[#141724] border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-red-500"
            />
          </div>

          <div>
            <label className="text-[11px] font-semibold text-slate-300 block mb-1">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-[#141724] border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-red-500"
            />
          </div>

          <div className="space-y-2 pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white font-bold text-xs shadow-lg shadow-red-600/30 transition-all"
            >
              {loading ? 'Authenticating...' : view === 'login' ? 'Sign in' : 'Create Account'}
            </button>

            <button
              type="button"
              onClick={() => {
                onGuestAccess();
                onClose();
              }}
              className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-white/10 text-xs font-semibold text-slate-300 transition-colors"
            >
              View as guest
            </button>
          </div>
        </form>

        <div className="text-center pt-1">
          <button
            type="button"
            onClick={() => {
              setError(null);
              setView(view === 'login' ? 'signup' : 'login');
            }}
            className="text-xs text-red-400 hover:underline"
          >
            {view === 'login' ? 'Need an account? Register' : 'Back to Sign in'}
          </button>
        </div>
      </div>
    </div>
  );
};
