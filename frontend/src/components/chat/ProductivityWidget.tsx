import { useState } from 'react';
import { motion } from 'framer-motion';

export interface ProductivityData {
  title: string;
  focusArea: string;
  estimatedTime: string;
  tasks: { id: string; task: string }[];
  reward?: string;
}

interface ProductivityWidgetProps {
  data: ProductivityData;
}

export default function ProductivityWidget({ data }: ProductivityWidgetProps) {
  const [completedTasks, setCompletedTasks] = useState<Set<string>>(new Set());

  const toggleTask = (id: string) => {
    setCompletedTasks(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) newSet.delete(id);
      else newSet.add(id);
      return newSet;
    });
  };

  const progress = data.tasks.length > 0 ? (completedTasks.size / data.tasks.length) * 100 : 0;
  const isComplete = progress === 100;

  return (
    <div 
      className="w-full max-w-lg rounded-2xl overflow-hidden shadow-xl"
      style={{
        background: 'linear-gradient(145deg, rgba(26,26,28,0.9), rgba(18,18,20,0.95))',
        border: '1px solid',
        borderColor: isComplete ? 'var(--border-accent)' : 'rgba(255,255,255,0.08)',
        boxShadow: isComplete ? '0 0 30px var(--accent-glow)' : '0 10px 30px rgba(0,0,0,0.5)',
        transition: 'all 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
        fontFamily: "'Poppins', sans-serif"
      }}
    >
      {/* Header */}
      <div className="p-5 border-b border-white/5 relative overflow-hidden">
        {/* Glow effect when complete */}
        {isComplete && (
          <div className="absolute inset-0 transition-opacity duration-1000" style={{ backgroundColor: 'var(--accent-glow)' }} />
        )}
        
        <div className="relative z-10 flex items-start justify-between">
          <div>
            <h3 className="text-lg font-semibold tracking-wide text-white/95 font-poppins flex items-center gap-2">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" style={{ color: 'var(--accent)' }}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              {data.title}
            </h3>
            <p className="text-[13px] text-white/50 mt-1 font-medium">{data.focusArea}</p>
          </div>
          <div className="flex flex-col items-end">
            <span className="px-2.5 py-1 rounded-md text-[11px] font-bold uppercase tracking-wider bg-white/5 border border-white/10" style={{ color: 'var(--accent)' }}>
              {data.estimatedTime}
            </span>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-5 relative h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
          <motion.div 
            className="absolute top-0 left-0 h-full rounded-full"
            style={{
              background: 'linear-gradient(90deg, var(--accent), var(--accent-light))',
              boxShadow: '0 0 10px var(--border-accent)',
            }}
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          />
        </div>
        <div className="flex justify-between items-center mt-2 text-[11px] font-medium text-white/40 uppercase tracking-wider">
          <span>Progress</span>
          <span className={isComplete ? "transition-colors duration-300" : ""} style={isComplete ? { color: 'var(--accent)' } : undefined}>
            {completedTasks.size} / {data.tasks.length}
          </span>
        </div>
      </div>

      {/* Task List */}
      <div className="p-3 space-y-1">
        {data.tasks.map((task) => {
          const checked = completedTasks.has(task.id);
          return (
            <button type="button"
              key={task.id}
              onClick={() => toggleTask(task.id)}
              className="w-full flex items-start gap-3 p-3 rounded-xl transition-colors duration-200 group text-left whitespace-normal"
              style={{
                background: checked ? 'var(--accent-glow)' : 'transparent',
                whiteSpace: 'normal'
              }}
            >
              <div 
                className="mt-0.5 w-5 h-5 rounded-md flex items-center justify-center flex-shrink-0 transition-all duration-200"
                style={{
                  border: checked ? 'none' : '2px solid rgba(255,255,255,0.15)',
                  background: checked ? 'var(--accent)' : 'transparent',
                }}
              >
                {checked && (
                  <motion.svg 
                    initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                    className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </motion.svg>
                )}
              </div>
              <span 
                className="text-[14px] leading-relaxed transition-all duration-200"
                style={{
                  color: checked ? 'rgba(255,255,255,0.4)' : 'rgba(255,255,255,0.85)',
                  textDecoration: checked ? 'line-through' : 'none',
                }}
              >
                {task.task}
              </span>
            </button>
          );
        })}
      </div>

      {/* Reward Section (Unlocked upon completion) */}
      {data.reward && (
        <div className="px-5 py-4 border-t border-white/5 bg-black/20">
          <div className="flex items-center gap-3">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-all duration-500 ${isComplete ? 'bg-amber-500/20 text-amber-400' : 'bg-white/5 text-white/20'}`}>
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-white/30">Reward Focus</p>
              <p className={`text-[13px] font-medium transition-all duration-500 ${isComplete ? 'text-amber-400 drop-shadow-md' : 'text-white/40'}`}>
                {isComplete ? 'Unlocked: ' : 'Lock in for: '} {data.reward}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
