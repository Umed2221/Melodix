import { NavLink, useLocation } from 'react-router-dom';
import { Home, Search, Library, User, LogOut, Film, Sparkles } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import logo from '@/assets/melodix-logo.svg';

const navItems = [
  { to: '/', label: 'Главная', icon: Home },
  { to: '/search', label: 'Поиск', icon: Search },
  { to: '/clips', label: 'Клипы', icon: Film },
  { to: '/recommendations', label: 'Для тебя', icon: Sparkles },
  { to: '/library', label: 'Библиотека', icon: Library },
];

const mobileNavItems = [
  { to: '/', label: 'Главная', icon: Home },
  { to: '/search', label: 'Поиск', icon: Search },
  { to: '/clips', label: 'Клипы', icon: Film },
  { to: '/recommendations', label: 'Тебе', icon: Sparkles },
  { to: '/library', label: 'Медиатека', icon: Library },
  { to: '/profile', label: 'Профиль', icon: User },
];

export function AppSidebar() {
  const location = useLocation();
  const { user, signOut } = useAuth();

  return (
    <aside className="w-[260px] bg-sidebar/85 backdrop-blur-2xl h-full flex flex-col shrink-0 hidden md:flex relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(16,185,129,0.12),_transparent_28%),radial-gradient(circle_at_bottom,_rgba(34,211,238,0.08),_transparent_30%)] pointer-events-none" />

      <div className="p-6 flex items-center gap-3 relative">
        <div className="w-11 h-11 rounded-[1.2rem] bg-[linear-gradient(180deg,rgba(17,34,48,0.94),rgba(19,22,37,0.92))] flex items-center justify-center shadow-[0_10px_28px_rgba(18,228,190,0.12)]">
          <img src={logo} alt="Melodix" className="w-7 h-7 object-contain" />
        </div>
        <div>
          <span className="text-lg font-extrabold tracking-tight text-foreground block">Melodix</span>
          <span className="text-[11px] uppercase tracking-[0.24em] text-primary/90">sound motion</span>
        </div>
      </div>

      <nav className="px-3 space-y-1 relative">
        {navItems.map(item => {
          const active = location.pathname === item.to;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={`flex items-center gap-4 px-4 py-3 rounded-2xl text-sm font-semibold transition-all ${
                active
                  ? 'text-foreground bg-white/[0.06] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.05)]'
                  : 'text-sidebar-foreground hover:text-foreground hover:bg-white/[0.03]'
              }`}
            >
              <item.icon className={`h-5 w-5 ${active ? 'text-primary' : 'text-primary/80'}`} />
              {item.label}
            </NavLink>
          );
        })}
      </nav>

      <div className="mt-auto p-4 space-y-3 relative">
        {user && (
          <>
            <NavLink
              to="/profile"
              className="flex items-center gap-3 px-4 py-3 rounded-2xl text-sm text-sidebar-foreground hover:text-foreground hover:bg-white/[0.03] transition-colors"
            >
              <User className="h-5 w-5 text-primary/80" />
              <span className="truncate">{user.email}</span>
            </NavLink>
            <button
              onClick={signOut}
              className="flex items-center gap-3 px-4 py-3 rounded-2xl text-sm text-sidebar-foreground hover:text-foreground hover:bg-white/[0.03] transition-colors w-full"
            >
              <LogOut className="h-5 w-5 text-primary/80" />
              Выйти
            </button>
          </>
        )}
        <p className="text-xs text-sidebar-foreground/70 px-1">© 2026 Melodix</p>
      </div>
    </aside>
  );
}

export function MobileNav() {
  const location = useLocation();

  return (
    <nav className="fixed bottom-0 left-0 right-0 h-16 bg-player-bg/95 backdrop-blur-md grid grid-cols-6 md:hidden z-40 shadow-[0_-12px_30px_rgba(3,7,18,0.18)]">
      {mobileNavItems.map(item => {
        const active = location.pathname === item.to;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            className={`flex-1 flex flex-col items-center justify-center gap-1 py-2 text-xs transition-colors ${
              active ? 'text-foreground' : 'text-muted-foreground'
            }`}
          >
            <item.icon className="h-5 w-5" />
            {item.label}
          </NavLink>
        );
      })}
    </nav>
  );
}
