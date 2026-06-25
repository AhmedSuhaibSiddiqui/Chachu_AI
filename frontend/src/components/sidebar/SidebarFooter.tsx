import { useAuth } from '../../contexts/AuthContext';

// Sidebar footer: user avatar + name + status
interface Props {
  collapsed?: boolean;
  onOpenSettings?: () => void;
}

export default function SidebarFooter({ collapsed, onOpenSettings }: Props) {
  const { user, logout } = useAuth();

  if (!user) return null;

  return (
    <div
      className={`flex items-center ${collapsed ? 'flex-col gap-4 py-4' : 'justify-between px-4 py-3.5'} mt-auto`}
    >
      <div className={`flex items-center ${collapsed ? 'justify-center' : 'gap-3'} min-w-0 flex-1`}>
        {/* Avatar */}
        <div
          className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
          style={{
            background: 'linear-gradient(135deg, #1A1A1A, #000000)',
            border: '1px solid rgba(255,255,255,0.1)',
          }}
        >
          <img 
            src={`https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(user.username)}&backgroundColor=transparent`} 
            alt={user.username} 
            className="w-full h-full rounded-full object-cover"
          />
        </div>

        {!collapsed && (
          <div className="flex flex-col min-w-0 flex-1">
            <span className="text-[13.5px] font-medium text-[#E3E3E3] truncate">
              {user.preferences?.display_name || user.username}
            </span>
            <span className="text-[11px] text-[#C4C7C5] truncate">
              {user.email}
            </span>
          </div>
        )}
      </div>

      <div className={`flex items-center gap-1 ${collapsed ? 'flex-col' : ''}`}>
        {/* Logout Button */}
        <button type="button"
          onClick={logout}
          className="btn-icon w-8 h-8 rounded-full text-[#C4C7C5] hover:bg-red-500/10 hover:text-red-400 transition-colors"
          aria-label="Log Out"
          title="Log Out"
        >
          <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
          </svg>
        </button>

        {/* Settings Gear */}
        {onOpenSettings && (
          <button type="button"
            onClick={onOpenSettings}
            className="btn-icon w-8 h-8 rounded-full text-[#C4C7C5] hover:bg-white/5 hover:text-[#E3E3E3] transition-colors"
            aria-label="Settings"
            title="Settings"
          >
            <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
}
