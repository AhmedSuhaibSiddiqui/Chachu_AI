// Reusable sidebar navigation item
interface NavItemProps {
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  badge?: React.ReactNode;
  onClick: () => void;
  collapsed?: boolean;
}

export default function NavItem({ icon, label, active, badge, onClick, collapsed }: NavItemProps) {
  return (
    <button type="button" 
      className={`nav-item ${active ? 'active' : ''} ${collapsed ? 'justify-center !p-0 w-10 h-10 !rounded-full' : ''}`} 
      onClick={onClick}
      title={collapsed ? label : undefined}
    >
      <span className={`flex items-center justify-center opacity-70 ${collapsed ? 'w-5 h-5' : 'flex-shrink-0 w-5 h-5'}`}>
        {icon}
      </span>
      {!collapsed && <span className="flex-1 truncate">{label}</span>}
      {!collapsed && badge && <span className="flex-shrink-0">{badge}</span>}
    </button>
  );
}
