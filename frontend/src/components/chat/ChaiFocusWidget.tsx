import { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, Coffee, X, Volume2, VolumeX } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { createPortal } from 'react-dom';

export default function ChaiFocusWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState<'work' | 'break'>('work');
  const [timeLeft, setTimeLeft] = useState(40 * 60); // 40 minutes default
  const [isRunning, setIsRunning] = useState(false);
  const [lofiActive, setLofiActive] = useState(false);
  const [showBreakCard, setShowBreakCard] = useState(false);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Sound effects player
  const playAlertSound = () => {
    try {
      const audio = new Audio('/sfx/comfort.mp3');
      audio.volume = 0.6;
      void audio.play();
    } catch (e) {
      console.warn('Failed to play alert sound:', e);
    }
  };

  useEffect(() => {
    if (isRunning) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            handleTimerComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRunning, mode]);

  const handleTimerComplete = () => {
    setIsRunning(false);
    playAlertSound();
    if (mode === 'work') {
      setShowBreakCard(true);
      setMode('break');
      setTimeLeft(10 * 60); // 10 minutes break
    } else {
      setMode('work');
      setTimeLeft(40 * 60);
    }
  };

  const toggleTimer = () => {
    setIsRunning(!isRunning);
  };

  const resetTimer = () => {
    setIsRunning(false);
    setTimeLeft(mode === 'work' ? 40 * 60 : 10 * 60);
  };

  const fastForward = () => {
    setTimeLeft(5); // Fast forward to last 5 seconds for testing
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const maxTime = mode === 'work' ? 40 * 60 : 10 * 60;
  const progressPercentage = ((maxTime - timeLeft) / maxTime) * 100;

  return (
    <div className="relative z-40">
      {/* Floating Toggle Button */}
      <button type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-white/10 hover:border-[var(--accent)] hover:bg-white/[0.04] transition-all duration-200 cursor-pointer shadow-[0_0_15px_rgba(0,0,0,0.3)] backdrop-blur-md"
        style={{
          background: 'rgba(24, 24, 26, 0.75)',
          color: isOpen ? 'var(--accent)' : 'var(--text-secondary)'
        }}
      >
        <Coffee size={14} className={isRunning ? 'animate-bounce' : ''} />
        <span className="text-[12px] font-bold tracking-wider uppercase">Chai & Focus</span>
        {isRunning && (
          <span className="text-[10px] bg-[var(--accent)] text-black px-1.5 py-0.5 rounded-full font-black animate-pulse">
            {formatTime(timeLeft)}
          </span>
        )}
      </button>

      {/* Lo-Fi Background Stream (Hidden YouTube Iframe) */}
      {lofiActive && (
        <div className="absolute w-0 h-0 overflow-hidden pointer-events-none">
          <iframe
            width="10"
            height="10"
            src="https://www.youtube.com/embed/jfKfPfyJRdk?autoplay=1&mute=0&controls=0&loop=1&playlist=jfKfPfyJRdk"
            title="LoFi beats"
            allow="autoplay"
          />
        </div>
      )}

      {/* Main Dialog Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            className="absolute right-0 mt-3 p-5 rounded-2xl bg-[#0F0F13] border border-white/10 shadow-2xl w-[280px] flex flex-col gap-4 text-white"
          >
            {/* Header */}
            <div className="flex justify-between items-center border-b border-white/5 pb-2">
              <div className="flex items-center gap-2">
                <Coffee size={16} color="var(--accent)" />
                <span className="text-[13px] font-black tracking-wider uppercase">
                  {mode === 'work' ? 'Deep Work Sprint' : 'Chai Break'}
                </span>
              </div>
              <button type="button"
                onClick={() => setIsOpen(false)}
                className="text-white/40 hover:text-white/80 p-0.5 rounded-lg hover:bg-white/5 transition-all"
              >
                <X size={14} />
              </button>
            </div>

            {/* Timer HUD Display */}
            <div className="flex flex-col items-center py-2 relative">
              <span className="text-4xl font-black tracking-widest font-mono text-transparent bg-clip-text bg-gradient-to-b from-white via-white to-white/40 select-none">
                {formatTime(timeLeft)}
              </span>
              <span className="text-[10px] text-white/40 font-bold uppercase tracking-[0.2em] mt-1">
                {mode === 'work' ? '40 min focus' : '10 min break'}
              </span>

              {/* Progress HUD Bar */}
              <div className="w-full bg-white/[0.05] h-1.5 rounded-full overflow-hidden border border-white/5 mt-4 relative">
                <div
                  className="h-full rounded-full transition-all duration-300 ease-out"
                  style={{
                    width: `${progressPercentage}%`,
                    background: 'linear-gradient(90deg, var(--accent) 0%, var(--accent-light) 100%)',
                    boxShadow: '0 0 8px var(--accent)'
                  }}
                />
              </div>
            </div>

            {/* Controls */}
            <div className="flex justify-center items-center gap-3 border-t border-b border-white/5 py-3">
              <button type="button"
                onClick={resetTimer}
                title="Reset"
                className="p-2 rounded-xl bg-white/[0.03] border border-white/5 hover:bg-white/[0.06] hover:text-white transition-all text-white/50"
              >
                <RotateCcw size={14} />
              </button>

              <button type="button"
                onClick={toggleTimer}
                className="w-12 h-12 rounded-full flex items-center justify-center transition-all cursor-pointer"
                style={{
                  background: isRunning ? 'rgba(255,255,255,0.05)' : 'var(--accent)',
                  color: isRunning ? 'var(--accent)' : 'black',
                  border: isRunning ? '1px solid var(--accent)' : 'none',
                  boxShadow: isRunning ? '0 0 10px var(--accent-glow)' : '0 0 15px var(--accent)'
                }}
              >
                {isRunning ? <Pause size={18} /> : <Play size={18} className="ml-0.5" />}
              </button>

              <button type="button"
                onClick={fastForward}
                title="Test Complete (5s)"
                className="px-2 py-1.5 rounded-xl bg-white/[0.03] border border-white/5 hover:bg-white/[0.06] text-[10px] font-black uppercase text-white/50 hover:text-white transition-all"
              >
                5s Test
              </button>
            </div>

            {/* LoFi Beats Toggle */}
            <button type="button"
              onClick={() => setLofiActive(!lofiActive)}
              className={`flex items-center justify-between w-full p-2.5 rounded-xl border transition-all duration-200 ${
                lofiActive 
                  ? 'bg-white/[0.05] border-white/10 text-white' 
                  : 'bg-white/[0.02] border-white/5 text-white/40 hover:text-white/60'
              }`}
            >
              <div className="flex items-center gap-2">
                {lofiActive ? <Volume2 size={14} className="animate-pulse" /> : <VolumeX size={14} />}
                <span className="text-[11.5px] font-bold uppercase tracking-wider">Lo-Fi beats</span>
              </div>
              <span className={`text-[9px] font-black uppercase px-1.5 py-0.5 rounded ${lofiActive ? 'bg-[var(--accent)] text-black' : 'bg-white/5'}`}>
                {lofiActive ? 'Active' : 'Off'}
              </span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Break Time Alert Overlay Card */}
      {createPortal(
        <AnimatePresence>
          {showBreakCard && (
            <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/85 backdrop-blur-md p-4">
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="w-full max-w-md bg-[#16161A] border border-white/10 rounded-2xl p-8 shadow-[0_20px_50px_rgba(0,0,0,0.8)] text-center relative overflow-hidden flex flex-col items-center"
                style={{
                  fontFamily: "'Poppins', sans-serif",
                  boxShadow: '0 0 50px var(--accent-glow)'
                }}
              >
                {/* Close/Skip Button */}
                <button type="button"
                  onClick={() => setShowBreakCard(false)}
                  className="absolute top-4 right-4 p-1.5 rounded-lg text-white/40 hover:text-white hover:bg-white/10 transition-all z-10"
                  title="Skip Break"
                >
                  <X size={16} />
                </button>

                {/* Glowing Background Glow */}
                <div className="absolute -top-12 w-48 h-48 bg-[var(--accent)] opacity-15 blur-[100px] rounded-full pointer-events-none"></div>

                <div 
                  className="w-16 h-16 rounded-full border flex items-center justify-center mb-6 animate-bounce"
                  style={{
                    borderColor: 'var(--border-accent)',
                    backgroundColor: 'var(--accent-glow)',
                    color: 'var(--accent)'
                  }}
                >
                  <Coffee size={32} />
                </div>

                <h2 
                  className="text-2xl font-black uppercase tracking-wider text-transparent bg-clip-text"
                  style={{
                    backgroundImage: 'linear-gradient(135deg, #ffffff 0%, rgba(255,255,255,0.7) 100%)'
                  }}
                >
                  Chai Break! ☕
                </h2>

                <p className="text-[14.5px] font-medium text-white/80 leading-relaxed max-w-sm mt-3">
                  Chai ka waqt ho gaya! Go stretch and grab a samosa.
                </p>

                <div className="text-[11px] font-bold text-white/30 uppercase tracking-[0.2em] mt-3">
                  10 Minutes Rest Session Initiated
                </div>

                <div className="flex gap-3 w-full mt-8 relative z-10">
                  <button type="button"
                    onClick={() => setShowBreakCard(false)}
                    className="flex-1 py-3 rounded-xl text-[13px] font-bold uppercase tracking-wider text-white/70 bg-white/5 border border-white/10 hover:bg-white/10 hover:text-white transition-all select-none"
                  >
                    Skip Break
                  </button>
                  <button type="button"
                    onClick={() => {
                      setShowBreakCard(false);
                      setIsRunning(true); // Auto-start the break timer
                    }}
                    className="flex-1 py-3 rounded-xl text-[13px] font-bold uppercase tracking-wider text-black transition-all select-none hover:scale-[1.02]"
                    style={{
                      background: 'linear-gradient(135deg, var(--accent) 0%, var(--accent-light) 100%)',
                      boxShadow: '0 4px 15px var(--accent-glow)'
                    }}
                  >
                    Shuru break!
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </div>
  );
}
