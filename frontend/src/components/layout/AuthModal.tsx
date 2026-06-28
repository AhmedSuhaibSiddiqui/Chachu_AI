import { useState, useEffect, FormEvent } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { toast } from 'sonner';

interface Props {
  open: boolean;
  onClose: () => void;
  sessionId: string;
}

export default function AuthModal({ open, onClose, sessionId }: Props) {
  const { login, signup } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [prevOpen, setPrevOpen] = useState(open);

  // Sync state inline during render when 'open' changes from false to true
  if (open && !prevOpen) {
    setPrevOpen(true);
    setErrorMsg('');
    setUsername('');
    setEmail('');
    setPassword('');
  } else if (!open && prevOpen) {
    setPrevOpen(false);
  }

  // Handle escape key to close modal
  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    if (open) {
      document.addEventListener('keydown', handleKey);
    }
    return () => document.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    try {
      if (isLogin) {
        // Authenticate with username or email
        await login(email, password, sessionId);
        toast.success('Swagat hai! Welcome back.');
      } else {
        if (!username.trim()) {
          throw new Error('Username is required');
        }
        const emailRegex = /^[\w\.-]+@[\w\.-]+\.\w+$/;
        if (!emailRegex.test(email)) {
          throw new Error('Please enter a valid email address.');
        }
        if (password.length < 8) {
          throw new Error('Password must be at least 8 characters long.');
        }
        if (!/[a-zA-Z]/.test(password)) {
          throw new Error('Password must contain at least one letter.');
        }
        if (!/\d/.test(password)) {
          throw new Error('Password must contain at least one digit.');
        }
        await signup(username, email, password, sessionId);
        toast.success('Account created successfully!');
      }
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || 'An error occurred during authentication.');
      toast.error(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 modal-overlay"
      style={{ background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(8px)' }}
      onClick={onClose}
    >
      <div
        className="modal-panel w-full max-w-md rounded-2xl overflow-hidden shadow-2xl relative"
        style={{
          background: '#120a02',
          border: '1px solid rgba(16, 185, 129, 0.18)',
          boxShadow: '0 28px 80px rgba(0, 0, 0, 0.75), 0 0 60px rgba(16, 185, 129, 0.06)',
        }}
        onClick={e => e.stopPropagation()}
      >
        {/* Glow Effects in Background */}
        <div className="absolute -top-12 -left-12 w-32 h-32 rounded-full bg-[#10B981]/5 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-12 -right-12 w-32 h-32 rounded-full bg-[#10B981]/5 blur-3xl pointer-events-none" />

        {/* Close Button */}
        <button type="button"
          onClick={onClose}
          className="absolute top-4 right-4 text-white/40 hover:text-white/80 p-1.5 rounded-lg hover:bg-white/5 transition-all"
          aria-label="Close"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>

        {/* Tabs */}
        <div className="flex border-b border-white/5 bg-black/10">
          <button type="button"
            onClick={() => { setIsLogin(true); setErrorMsg(''); }}
            className={`flex-1 py-4 text-sm font-semibold transition-all border-b-2 ${
              isLogin 
                ? 'text-white border-b-[#10B981] bg-white/[0.02]' 
                : 'text-white/40 border-b-transparent hover:text-white/70'
            }`}
          >
            Login
          </button>
          <button type="button"
            onClick={() => { setIsLogin(false); setErrorMsg(''); }}
            className={`flex-1 py-4 text-sm font-semibold transition-all border-b-2 ${
              !isLogin 
                ? 'text-white border-b-[#10B981] bg-white/[0.02]' 
                : 'text-white/40 border-b-transparent hover:text-white/70'
            }`}
          >
            Sign Up
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="text-center space-y-1">
            <h3 className="text-xl font-bold text-white tracking-wide">
              {isLogin ? 'Welcome Back!' : 'Create an Account'}
            </h3>
            <p className="text-xs text-white/50">
              {isLogin 
                ? 'Login to sync your conversations with Chachu AI' 
                : 'Create an account to save your chat settings and history'}
            </p>
          </div>

          {errorMsg && (
            <div className="p-3 text-xs bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-center">
              {errorMsg}
            </div>
          )}

          <div className="space-y-3.5">
            {/* Username for Signup */}
            {!isLogin && (
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-white/40">Username</label>
                <input
                  type="text"
                  required
                  placeholder="chachufan123"
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white/5 border border-white/10 rounded-xl focus:border-[#10B981] focus:ring-1 focus:ring-[#10B981] outline-none text-white text-sm transition-all placeholder:text-white/20"
                />
              </div>
            )}

            {/* Email/Username field */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-white/40">
                {isLogin ? 'Username or Email' : 'Email Address'}
              </label>
              <input
                type={isLogin ? 'text' : 'email'}
                required
                placeholder={isLogin ? 'chachufan123 or name@mail.com' : 'name@example.com'}
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-white/5 border border-white/10 rounded-xl focus:border-[#10B981] focus:ring-1 focus:ring-[#10B981] outline-none text-white text-sm transition-all placeholder:text-white/20"
              />
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-white/40">Password</label>
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-white/5 border border-white/10 rounded-xl focus:border-[#10B981] focus:ring-1 focus:ring-[#10B981] outline-none text-white text-sm transition-all placeholder:text-white/20"
              />
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 mt-2 rounded-xl text-white font-semibold text-sm flex items-center justify-center gap-2 hover:scale-[1.01] active:scale-[0.99] transition-all disabled:opacity-50 disabled:cursor-wait disabled:hover:scale-100"
            style={{
              background: 'linear-gradient(135deg, #10B981, #059669)',
              boxShadow: '0 4px 15px rgba(16, 185, 129, 0.3)',
            }}
          >
            {loading && (
              <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
            )}
            {isLogin ? 'Log In' : 'Sign Up'}
          </button>
        </form>
      </div>
    </div>
  );
}
