export function ListeningIcon({ className = "w-full h-full" }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" className={className}>
      <g transform="translate(50, 50)">
        <g>
          <animateTransform attributeName="transform" dur="4s" repeatCount="indefinite" type="rotate" values="-2 0 0; 2 0 0; -2 0 0" />
          <path d="M-15 -20 C-25 -20, -30 -10, -30 0 C-30 20, -20 35, 0 35 C20 35, 30 20, 30 0 C30 -10, 25 -20, 15 -20 Z" fill="none" stroke="#E4E4E7" strokeLinecap="round" strokeWidth="2.5" />
          <path d="M-12 -3 Q-10 -6, -8 -3" fill="none" stroke="#E4E4E7" strokeLinecap="round" strokeWidth="2.5" />
          <path d="M8 -3 Q10 -6, 12 -3" fill="none" stroke="#E4E4E7" strokeLinecap="round" strokeWidth="2.5" />
          <path d="M-4 10 Q0 14, 4 10" fill="none" stroke="#E4E4E7" strokeLinecap="round" strokeWidth="2" />
        </g>
        <g fill="none" stroke="var(--accent)" strokeLinecap="round" strokeWidth="1.5">
          <path d="M35 -5 Q42 0, 35 5" opacity="0">
            <animate attributeName="opacity" dur="2s" repeatCount="indefinite" values="0;1;0" />
            <animate attributeName="d" dur="2s" repeatCount="indefinite" values="M35 -5 Q42 0, 35 5; M38 -8 Q48 0, 38 8; M35 -5 Q42 0, 35 5" />
          </path>
          <path d="M-35 -5 Q-42 0, -35 5" opacity="0">
            <animate attributeName="opacity" begin="1s" dur="2s" repeatCount="indefinite" values="0;1;0" />
            <animate attributeName="d" begin="1s" dur="2s" repeatCount="indefinite" values="M-35 -5 Q-42 0, -35 5; M-38 -8 Q-48 0, -38 8; M-35 -5 Q-42 0, -35 5" />
          </path>
        </g>
      </g>
    </svg>
  );
}

export function ThinkingIcon({ className = "w-full h-full" }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" className={className}>
      <defs>
        <filter height="140%" id="glow" width="140%" x="-20%" y="-20%">
          <feGaussianBlur result="blur" stdDeviation="1.5" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>
      <g transform="translate(50, 50)">
        <path d="M-15 -20 C-25 -20, -30 -10, -30 0 C-30 20, -20 35, 0 35 C20 35, 30 20, 30 0 C30 -10, 25 -20, 15 -20 Z" fill="none" stroke="#E4E4E7" strokeLinecap="round" strokeWidth="2.5">
          <animateTransform attributeName="transform" dur="3s" repeatCount="indefinite" type="scale" values="1,1; 1.02,0.98; 1,1" />
        </path>
        <path d="M-12 -5 Q-10 -7, -8 -5" fill="none" stroke="#E4E4E7" strokeLinecap="round" strokeWidth="2" />
        <path d="M8 -5 Q10 -7, 12 -5" fill="none" stroke="#E4E4E7" strokeLinecap="round" strokeWidth="2" />
        <g filter="url(#glow)">
          <circle cx="0" cy="0" fill="none" opacity="0.3" r="42" stroke="var(--accent)" strokeDasharray="2, 10" strokeWidth="1">
            <animateTransform attributeName="transform" dur="10s" from="0 0 0" repeatCount="indefinite" to="360 0 0" type="rotate" />
          </circle>
          <circle cx="0" cy="0" fill="none" opacity="0.5" r="38" stroke="var(--accent)" strokeDasharray="1, 15" strokeWidth="1.5">
            <animateTransform attributeName="transform" dur="15s" from="360 0 0" repeatCount="indefinite" to="0 0 0" type="rotate" />
          </circle>
        </g>
        <path d="M-5 35 Q-10 25, -12 18" fill="none" stroke="#E4E4E7" strokeLinecap="round" strokeWidth="2">
          <animateTransform attributeName="transform" dur="3s" repeatCount="indefinite" type="translate" values="0,0; 0,-2; 0,0" />
        </path>
      </g>
    </svg>
  );
}

