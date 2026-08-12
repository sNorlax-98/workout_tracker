import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Dumbbell,
  Home,
  Activity,
  Library,
  History,
  LayoutTemplate,
  BarChart3,
  LogOut,
  Menu,
  X,
  Timer,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useWorkout } from '../context/WorkoutContext.jsx';

const NAV = [
  { to: '/', label: 'Dashboard', icon: Home, end: true },
  { to: '/workout', label: 'Workout', icon: Activity },
  { to: '/exercises', label: 'Exercises', icon: Library },
  { to: '/history', label: 'History', icon: History },
  { to: '/templates', label: 'Templates', icon: LayoutTemplate },
  { to: '/stats', label: 'Stats', icon: BarChart3 },
];

export default function Layout() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const { activeWorkout } = useWorkout();
  const navigate = useNavigate();

  const linkClass = ({ isActive }) =>
    `nav-link ${isActive ? 'nav-link-active' : ''}`;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2.5 px-4 py-5">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent text-zinc-900">
          <Dumbbell size={20} />
        </div>
        <div>
          <p className="text-base font-extrabold leading-tight text-white">Workout_tracker</p>
          <p className="text-[11px] font-medium uppercase tracking-widest text-zinc-500">
            Workout Tracker
          </p>
        </div>
      </div>

      <nav className="mt-2 flex-1 space-y-1 px-3">
        {NAV.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} className={linkClass} onClick={() => setOpen(false)}>
            <Icon size={18} />
            {label}
            {to === '/workout' && activeWorkout && (
              <span className="ml-auto flex items-center gap-1 text-[11px] font-semibold text-accent">
                <Timer size={12} /> LIVE
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-surface-border p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-surface-card2 text-sm font-bold text-accent">
            {(user?.name || 'U').charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-white">{user?.name}</p>
            <p className="truncate text-xs text-zinc-500">{user?.email}</p>
          </div>
          <button onClick={handleLogout} title="Log out" className="text-zinc-500 hover:text-red-400">
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 border-r border-surface-border bg-surface-card lg:block">
        {sidebar}
      </aside>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-black/60" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-64 bg-surface-card shadow-2xl">
            <button
              className="absolute right-3 top-4 text-zinc-400 hover:text-white"
              onClick={() => setOpen(false)}
            >
              <X size={20} />
            </button>
            {sidebar}
          </aside>
        </div>
      )}

      {/* Main */}
      <div className="lg:pl-60">
        <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-surface-border bg-surface/80 px-4 py-3 backdrop-blur lg:hidden">
          <button onClick={() => setOpen(true)} className="text-zinc-300">
            <Menu size={22} />
          </button>
          <p className="text-sm font-bold text-white">OmniRoute</p>
        </header>
        <main className="mx-auto max-w-5xl p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
