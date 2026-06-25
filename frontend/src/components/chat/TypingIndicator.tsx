/**
 * TypingIndicator — Animated three-dot loading indicator.
 * Shown in the chat while the bot is generating a reply.
 */
export default function TypingIndicator() {
  return (
    <div className="flex justify-start mb-4 msg-enter">
      <div className="flex items-end gap-3">
        {/* Bot avatar */}
        <div
          className="w-7 h-7 rounded-md flex-shrink-0 flex items-center justify-center"
          style={{
            background: 'linear-gradient(135deg, rgba(16,185,129,0.15), rgba(5,150,105,0.05))',
            border:     '1px solid rgba(16,185,129,0.2)',
            boxShadow:  '0 2px 8px rgba(16,185,129,0.1)',
            marginBottom: 2,
          }}
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--accent-light)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 2v4" />
            <path d="M12 18v4" />
            <path d="m4.93 4.93 2.83 2.83" />
            <path d="m16.24 16.24 2.83 2.83" />
            <path d="M2 12h4" />
            <path d="M18 12h4" />
            <path d="m4.93 19.07 2.83-2.83" />
            <path d="m16.24 7.76 2.83-2.83" />
          </svg>
        </div>

        {/* Dots */}
        <div
          className="flex items-center justify-center gap-[5px] px-[18px] py-[14px] rounded-[20px] rounded-bl-sm"
          style={{
            background: 'rgba(30,30,30,0.8)',
            border:     '1px solid rgba(255,255,255,0.04)',
            boxShadow:  '0 4px 12px rgba(0,0,0,0.2)',
          }}
        >
          <span className="typing-dot" />
          <span className="typing-dot" />
          <span className="typing-dot" />
        </div>
      </div>
    </div>
  );
}
