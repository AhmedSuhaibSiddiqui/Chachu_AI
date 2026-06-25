import { useState } from 'react';
import { ChevronRight } from 'lucide-react';

export interface QuizData {
  question: string;
  options: string[];
  allowCustom?: boolean;
}

interface QuizWidgetProps {
  quiz: QuizData;
  onSend?: (text: string) => void;
  loading?: boolean;
}

export default function QuizWidget({ quiz, onSend, loading }: QuizWidgetProps) {
  const [customInput, setCustomInput] = useState('');
  const [submittedValue, setSubmittedValue] = useState<string | null>(null);

  const handleOptionClick = (option: string) => {
    if (loading || submittedValue) return;
    setSubmittedValue(option);
    if (onSend) onSend(option);
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (loading || submittedValue) return;
    const val = customInput.trim();
    if (val) {
      setSubmittedValue(val);
      if (onSend) onSend(val);
    }
  };

  return (
    <div 
      className="w-full max-w-sm rounded-xl overflow-hidden mt-4 shadow-lg border" 
      style={{ 
        background: '#1A1A1C', 
        borderColor: '#3F3F46',
        fontFamily: "'Inter', sans-serif",
        whiteSpace: 'normal',
        textAlign: 'left'
      }}
    >
      <div className="p-4 flex items-center gap-2" style={{ borderBottom: '1px solid #3F3F46', background: '#202022' }}>
        <div className="w-2 h-2 rounded-full" style={{ background: '#10B981' }} />
        <h4 className="text-[15px] font-semibold" style={{ color: '#E4E4E7' }}>
          {quiz.question}
        </h4>
      </div>

      {submittedValue ? (
        <div className="p-4 flex items-center gap-3">
          {loading ? (
            <>
              <div className="w-4 h-4 border-2 border-t-transparent rounded-full animate-spin" style={{ borderColor: '#10B981', borderTopColor: 'transparent' }} />
              <span className="text-[14px] italic" style={{ color: '#A1A1AA' }}>Thinking...</span>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="#10B981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 6L9 17l-5-5" />
              </svg>
              <span className="text-[14.5px] font-medium" style={{ color: '#10B981' }}>{submittedValue}</span>
            </div>
          )}
        </div>
      ) : (
        <div className="flex flex-col p-2 gap-1.5">
          {quiz.options.map((opt, i) => (
            <button type="button"
              key={i}
              onClick={() => handleOptionClick(opt)}
              disabled={loading}
              className="flex items-center justify-between px-3 py-3 rounded-lg text-left transition-all duration-200 group border"
              style={{ color: '#E4E4E7', borderColor: 'transparent', background: 'rgba(255,255,255,0.02)', opacity: loading ? 0.5 : 1, cursor: loading ? 'not-allowed' : 'pointer' }}
              onMouseEnter={e => { 
                if (loading) return;
                e.currentTarget.style.background = 'rgba(16, 185, 129, 0.08)';
                e.currentTarget.style.borderColor = 'rgba(16, 185, 129, 0.3)';
              }}
              onMouseLeave={e => { 
                if (loading) return;
                e.currentTarget.style.background = 'rgba(255,255,255,0.02)';
                e.currentTarget.style.borderColor = 'transparent';
              }}
            >
              <span className="text-[14.5px] font-medium">{opt}</span>
              <ChevronRight className="w-4 h-4 opacity-50 group-hover:opacity-100 group-hover:translate-x-1 transition-all duration-200" style={{ color: '#10B981' }} />
            </button>
          ))}

          {quiz.allowCustom && (
            <form onSubmit={handleCustomSubmit} className="mt-2 px-1 pb-1 relative">
              <input
                type="text"
                placeholder="Or specify..."
                value={customInput}
                onChange={e => setCustomInput(e.target.value)}
                disabled={loading}
                className="w-full text-[14px] bg-transparent border-b-2 pb-2 px-1 focus:outline-none transition-colors"
                style={{ color: '#E4E4E7', borderColor: '#3F3F46', fontFamily: "'Inter', sans-serif", opacity: loading ? 0.5 : 1 }}
                onFocus={e => { if (!loading) e.currentTarget.style.borderColor = '#10B981' }}
                onBlur={e => { if (!loading) e.currentTarget.style.borderColor = '#3F3F46' }}
              />
              {customInput.trim() && !loading && (
                <button 
                  type="submit" 
                  className="absolute right-1 bottom-3 bg-[#10B981] text-[#18181A] text-[11px] font-bold px-2 py-0.5 rounded transition-transform hover:scale-105"
                >
                  ENTER
                </button>
              )}
            </form>
          )}
        </div>
      )}
    </div>
  );
}
