import { useEffect, useState } from 'react';

// Sidebar header: logo + collapse icon buttons
interface Props {
  onToggle: () => void;
  collapsed?: boolean;
}

export default function SidebarHeader({ onToggle, collapsed }: Props) {
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);

  useEffect(() => {
    const handlePlay = () => setIsMusicPlaying(true);
    const handleStop = () => setIsMusicPlaying(false);

    window.addEventListener('ai-music-play', handlePlay);
    window.addEventListener('ai-music-stop', handleStop);

    return () => {
      window.removeEventListener('ai-music-play', handlePlay);
      window.removeEventListener('ai-music-stop', handleStop);
    };
  }, []);
  return (
    <div
      className={`flex items-center ${collapsed ? 'justify-center flex-col py-4' : 'justify-between px-4 py-4'}`}
    >
      {collapsed ? (
        <button type="button" 
          onClick={onToggle}
          className="btn-icon w-10 h-10 rounded-full flex flex-shrink-0 items-center justify-center hover:bg-white/5 transition-colors"
          title="Expand menu"
        >
          <svg className="w-5 h-5 text-[#C4C7C5]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <line x1="3" y1="12" x2="21" y2="12"></line>
            <line x1="3" y1="6" x2="21" y2="6"></line>
            <line x1="3" y1="18" x2="21" y2="18"></line>
          </svg>
        </button>
      ) : (
        <>
          {/* Logo + name */}
          <div className="flex items-center gap-3">
            <div className="relative w-8 h-8 flex items-center justify-center flex-shrink-0">
              {/* Idle Logo (Chachu Smiling and Blinking) */}
              <div 
                className="absolute inset-0 w-8 h-8 flex items-center justify-center transition-all duration-500 ease-in-out text-accent-light"
                style={{ 
                  opacity: isMusicPlaying ? 0 : 1, 
                  transform: isMusicPlaying ? 'scale(0.5) rotate(-45deg)' : 'scale(1) rotate(0deg)' 
                }}
              >
                <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-sm">
                  <defs>
                    <filter height="140%" id="emerald-glow-idle" width="140%" x="-20%" y="-20%">
                      <feGaussianBlur result="blur" stdDeviation="1.5"></feGaussianBlur>
                      <feComposite in="SourceGraphic" in2="blur" operator="over"></feComposite>
                    </filter>
                  </defs>
                  <g transform="translate(50, 50)">
                    <g>
                      <animateTransform attributeName="transform" dur="3s" repeatCount="indefinite" type="translate" values="0,0; 0,-2; 0,0"></animateTransform>
                      <path d="M-15 -20 C-25 -20, -30 -10, -30 0 C-30 20, -20 35, 0 35 C20 35, 30 20, 30 0 C30 -10, 25 -20, 15 -20 Z" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="2.5"></path>
                      <g fill="currentColor">
                        <circle cx="-10" cy="-5" r="3">
                          <animate attributeName="ry" dur="4s" repeatCount="indefinite" values="3;0.3;3"></animate>
                        </circle>
                        <circle cx="10" cy="-5" r="3">
                          <animate attributeName="ry" dur="4s" repeatCount="indefinite" values="3;0.3;3"></animate>
                        </circle>
                      </g>
                      <path d="M-6 8 Q0 14, 6 8" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="2">
                        <animate attributeName="d" dur="3s" repeatCount="indefinite" values="M-6 8 Q0 14, 6 8; M-7 7 Q0 15, 7 7; M-6 8 Q0 14, 6 8"></animate>
                      </path>
                      <path d="M0 -35 L3 -30 L0 -25 L-3 -30 Z" fill="var(--accent)" filter="url(#emerald-glow-idle)">
                        <animate attributeName="opacity" dur="2s" repeatCount="indefinite" values="0.4;1;0.4"></animate>
                        <animateTransform additive="sum" attributeName="transform" dur="2s" repeatCount="indefinite" type="scale" values="0.9;1.1;0.9"></animateTransform>
                      </path>
                    </g>
                    <circle cx="0" cy="0" fill="none" opacity="0.2" r="42" stroke="var(--accent)" strokeDasharray="2, 8" strokeWidth="0.5">
                      <animateTransform attributeName="transform" dur="20s" from="0 0 0" repeatCount="indefinite" to="360 0 0" type="rotate"></animateTransform>
                    </circle>
                  </g>
                </svg>
              </div>

              {/* Playing Logo (Vibing Chachu) */}
              <div 
                className="absolute inset-0 w-9 h-9 -ml-0.5 flex items-center justify-center transition-all duration-500 ease-in-out text-accent-light"
                style={{ 
                  opacity: isMusicPlaying ? 1 : 0, 
                  transform: isMusicPlaying ? 'scale(1)' : 'scale(0.5) rotate(45deg)' 
                }}
              >
                <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-md">
                  <defs>
                    <filter height="140%" id="emerald-glow" width="140%" x="-20%" y="-20%">
                      <feGaussianBlur result="blur" stdDeviation="1.5"></feGaussianBlur>
                      <feComposite in="SourceGraphic" in2="blur" operator="over"></feComposite>
                    </filter>
                  </defs>
                  <g transform="translate(50, 50)">
                    <g>
                      <animateTransform attributeName="transform" calcMode="spline" dur="0.6s" keySplines="0.4 0 0.2 1; 0.4 0 0.2 1" repeatCount="indefinite" type="translate" values="0,0; 0,3; 0,0"></animateTransform>
                      <animateTransform additive="sum" attributeName="transform" dur="1.2s" repeatCount="indefinite" type="rotate" values="0; -2; 2; 0"></animateTransform>
                      <path d="M-15 -20 C-25 -20, -30 -10, -30 0 C-30 20, -20 35, 0 35 C20 35, 30 20, 30 0 C30 -10, 25 -20, 15 -20 Z" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="2.5"></path>
                      <path d="M-12 -5 Q-10 -8, -8 -5" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="2"></path>
                      <path d="M8 -5 Q10 -8, 12 -5" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="2"></path>
                      <path d="M-4 12 Q0 15, 4 12" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="2"></path>
                      <path d="M0 -35 L3 -30 L0 -25 L-3 -30 Z" fill="var(--accent)" filter="url(#emerald-glow)">
                        <animate attributeName="opacity" dur="0.6s" repeatCount="indefinite" values="0.6; 1; 0.6"></animate>
                        <animateTransform additive="sum" attributeName="transform" dur="0.6s" repeatCount="indefinite" type="scale" values="1; 1.2; 1"></animateTransform>
                      </path>
                    </g>
                    <g filter="url(#emerald-glow)" opacity="0.4">
                      <circle cx="0" cy="0" fill="none" r="38" stroke="var(--accent)" strokeDasharray="2, 6" strokeWidth="1">
                        <animate attributeName="r" dur="0.6s" repeatCount="indefinite" values="38; 45; 38"></animate>
                        <animate attributeName="opacity" dur="0.6s" repeatCount="indefinite" values="0.4; 0.1; 0.4"></animate>
                      </circle>
                      <circle cx="0" cy="0" fill="none" r="32" stroke="var(--accent)" strokeDasharray="4, 8" strokeWidth="1">
                        <animate attributeName="r" begin="0.1s" dur="0.6s" repeatCount="indefinite" values="32; 38; 32"></animate>
                        <animate attributeName="opacity" begin="0.1s" dur="0.6s" repeatCount="indefinite" values="0.3; 0.05; 0.3"></animate>
                      </circle>
                    </g>
                  </g>
                </svg>
              </div>
            </div>
            <span
              className="font-medium text-[16px] tracking-tight"
              style={{ color: '#E3E3E3' }}
            >
              Chachu AI
            </span>
          </div>

          {/* Collapse icon */}
          <button type="button"
            onClick={onToggle}
            className="btn-icon w-8 h-8 rounded-lg text-[#C4C7C5] hover:bg-white/5 hover:text-[#E3E3E3]"
            aria-label="Collapse menu"
            title="Collapse menu"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <path d="M9 3v18" />
            </svg>
          </button>
        </>
      )}
    </div>
  );
}
