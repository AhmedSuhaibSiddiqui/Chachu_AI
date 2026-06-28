import { useState, useCallback, useEffect, useRef } from 'react';
import { MotionConfig } from 'framer-motion';
import { useConversations } from './hooks/useConversations';
import { useChat } from './hooks/useChat';
import { generateDynamicTitle } from './utils/title';
import { applyTheme } from './utils/theme';
import Sidebar from './components/layout/Sidebar';
import SettingsPanel from './components/layout/SettingsPanel';
import ChatWindow from './components/chat/ChatWindow';
import { ArtifactProvider, useArtifact } from './contexts/ArtifactContext';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import LandingPage from './components/layout/LandingPage';
import ArtifactViewer from './components/artifacts/ArtifactViewer';

function AppContent() {
  const { user, loading: authLoading } = useAuth();

  useEffect(() => {
    const saved = localStorage.getItem('active_theme') || 'emerald';
    applyTheme(saved);
  }, []);
  const {
    conversations, activeId, newConversation, switchTo, updateTitle, deleteConversation, togglePin,
  } = useConversations();

  const [sidebarOpen, setSidebarOpen] = useState(window.innerWidth >= 768);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [muted, setMuted] = useState(false);

  const handleFirstMessage = useCallback((text: string) => {
    const title = generateDynamicTitle(text);
    updateTitle(activeId, title);
  }, [activeId, updateTitle]);

  const {
    messages, loading, tone, nickname, initialized, send, stop, removeMessagesFrom, setTone,
  } = useChat(activeId, handleFirstMessage);

  const handleNewChat = useCallback(() => {
    newConversation();
    if (window.innerWidth < 768) setSidebarOpen(false);
  }, [newConversation]);

  const handleSwitch = useCallback((id: string) => {
    switchTo(id);
    if (window.innerWidth < 768) setSidebarOpen(false);
  }, [switchTo]);

  const { activeBlocks } = useArtifact();
  const hasActiveArtifact = activeBlocks.length > 0;

  // States & Refs for resizing the main workspace (Chat vs Artifact)
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const artifactContainerRef = useRef<HTMLDivElement>(null);
  const [chatWidth, setChatWidth] = useState<number>(50); // percentage (30 to 70)
  const [isResizing, setIsResizing] = useState<boolean>(false);

  useEffect(() => {
    if (!isResizing) return;

    const handleMouseMove = (e: MouseEvent) => {
      if (!chatContainerRef.current || !artifactContainerRef.current) return;
      const chatRect = chatContainerRef.current.getBoundingClientRect();
      const artifactRect = artifactContainerRef.current.getBoundingClientRect();
      const totalWidth = chatRect.width + artifactRect.width;
      const newChatWidthPercent = ((e.clientX - chatRect.left) / totalWidth) * 100;
      setChatWidth(Math.max(30, Math.min(70, newChatWidthPercent)));
    };

    const handleMouseUp = () => {
      setIsResizing(false);
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (!chatContainerRef.current || !artifactContainerRef.current || e.touches.length === 0) return;
      const chatRect = chatContainerRef.current.getBoundingClientRect();
      const artifactRect = artifactContainerRef.current.getBoundingClientRect();
      const totalWidth = chatRect.width + artifactRect.width;
      const newChatWidthPercent = ((e.touches[0].clientX - chatRect.left) / totalWidth) * 100;
      setChatWidth(Math.max(30, Math.min(70, newChatWidthPercent)));
    };

    const handleTouchEnd = () => {
      setIsResizing(false);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
    };
  }, [isResizing]);

  if (authLoading) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-[#1A1A1A]">
        <div className="flex flex-col items-center gap-5 text-center">
          <div className="relative flex items-center justify-center w-14 h-14">
            <svg className="animate-spin w-full h-full text-[#8A2BE2]" viewBox="0 0 100 100" style={{ animationDuration: '2.5s' }}>
              <circle cx="50" cy="50" r="40" stroke="currentColor" strokeWidth="5" strokeDasharray="15 10" fill="none" opacity="0.15" />
              <circle cx="50" cy="50" r="40" stroke="currentColor" strokeWidth="5" strokeDasharray="35 115" fill="none" strokeLinecap="round" />
            </svg>
            <div className="absolute w-5 h-5 rounded-full bg-[#8A2BE2] animate-pulse shadow-[0_0_15px_#8A2BE2]" />
          </div>
          <span className="text-white/50 text-[11px] font-bold uppercase tracking-widest animate-pulse mt-1">Validating session...</span>
        </div>
      </div>
    );
  }

  // Enforce landing page login if user is not authenticated
  if (!user) {
    return <LandingPage sessionId={activeId} />;
  }

  return (
    <div className={`flex h-dvh overflow-hidden ${isResizing ? 'select-none' : ''}`} style={{ background: 'var(--bg)' }}>
      <Sidebar
        open={sidebarOpen}
        conversations={conversations}
        activeId={activeId}
        messages={messages}
        onNewChat={handleNewChat}
        onSwitch={handleSwitch}
        onDelete={id => deleteConversation(id, activeId)}
        onOpenSettings={() => setSettingsOpen(true)}
        onToggle={() => setSidebarOpen(prev => !prev)}
        onTogglePin={togglePin}
      />

      <div 
        ref={chatContainerRef}
        className="relative min-w-0 flex flex-col overflow-hidden"
        style={{
          width: hasActiveArtifact ? `${chatWidth}%` : '100%',
          flexBasis: hasActiveArtifact ? `${chatWidth}%` : 'auto',
          flexGrow: hasActiveArtifact ? 0 : 1,
          transition: isResizing ? 'none' : 'width 0.3s cubic-bezier(0.2, 0.8, 0.2, 1), flex-basis 0.3s cubic-bezier(0.2, 0.8, 0.2, 1)'
        }}
      >
        <ChatWindow
          sessionId={activeId}
          messages={messages}
          loading={loading}
          tone={tone}
          nickname={nickname || user.username}
          initialized={initialized}
          send={send}
          stop={stop}
          removeMessagesFrom={removeMessagesFrom}
          sidebarOpen={sidebarOpen}
          muted={muted}
          onToggleSidebar={() => setSidebarOpen(s => !s)}
        />
      </div>

      {/* Workspace Split Resizer Handle */}
      {hasActiveArtifact && (
        <div
          onMouseDown={() => setIsResizing(true)}
          onTouchStart={() => setIsResizing(true)}
          className="hidden lg:flex relative w-1.5 hover:w-2 bg-[#181824] hover:bg-accent/40 active:bg-accent cursor-col-resize transition-all duration-150 flex-shrink-0 z-20 items-center justify-center group"
          style={{
            borderColor: isResizing ? 'var(--accent)' : 'rgba(255,255,255,0.05)',
            borderLeftWidth: '1px',
            borderRightWidth: '1px',
            boxShadow: isResizing ? '0 0 12px var(--accent-glow)' : 'none',
          }}
        >
          {/* Cyberpunk grip indicator dots */}
          <div className="absolute top-1/2 -translate-y-1/2 w-[2px] h-8 bg-white/20 group-hover:bg-accent group-active:bg-accent rounded-full transition-colors flex flex-col justify-between py-1">
            <span className="w-full h-[2px] bg-current rounded-full" />
            <span className="w-full h-[2px] bg-current rounded-full" />
            <span className="w-full h-[2px] bg-current rounded-full" />
          </div>
        </div>
      )}

      {/* Artifact Viewer Split Pane */}
      {hasActiveArtifact && (
        <div 
          ref={artifactContainerRef}
          className="hidden lg:flex min-w-0 overflow-hidden relative shadow-2xl z-10"
          style={{
            width: `${100 - chatWidth}%`,
            flexBasis: `${100 - chatWidth}%`,
            flexGrow: 0,
            transition: isResizing ? 'none' : 'width 0.3s cubic-bezier(0.2, 0.8, 0.2, 1), flex-basis 0.3s cubic-bezier(0.2, 0.8, 0.2, 1)'
          }}
        >
          <ArtifactViewer />
        </div>
      )}

      {/* Mobile Artifact Viewer Modal */}
      {hasActiveArtifact && (
        <div className="lg:hidden fixed inset-0 z-[100] flex flex-col bg-[#12121a]">
          <ArtifactViewer />
        </div>
      )}

      <SettingsPanel
        open={settingsOpen}
        tone={tone}
        muted={muted}
        onClose={() => setSettingsOpen(false)}
        onToneChange={t => { void setTone(t); }}
        onMuteToggle={() => setMuted(m => !m)}
      />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <ArtifactProvider>
        <MotionConfig reducedMotion="user">
          <AppContent />
        </MotionConfig>
      </ArtifactProvider>
    </AuthProvider>
  );
}
