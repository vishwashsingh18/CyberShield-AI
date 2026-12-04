import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  LayoutDashboard,
  LogOut,
  Shield,
  ShieldCheck,
  Target,
  Wrench,
} from 'lucide-react';
import { CyberShieldMark } from '../components/CyberShieldLogo';
import { useAuth } from '../context/AuthContext';

export function DashboardLayout({
  title,
  breadcrumb,
  children,
}: {
  title: string;
  breadcrumb: string;
  children: React.ReactNode;
}) {
  const { firebaseUser, profile, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const navItems = [
    { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
    { to: '/learn', label: 'Learn Modules', icon: BookOpen },
    { to: '/tools', label: 'Security Tools', icon: Wrench },
    { to: '/simulator', label: 'Attack Simulator', icon: Target },
    { to: '/quiz', label: 'Cyber Quiz', icon: ShieldCheck },
  ];

  return (
    <div className="min-h-screen bg-[#060B16] text-slate-100 flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="lg:w-64 shrink-0 border-b lg:border-b-0 lg:border-r border-slate-800/80 bg-[#080F1E] flex flex-col justify-between">
        <div>
          <div className="h-16 px-5 flex items-center justify-between border-b border-slate-800/80">
            <Link
              to="/"
              className="inline-flex items-center gap-2.5 text-lg font-display font-bold text-slate-50 whitespace-nowrap"
            >
              <CyberShieldMark className="w-6 h-6" />
              <span>CyberShield</span>
            </Link>
          </div>

          <nav className="p-3 space-y-1" aria-label="Workspace navigation">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                      isActive
                        ? 'bg-cyan-500/12 text-cyan-300 border border-cyan-500/25'
                        : 'text-slate-300 hover:bg-slate-800/60 hover:text-white border border-transparent'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}

            {isAdmin && (
              <NavLink
                to="/admin"
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-violet-500/15 text-violet-200 border border-violet-500/30'
                      : 'text-violet-300 hover:bg-violet-500/10 border border-transparent'
                  }`
                }
              >
                <Shield className="w-4 h-4 shrink-0" />
                <span>Admin Console</span>
              </NavLink>
            )}
          </nav>
        </div>

        <div className="p-4 border-t border-slate-800/80 space-y-3">
          <div className="min-w-0">
            <p className="text-sm font-medium text-slate-100 truncate">
              {profile?.displayName || firebaseUser?.displayName || 'CyberShield Learner'}
            </p>
            <p className="text-xs text-slate-400 truncate">{firebaseUser?.email}</p>
          </div>
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-slate-700 text-xs font-medium text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-16 px-4 sm:px-8 border-b border-slate-800/80 bg-[#060B16]/90 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs text-slate-400 truncate">{breadcrumb}</p>
            <h1 className="text-base sm:text-lg font-display font-semibold text-slate-50 truncate">
              {title}
            </h1>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/tools"
              className="px-3.5 py-2 rounded-lg border border-slate-700 text-xs font-medium text-slate-200 hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              Open Tools
            </Link>
            <Link
              to="/quiz"
              className="px-3.5 py-2 rounded-lg bg-cyan-500 text-slate-950 text-xs font-semibold hover:bg-cyan-400 transition-colors whitespace-nowrap"
            >
              Take Quiz
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-6xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
