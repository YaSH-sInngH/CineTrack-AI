import { NavLink } from 'react-router-dom';
import {
  BarChart3,
  Bookmark,
  CheckCircle,
  Clapperboard,
  Home,
  LogOut,
  MessageSquare,
  Settings,
  Star,
  Tv,
  XCircle,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useAuthStore } from '../../stores/authStore';
import { cn } from '../../utils/cn';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

interface NavItem {
  to: string;
  icon: LucideIcon;
  label: string;
}

interface NavGroup {
  label: string;
  isGroup: true;
  items: NavItem[];
}

type NavItemOrGroup = NavItem | NavGroup;

const Sidebar = ({ isOpen, onClose }: SidebarProps) => {
  const { user, logout } = useAuthStore();

  const navItems: NavItemOrGroup[] = [
    { to: '/', icon: Home, label: 'Home' },
    { to: '/chat', icon: MessageSquare, label: 'Chat' },
    {
      label: 'My Lists',
      isGroup: true,
      items: [
        { to: '/watching', icon: Tv, label: 'Watching' },
        { to: '/completed', icon: CheckCircle, label: 'Completed' },
        { to: '/watchlist', icon: Bookmark, label: 'Watchlist' },
        { to: '/favorites', icon: Star, label: 'Favorites' },
        { to: '/dropped', icon: XCircle, label: 'Dropped' },
      ],
    },
    { to: '/stats', icon: BarChart3, label: 'Stats' },
    { to: '/settings', icon: Settings, label: 'Settings' },
  ];

  const handleLogout = () => {
    logout();
    onClose();
  };

  const isNavGroup = (item: NavItemOrGroup): item is NavGroup =>
    'isGroup' in item && item.isGroup === true;

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-[hsl(var(--background)/0.45)] backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={cn(
          'fixed left-0 top-0 z-50 h-full w-60 border-r border-[var(--color-border)] bg-[var(--color-card)] transition-transform duration-300',
          'lg:translate-x-0',
          isOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex h-full flex-col">
          <div className="h-16 border-b border-[var(--color-border)] px-5">
            <div className="flex h-full items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[hsl(var(--primary)/0.1)]">
                <Clapperboard size={16} className="text-[var(--color-primary)]" />
              </div>
              <div>
                <h2 className="text-sm font-semibold tracking-tight">Media Tracker</h2>
                <p className="text-[11px] text-[var(--color-text-muted)]">AI-powered tracking</p>
              </div>
            </div>
          </div>

          <nav className="flex-1 overflow-y-auto p-3">
            <div className="space-y-1">
              {navItems.map((item, index) => (
                <div key={index}>
                  {isNavGroup(item) ? (
                    <div className="mb-2 mt-5">
                      <h3 className="px-3 text-[11px] font-medium uppercase tracking-[0.1em] text-[var(--color-text-muted)]">
                        {item.label}
                      </h3>
                      <div className="mt-2 space-y-1">
                        {item.items.map((subItem) => {
                          const Icon = subItem.icon;
                          return (
                            <NavLink
                              key={subItem.to}
                              to={subItem.to}
                              onClick={onClose}
                              className={({ isActive }) =>
                                cn(
                                  'flex items-center gap-3 rounded-[var(--radius)] px-3 py-2 text-sm transition-colors duration-200 ease-out',
                                  isActive
                                    ? 'bg-[hsl(var(--primary)/0.1)] text-[var(--color-primary)]'
                                    : 'text-[var(--color-text-muted)] hover:bg-[var(--color-secondary)] hover:text-[var(--color-text)]'
                                )
                              }
                            >
                              <Icon size={16} />
                              <span className="font-medium">{subItem.label}</span>
                            </NavLink>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    (() => {
                      const Icon = item.icon;
                      return (
                        <NavLink
                          to={item.to}
                          onClick={onClose}
                          className={({ isActive }) =>
                            cn(
                              'flex items-center gap-3 rounded-[var(--radius)] px-3 py-2 text-sm transition-colors duration-200 ease-out',
                              isActive
                                ? 'bg-[hsl(var(--primary)/0.1)] text-[var(--color-primary)]'
                                : 'text-[var(--color-text-muted)] hover:bg-[var(--color-secondary)] hover:text-[var(--color-text)]'
                            )
                          }
                        >
                          <Icon size={16} />
                          <span className="font-medium">{item.label}</span>
                        </NavLink>
                      );
                    })()
                  )}
                </div>
              ))}
            </div>
          </nav>

          <div className="border-t border-[hsl(var(--border)/0.5)] p-3">
            <div className="mb-3 flex items-center gap-3 rounded-[var(--radius)] px-3 py-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--color-primary)] text-[11px] font-semibold text-[var(--color-background)]">
                {user?.name.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1 overflow-hidden">
                <p className="truncate text-sm font-medium">{user?.name}</p>
                <p className="truncate text-xs text-[var(--color-text-muted)]">{user?.email}</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="flex w-full items-center gap-3 rounded-[var(--radius)] px-3 py-2 text-[var(--color-text-muted)] transition-colors duration-200 ease-out hover:bg-[var(--color-secondary)] hover:text-[var(--color-text)]"
            >
              <LogOut size={16} />
              <span className="text-sm font-medium">Logout</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
