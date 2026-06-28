import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import type { Conversation } from '../../hooks/useConversations';
import type { Message } from '../../types';
import { calculateDosti } from '../../utils/dosti';
import SidebarHeader from '../sidebar/SidebarHeader';
import SidebarFooter from '../sidebar/SidebarFooter';
import NavItem from '../sidebar/NavItem';
import ConvItem from '../sidebar/ConvItem';
import { fetchGlobalDosti } from '../../lib/api';
import type { DostiStats } from '../../utils/dosti';

interface Props {
  open: boolean;
  conversations: Conversation[];
  activeId: string;
  messages: Message[];
  onNewChat: () => void;
  onSwitch: (id: string) => void;
  onDelete: (id: string) => void;
  onOpenSettings: () => void;
  onToggle: () => void;
  onTogglePin: (id: string) => void;
}

// SVG icon helpers
const Icons = {
  Plus: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-full h-full">
      <path d="M12 5v14M5 12h14" />
    </svg>
  ),
  Chats: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-full h-full">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  ),
  Settings: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-full h-full">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  ),
};

export default function Sidebar({
  open, conversations, activeId, messages, onNewChat, onSwitch, onDelete, onOpenSettings, onToggle, onTogglePin,
}: Props) {
  const [chatToDelete, setChatToDelete] = useState<string | null>(null);
  const [dostiStats, setDostiStats] = useState<DostiStats>({
    score: 0, level: 1, title: 'Stranger', nextLevelScore: 100, prevLevelScore: 0, percentage: 0
  });

  // Fetch global dosti stats whenever conversations list changes or new messages are sent
  useEffect(() => {
    const sessionIds = conversations.map(c => c.id);
    if (sessionIds.length > 0) {
      fetchGlobalDosti(sessionIds)
        .then(setDostiStats)
        .catch(console.error);
    }
  }, [conversations, messages.length]); // trigger on new messages too so it updates live

  // Dynamic grouping logic
  const groupConversations = () => {
    const groups: { label: string; items: Conversation[] }[] = [
      { label: 'Pinned', items: [] },
      { label: 'Today', items: [] },
      { label: 'Yesterday', items: [] },
      { label: 'Previous 7 days', items: [] },
      { label: 'Previous 30 days', items: [] },
      { label: 'Older', items: [] },
    ];

    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const yesterdayStart = todayStart - 86400000;
    const prev7Start = todayStart - 7 * 86400000;
    const prev30Start = todayStart - 30 * 86400000;

    for (const conv of conversations) {
      if (conv.pinned) groups[0].items.push(conv);
      else if (conv.createdAt >= todayStart) groups[1].items.push(conv);
      else if (conv.createdAt >= yesterdayStart) groups[2].items.push(conv);
      else if (conv.createdAt >= prev7Start) groups[3].items.push(conv);
      else if (conv.createdAt >= prev30Start) groups[4].items.push(conv);
      else groups[5].items.push(conv);
    }

    return groups.filter(g => g.items.length > 0);
  };

  const confirmDelete = () => {
    if (chatToDelete) {
      onDelete(chatToDelete);
      setChatToDelete(null);
    }
  };

  return (
    <>
      {/* Mobile backdrop */}
      {open && (
        <div
          className="fixed inset-0 bg-black/60 z-20 md:hidden"
          onClick={onToggle}
          aria-hidden="true"
        />
      )}

      <aside
        className={`
          fixed md:relative z-30 md:z-auto
          flex flex-col h-full bg-[#18181A]/80 backdrop-blur-xl border-r border-white/5
          transition-all duration-300 ease-in-out shadow-[4px_0_24px_rgba(0,0,0,0.5)] overflow-hidden
          ${open ? 'w-[260px] translate-x-0' : 'w-[72px] -translate-x-full md:translate-x-0'}
        `}
        aria-label="Sidebar"
      >
        {/* Header */}
        <SidebarHeader onToggle={onToggle} collapsed={!open} />

        {/* Nav items */}
        <div className={`pt-2 pb-2 space-y-2 ${open ? 'px-3' : 'px-0 flex flex-col items-center'}`}>
          {/* Gemini-style New Chat Button */}
          <button type="button"
            onClick={onNewChat}
            title={!open ? "New chat" : undefined}
            className={`group relative flex items-center gap-3 py-2.5 rounded-full bg-[#1E1F22] hover:bg-white/10 text-[#C4C7C5] font-medium transition-all duration-200 ${!open ? 'w-10 h-10 justify-center !p-0' : 'w-full px-4'}`}
          >
            <div className="w-4 h-4 opacity-80">
              <Icons.Plus />
            </div>
            {open && <span className="tracking-wide text-[14px]">New chat</span>}
          </button>

          <div className={`pt-2 space-y-0.5 ${!open ? 'flex flex-col items-center w-full' : 'w-full'}`}>
            <NavItem
              icon={<Icons.Chats />}
              label="Chats"
              active
              onClick={() => {}}
              collapsed={!open}
            />
          </div>
        </div>

        {/* Divider */}
        <div className={`my-3 border-t border-white/5 ${!open ? 'mx-2' : 'mx-4'}`} />

        {/* Conversation list with dynamic grouping */}
        <div className={`flex-1 overflow-y-auto px-2 pb-2 space-y-0.5 relative ${!open ? 'hidden' : ''}`}>
          {conversations.length === 0 ? (
            <div className="flex flex-col items-center justify-center pt-10 gap-2">
              <svg className="w-8 h-8 opacity-20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
              <p className="text-[11px] text-center" style={{ color: 'var(--text-muted)' }}>
                No conversations yet.<br />Start a new chat!
              </p>
            </div>
          ) : (
            groupConversations().map((group, groupIdx) => (
              <div key={group.label} className={groupIdx > 0 ? "mt-4" : "mt-2"}>
                <div className="flex items-center px-2 mb-1.5 mt-2">
                  <span className="text-[11px] font-semibold text-[var(--text-muted)] tracking-wide">
                    {group.label}
                  </span>
                </div>
                <div className="space-y-0.5">
                  {group.items.map(conv => (
                    <ConvItem
                      key={conv.id}
                      conv={conv}
                      active={conv.id === activeId}
                      onSwitch={onSwitch}
                      onDelete={(id) => setChatToDelete(id)}
                      onTogglePin={onTogglePin}
                    />
                  ))}
                </div>
              </div>
            ))
          )}

          {/* Delete Confirmation Popup */}
          {chatToDelete && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
              <div
                className="w-full max-w-sm bg-[var(--surface)] border border-[var(--border)] rounded-xl p-5 shadow-2xl"
                style={{ animation: 'msg-enter 0.15s ease-out forwards' }}
              >
                <h3 className="text-[14px] font-medium text-[var(--text-primary)] mb-1">Delete chat?</h3>
                <p className="text-[13px] text-[var(--text-secondary)] mb-5">
                  This action cannot be undone.
                </p>
                <div className="flex items-center justify-end gap-2">
                  <button type="button"
                    onClick={() => setChatToDelete(null)}
                    className="btn-ghost"
                  >
                    Cancel
                  </button>
                  <button type="button"
                    onClick={confirmDelete}
                    className="px-3 py-2 rounded-lg text-[13px] font-medium text-white bg-red-600 hover:bg-red-700 transition-colors"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Dosti Meter */}
        {open && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="px-4 py-3.5 mx-3 mb-3 rounded-2xl relative overflow-hidden border border-[var(--accent)]/20 group cursor-default shadow-[0_4px_20px_rgba(0,0,0,0.3)] backdrop-blur-xl"
            style={{
              background: 'linear-gradient(145deg, rgba(20,20,25,0.95) 0%, rgba(30,30,40,0.85) 100%)',
            }}
          >
            {/* Animated neon glow background */}
            <div className="absolute -inset-10 opacity-0 group-hover:opacity-20 transition-opacity duration-1000 blur-2xl pointer-events-none"
                 style={{ background: 'radial-gradient(circle, var(--accent) 0%, transparent 70%)' }} />

            <div className="flex justify-between items-end mb-2.5 relative z-10">
              <div className="flex flex-col gap-0.5">
                <span className="text-[9px] font-black tracking-[0.2em] text-white/40 uppercase">Global Rank</span>
                <span className="text-[14px] font-bold text-white tracking-wide">{dostiStats.title}</span>
              </div>
              <div className="flex items-center gap-1.5 bg-black/40 px-2 py-0.5 rounded-md border border-white/5 shadow-inner">
                <span className="text-[10px] font-bold text-accent" style={{ color: 'var(--accent)', textShadow: '0 0 10px var(--accent)' }}>LVL {dostiStats.level}</span>
              </div>
            </div>

            <div className="w-full bg-black/60 h-2.5 rounded-full overflow-hidden border border-white/10 shadow-inner relative z-10 p-[1px]">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${dostiStats.percentage}%` }}
                transition={{ duration: 1, ease: 'easeOut', type: 'spring' }}
                className="h-full rounded-full relative" 
                style={{ 
                  background: 'linear-gradient(90deg, var(--accent) 0%, var(--accent-light, #fff) 100%)',
                  boxShadow: '0 0 12px var(--accent)'
                }}
              >
                {/* Inner shine */}
                <div className="absolute inset-0 bg-white/20 rounded-full" />
              </motion.div>
            </div>

            <div className="flex justify-between items-center text-[10px] font-semibold text-white/40 uppercase mt-2 relative z-10 px-0.5">
              <span>{dostiStats.score} XP</span>
              {dostiStats.level < 5 ? (
                <span className="text-white/30">{dostiStats.nextLevelScore} XP</span>
              ) : (
                <span className="text-accent" style={{ color: 'var(--accent)' }}>MAXED</span>
              )}
            </div>
          </motion.div>
        )}

        {/* Footer */}
        <div className={!open ? 'mt-auto' : ''}>
          <SidebarFooter collapsed={!open} onOpenSettings={onOpenSettings} />
        </div>
      </aside>
    </>
  );
}
