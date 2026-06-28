import { useState, FormEvent } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { toast } from 'sonner';
import { motion, AnimatePresence, Variants } from 'framer-motion';

interface Props {
  sessionId: string;
}

export default function LandingPage({ sessionId }: Props) {
  const { login, signup } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    try {
      if (isLogin) {
        localStorage.removeItem('session_id'); // Ensure fresh empty state upon login
        await login(email, password); // Don't pass sessionId
        toast.success('Welcome back to Chachu AI!');
        window.location.reload();
      } else {
        if (!username.trim()) {
          throw new Error('Username is required');
        }
        localStorage.removeItem('session_id'); // Ensure fresh empty state upon signup
        await signup(username, email, password); // Don't pass sessionId
        toast.success('Account created! Welcome to Chachu AI.');
        window.location.reload();
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'An error occurred during authentication.');
      toast.error(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { staggerChildren: 0.1, delayChildren: 0.2 }
    }
  };

  const itemVariants: Variants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { type: 'spring', stiffness: 300, damping: 24 } }
  };

  return (
    <div 
      className="min-h-screen w-full flex bg-[#1A1A1A] text-[#FFFFFF] overflow-hidden select-none relative"
      style={{ fontFamily: "'Poppins', sans-serif" }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');
        
        @keyframes rotate-gradient {
          0% {
            transform: rotate(0deg);
          }
          100% {
            transform: rotate(360deg);
          }
        }
      `}</style>


      {/* Left Column: Form Container */}
      <motion.div 
        initial={{ x: -50, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="w-full lg:w-[45%] xl:w-[40%] flex flex-col justify-center px-8 sm:px-16 lg:px-20 relative z-10"
      >
        
        {/* Brand / Logo */}
        <motion.div 
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="absolute top-8 left-8 sm:top-12 sm:left-16 lg:left-20 flex items-center gap-3"
        >
          <div className="w-14 h-14 flex items-center justify-center drop-shadow-xl">
            <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
              <defs>
                <filter height="140%" id="emerald-glow" width="140%" x="-20%" y="-20%">
                  <feGaussianBlur result="blur" stdDeviation="1.5"></feGaussianBlur>
                  <feComposite in="SourceGraphic" in2="blur" operator="over"></feComposite>
                </filter>
              </defs>
              <g transform="translate(50, 50)">
                <g>
                  <animateTransform attributeName="transform" dur="3s" repeatCount="indefinite" type="translate" values="0,0; 0,-2; 0,0"></animateTransform>
                  <path d="M-15 -20 C-25 -20, -30 -10, -30 0 C-30 20, -20 35, 0 35 C20 35, 30 20, 30 0 C30 -10, 25 -20, 15 -20 Z" fill="none" stroke="#E4E4E7" strokeLinecap="round" strokeWidth="2.5"></path>
                  <g fill="#E4E4E7">
                    <circle cx="-10" cy="-5" r="3">
                      <animate attributeName="ry" dur="4s" repeatCount="indefinite" values="3;0.3;3"></animate>
                    </circle>
                    <circle cx="10" cy="-5" r="3">
                      <animate attributeName="ry" dur="4s" repeatCount="indefinite" values="3;0.3;3"></animate>
                    </circle>
                  </g>
                  <path d="M-6 8 Q0 14, 6 8" fill="none" stroke="#E4E4E7" strokeLinecap="round" strokeWidth="2">
                    <animate attributeName="d" dur="3s" repeatCount="indefinite" values="M-6 8 Q0 14, 6 8; M-7 7 Q0 15, 7 7; M-6 8 Q0 14, 6 8"></animate>
                  </path>
                  <path d="M0 -35 L3 -30 L0 -25 L-3 -30 Z" fill="#10B981" filter="url(#emerald-glow)">
                    <animate attributeName="opacity" dur="2s" repeatCount="indefinite" values="0.4;1;0.4"></animate>
                    <animateTransform additive="sum" attributeName="transform" dur="2s" repeatCount="indefinite" type="scale" values="0.9;1.1;0.9"></animateTransform>
                  </path>
                </g>
                <circle cx="0" cy="0" fill="none" opacity="0.2" r="42" stroke="#10B981" strokeDasharray="2, 8" strokeWidth="0.5">
                  <animateTransform attributeName="transform" dur="20s" from="0 0 0" repeatCount="indefinite" to="360 0 0" type="rotate"></animateTransform>
                </circle>
              </g>
            </svg>
          </div>
          <span className="text-2xl font-extrabold tracking-tight bg-gradient-to-r from-white to-[#10B981]/80 bg-clip-text text-transparent">Chachu AI</span>
        </motion.div>

        {/* Form Content Wrapper */}
        <div className="w-full max-w-[400px] mx-auto mt-16 sm:mt-0">
          <motion.div variants={containerVariants} initial="hidden" animate="visible">
            <motion.div variants={itemVariants} className="space-y-2 mb-8">
              <h1 className="text-4xl font-semibold tracking-tight">
                {isLogin ? 'Welcome back' : 'Create an account'}
              </h1>
              <p className="text-[#FFFFFF]/50 text-sm">
                {isLogin ? 'Sign in to continue to Chachu AI.' : 'Sign up to get started with Chachu AI.'}
              </p>
            </motion.div>

            <motion.form variants={itemVariants} onSubmit={handleSubmit} className="flex flex-col gap-5">
              <AnimatePresence initial={false}>
                {errorMsg && (
                  <motion.div 
                    key="error"
                    initial={{ height: 0, opacity: 0, marginBottom: -20 }}
                    animate={{ height: 'auto', opacity: 1, marginBottom: 0 }}
                    exit={{ height: 0, opacity: 0, marginBottom: -20 }}
                    transition={{ duration: 0.3 }}
                    className="overflow-hidden"
                  >
                    <div className="p-3 text-sm bg-red-500/10 border border-red-500/20 rounded-lg text-red-400">
                      {errorMsg}
                    </div>
                  </motion.div>
                )}

                {!isLogin && (
                  <motion.div 
                    key="username"
                    initial={{ height: 0, opacity: 0, marginBottom: -20 }}
                    animate={{ height: 'auto', opacity: 1, marginBottom: 0 }}
                    exit={{ height: 0, opacity: 0, marginBottom: -20 }}
                    transition={{ duration: 0.3, ease: 'easeInOut' }}
                    className="overflow-hidden"
                  >
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-[#FFFFFF]/70">Username</label>
                      <input
                        type="text"
                        required
                        value={username}
                        onChange={e => setUsername(e.target.value)}
                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:border-[#10B981] focus:ring-1 focus:ring-[#10B981] outline-none text-[#FFFFFF] text-sm transition-all placeholder:text-white/20"
                        placeholder="e.g. chachufan99"
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#FFFFFF]/70">
                  {isLogin ? 'Username or Email' : 'Email Address'}
                </label>
                <input
                  type={isLogin ? 'text' : 'email'}
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:border-[#10B981] focus:ring-1 focus:ring-[#10B981] outline-none text-[#FFFFFF] text-sm transition-all placeholder:text-white/20"
                  placeholder={isLogin ? 'Enter your username or email' : 'name@example.com'}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#FFFFFF]/70">Password</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:border-[#10B981] focus:ring-1 focus:ring-[#10B981] outline-none text-[#FFFFFF] text-sm transition-all placeholder:text-white/20"
                  placeholder="••••••••"
                />
              </div>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={loading}
                className="w-full py-3.5 mt-2 rounded-xl text-white font-medium text-sm flex items-center justify-center gap-2 transition-all disabled:opacity-50 shadow-lg"
                style={{ background: 'linear-gradient(135deg, #10B981, #059669)' }}
              >
                {loading && (
                  <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                )}
                {isLogin ? 'Continue' : 'Sign Up'}
              </motion.button>
            </motion.form>

            <motion.div variants={itemVariants} className="mt-8 text-center">
              <button
                type="button"
                onClick={() => { setIsLogin(!isLogin); setErrorMsg(''); }}
                className="text-sm text-[#FFFFFF]/60 hover:text-[#FFFFFF] transition-colors"
              >
                {isLogin ? "Don't have an account? " : "Already have an account? "}
                <span className="text-[#10B981] font-medium hover:underline">
                  {isLogin ? 'Sign up' : 'Log in'}
                </span>
              </button>
            </motion.div>
          </motion.div>
        </div>
      </motion.div>

      {/* Right Column: Video Showcase */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1 }}
        className="hidden lg:flex lg:w-[55%] xl:w-[60%] relative bg-black items-center justify-center overflow-hidden"
      >
        {/* Moving Mesh Gradient Background */}
        <div 
          className="absolute pointer-events-none z-0 opacity-85"
          style={{
            width: '180%',
            height: '180%',
            top: '-40%',
            left: '-40%',
            background: 'radial-gradient(circle at 30% 35%, rgba(16, 185, 129, 0.16) 0%, transparent 50%), radial-gradient(circle at 70% 60%, rgba(5, 150, 105, 0.12) 0%, transparent 50%), radial-gradient(circle at 40% 75%, rgba(52, 211, 153, 0.08) 0%, transparent 45%)',
            animation: 'rotate-gradient 35s linear infinite',
          }}
        />

        {/* Subtle tint overlay to tie video into the theme */}
        <div className="absolute inset-0 bg-gradient-to-tr from-[#10B981]/20 to-[#059669]/10 z-10 pointer-events-none mix-blend-color"></div>
        <div className="absolute inset-0 bg-black/45 z-10 pointer-events-none"></div>

        <video
          autoPlay
          loop
          muted
          playsInline
          className="absolute inset-0 w-full h-full object-cover opacity-40 z-0 mix-blend-screen"
          src="https://cdn.pixabay.com/video/2023/10/22/186115-877649014_large.mp4"
        />

        {/* Overlay Content on Video */}
        <motion.div 
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.8, duration: 0.6 }}
          className="relative z-20 p-12 max-w-lg text-center backdrop-blur-md bg-black/30 border border-white/10 rounded-3xl shadow-2xl"
        >
          <h2 className="text-3xl font-bold mb-4">Empower Your Creativity</h2>
          <p className="text-white/80 leading-relaxed text-sm">
            Experience the next generation of AI assistance. Dive into a seamless workflow with advanced capabilities, dynamic reasoning, and an aesthetic tailored to inspire.
          </p>
        </motion.div>
      </motion.div>
      
    </div>
  );
}