export function TypingIcon({ className = "w-full h-full" }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" className={className}>
      <g transform="translate(50, 45)">
        <path d="M-15 -20 C-25 -20, -30 -10, -30 0 C-30 20, -20 35, 0 35 C20 35, 30 20, 30 0 C30 -10, 25 -20, 15 -20 Z" fill="none" stroke="#E4E4E7" strokeLinecap="round" strokeWidth="2.5">
          <animate attributeName="d" dur="0.4s" repeatCount="indefinite" values="M-15 -20 C-25 -20, -30 -10, -30 0 C-30 20, -20 35, 0 35 C20 35, 30 20, 30 0 C30 -10, 25 -20, 15 -20 Z; M-15 -20 C-25 -20, -30 -10, -30 1 C-30 21, -20 36, 0 36 C20 36, 30 21, 30 1 C30 -10, 25 -20, 15 -20 Z; M-15 -20 C-25 -20, -30 -10, -30 0 C-30 20, -20 35, 0 35 C20 35, 30 20, 30 0 C30 -10, 25 -20, 15 -20 Z" />
        </path>
        <circle cx="-10" cy="-5" fill="#E4E4E7" r="3" />
        <circle cx="10" cy="-5" fill="#E4E4E7" r="3" />
        <g fill="none" stroke="#E4E4E7" strokeLinecap="round" strokeWidth="2">
          <path d="M-15 25 Q-20 35, -15 45">
            <animate attributeName="d" dur="0.2s" repeatCount="indefinite" values="M-15 25 Q-20 35, -15 45; M-15 25 Q-18 32, -12 43; M-15 25 Q-20 35, -15 45" />
          </path>
          <path d="M15 25 Q20 35, 15 45">
            <animate attributeName="d" begin="0.1s" dur="0.25s" repeatCount="indefinite" values="M15 25 Q20 35, 15 45; M15 25 Q18 32, 12 43; M15 25 Q20 35, 15 45" />
          </path>
        </g>
        <g transform="translate(0, 45)">
          <rect fill="none" height="12" opacity="0.4" rx="2" stroke="var(--accent)" strokeWidth="1" width="50" x="-25" y="0" />
          <circle cx="-15" cy="6" fill="var(--accent)" r="2">
            <animate attributeName="opacity" dur="0.2s" repeatCount="indefinite" values="0;1;0" />
          </circle>
          <circle cx="5" cy="6" fill="var(--accent)" r="2">
            <animate attributeName="opacity" begin="0.1s" dur="0.25s" repeatCount="indefinite" values="0;1;0" />
          </circle>
          <circle cx="15" cy="6" fill="var(--accent)" r="2">
            <animate attributeName="opacity" begin="0.05s" dur="0.3s" repeatCount="indefinite" values="0;1;0" />
          </circle>
        </g>
      </g>
    </svg>
  );
}

export function IdleIcon({ className = "w-full h-full" }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" className={className}>
      <defs>
        <filter height="140%" id="emerald-glow" width="140%" x="-20%" y="-20%">
          <feGaussianBlur result="blur" stdDeviation="1.5" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>
      <g transform="translate(50, 50)">
        <g>
          <animateTransform attributeName="transform" dur="3s" repeatCount="indefinite" type="translate" values="0,0; 0,-2; 0,0" />
          <path d="M-15 -20 C-25 -20, -30 -10, -30 0 C-30 20, -20 35, 0 35 C20 35, 30 20, 30 0 C30 -10, 25 -20, 15 -20 Z" fill="none" stroke="#E4E4E7" strokeLinecap="round" strokeWidth="2.5" />
          <g fill="#E4E4E7">
            <ellipse cx="-10" cy="-5" rx="3" ry="3">
              <animate attributeName="ry" dur="4s" repeatCount="indefinite" values="3;0.3;3" />
            </ellipse>
            <ellipse cx="10" cy="-5" rx="3" ry="3">
              <animate attributeName="ry" dur="4s" repeatCount="indefinite" values="3;0.3;3" />
            </ellipse>
          </g>
          <path d="M-6 8 Q0 14, 6 8" fill="none" stroke="#E4E4E7" strokeLinecap="round" strokeWidth="2">
            <animate attributeName="d" dur="3s" repeatCount="indefinite" values="M-6 8 Q0 14, 6 8; M-7 7 Q0 15, 7 7; M-6 8 Q0 14, 6 8" />
          </path>
          <path d="M0 -35 L3 -30 L0 -25 L-3 -30 Z" fill="var(--accent)" filter="url(#emerald-glow)">
            <animate attributeName="opacity" dur="2s" repeatCount="indefinite" values="0.4;1;0.4" />
            <animateTransform additive="sum" attributeName="transform" dur="2s" repeatCount="indefinite" type="scale" values="0.9;1.1;0.9" />
          </path>
        </g>
        <circle cx="0" cy="0" fill="none" opacity="0.2" r="42" stroke="var(--accent)" strokeDasharray="2, 8" strokeWidth="0.5">
          <animateTransform attributeName="transform" dur="20s" from="0 0 0" repeatCount="indefinite" to="360 0 0" type="rotate" />
        </circle>
      </g>
    </svg>
  );
}
