import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';

interface EditPromptModalProps {
  initialText: string;
  onSave: (newText: string) => void;
  onCancel: () => void;
}

export default function EditPromptModal({ initialText, onSave, onCancel }: EditPromptModalProps) {
  const [text, setText] = useState(initialText);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    // Auto-focus and place cursor at the end
    if (textareaRef.current) {
      textareaRef.current.focus();
      textareaRef.current.setSelectionRange(textareaRef.current.value.length, textareaRef.current.value.length);
    }
    
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCancel();
      } else if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        if (text.trim()) {
          onSave(text);
        }
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [text, onCancel, onSave]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      onClick={onCancel}
    >
      <motion.div
        initial={{ scale: 0.95, y: 10, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.95, y: 10, opacity: 0 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        className="w-full max-w-2xl overflow-hidden rounded-2xl shadow-2xl"
        style={{
          background: 'rgba(26, 26, 28, 0.85)',
          border: '1px solid rgba(16, 185, 129, 0.2)',
          boxShadow: '0 0 40px rgba(0, 0, 0, 0.5), 0 0 20px rgba(16, 185, 129, 0.05)',
          backdropFilter: 'blur(16px)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-white/5 flex items-center justify-between">
          <h3 className="text-sm font-semibold tracking-wide text-[#E4E4E7] font-poppins flex items-center gap-2">
            <svg className="w-4 h-4 text-[#10B981]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
            Edit Prompt
          </h3>
          <button type="button" 
            onClick={onCancel}
            className="p-1 rounded-md text-white/40 hover:text-white/80 hover:bg-white/10 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        
        <div className="p-5">
          <textarea
            ref={textareaRef}
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="w-full min-h-[120px] max-h-[40vh] bg-transparent text-[#E4E4E7] text-[15px] leading-relaxed resize-none focus:outline-none placeholder-white/20 custom-scrollbar"
            placeholder="What's on your mind?"
            style={{ fontFamily: "'Inter', sans-serif" }}
          />
        </div>
        
        <div className="px-5 py-4 bg-black/20 flex items-center justify-between border-t border-white/5">
          <span className="text-[11px] text-white/30 tracking-wider font-medium">
            ESC to cancel &bull; ENTER to save
          </span>
          <div className="flex items-center gap-3">
            <button type="button"
              onClick={onCancel}
              className="px-4 py-2 rounded-lg text-sm font-medium text-white/60 hover:text-white/90 hover:bg-white/5 transition-colors"
            >
              Cancel
            </button>
            <button type="button"
              onClick={() => text.trim() && onSave(text)}
              disabled={!text.trim()}
              className="px-5 py-2 rounded-lg text-sm font-medium text-white transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
              style={{
                background: text.trim() ? 'linear-gradient(to right, #10B981, #059669)' : 'rgba(255,255,255,0.1)',
                boxShadow: text.trim() ? '0 4px 15px -3px rgba(16, 185, 129, 0.4)' : 'none',
              }}
            >
              Save & Send
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
