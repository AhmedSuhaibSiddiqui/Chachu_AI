import type { Conversation } from '../../hooks/useConversations';

interface Props {
  conv: Conversation;
  active: boolean;
  onSwitch: (id: string) => void;
  onDelete: (id: string) => void;
  onTogglePin: (id: string) => void;
}

export default function ConvItem({ conv, active, onSwitch, onDelete, onTogglePin }: Props) {
  return (
    <div className="group relative flex items-center">
      <button type="button"
        className={`flex-1 flex items-center min-w-0 px-3 py-2.5 rounded-full transition-colors ${active ? 'bg-[#282A2C] text-[#E3E3E3]' : 'text-[#C4C7C5] hover:bg-white/5 hover:text-[#E3E3E3]'}`}
        onClick={() => onSwitch(conv.id)}
        aria-current={active ? 'page' : undefined}
      >
        <p className="text-[13px] font-medium truncate leading-snug w-full text-left">
          {conv.title}
        </p>
      </button>

      {/* Pin / Delete icons */}
      <div className={`absolute right-3 flex items-center gap-1 transition-opacity duration-150 ${conv.pinned ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
        <button type="button"
          className={`btn-icon w-6 h-6 rounded-md hover:text-[#E3E3E3] ${conv.pinned ? 'text-accent' : 'text-[#C4C7C5]'}`}
          onClick={e => { e.stopPropagation(); onTogglePin(conv.id); }}
          aria-label={conv.pinned ? "Unpin conversation" : "Pin conversation"}
          title={conv.pinned ? "Unpin" : "Pin"}
        >
          {/* Gemini-style Pin Icon */}
          <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill={conv.pinned ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2">
            <path d="M12 2L12 10 M8 2L16 2 M8 10L16 10 M12 10L12 22 M9 22L15 22" />
            <path d="M12 17v5M9 10l-1.5 5h9l-1.5-5M9 5h6v5H9z" strokeLinejoin="round" />
          </svg>
        </button>
        <button type="button"
          className="btn-icon w-6 h-6 rounded-md text-red-400 hover:text-red-300"
          onClick={e => { e.stopPropagation(); onDelete(conv.id); }}
          aria-label="Delete conversation"
          title="Delete"
        >
          <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  );
}
