import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard, Users, ClipboardList, Bell, BarChart3,
  Shield, User, LogOut, ChevronLeft, ChevronRight,
} from 'lucide-react';
import clsx from 'clsx';

const navItems = [
  { to: '/dashboard',     label: 'Dashboard',     icon: LayoutDashboard, roles: ['Admin', 'HR Manager', 'Recruiter', 'Employee'] },
  { to: '/employees',     label: 'Employees',     icon: Users,           roles: ['Admin', 'HR Manager', 'Recruiter'] },
  { to: '/onboarding',    label: 'Onboarding',    icon: ClipboardList,   roles: ['Admin', 'HR Manager', 'Recruiter'] },
  { to: '/notifications', label: 'Notifications', icon: Bell,            roles: ['Admin', 'HR Manager', 'Recruiter', 'Employee'] },
  { to: '/analytics',     label: 'Analytics',     icon: BarChart3,       roles: ['Admin', 'HR Manager'] },
  { to: '/audit-logs',    label: 'Audit Logs',    icon: Shield,          roles: ['Admin'] },
  { to: '/profile',       label: 'Profile',       icon: User,            roles: ['Admin', 'HR Manager', 'Recruiter', 'Employee'] },
];

const ROLE_COLORS = {
  'Admin':      { bg: '#EEF2FF', text: '#4338CA', dot: '#6366f1' },
  'HR Manager': { bg: '#F0F9FF', text: '#0369A1', dot: '#0EA5E9' },
  'Recruiter':  { bg: '#F0FDFA', text: '#0F766E', dot: '#14B8A6' },
  'Employee':   { bg: '#F0FDF4', text: '#166534', dot: '#22C55E' },
};

export default function Sidebar({ collapsed, setCollapsed }) {
  const { user, logout, hasRole } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => { await logout(); navigate('/login'); };
  const visibleItems = navItems.filter(item => hasRole(...item.roles));
  const roleStyle = ROLE_COLORS[user?.role] || ROLE_COLORS['Admin'];
  const initials = `${user?.firstName?.[0] || ''}${user?.lastName?.[0] || ''}`;

  return (
    <aside
      className={clsx(
        'fixed left-0 top-0 h-full z-40 flex flex-col select-none',
        'transition-all duration-300 ease-in-out',
        collapsed ? 'w-16' : 'w-60'
      )}
      style={{
        background: '#FFFFFF',
        borderRight: '1px solid #E5E7EB',
      }}
    >
      {/* ── Logo ─────────────────────────── */}
      <div
        className={clsx(
          'flex items-center flex-shrink-0 h-14 px-4',
          collapsed ? 'justify-center' : 'gap-3'
        )}
        style={{ borderBottom: '1px solid #F3F4F6' }}
      >
        <div
          className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
          style={{ background: 'linear-gradient(135deg, #6366f1, #818cf8)' }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
            <rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>
          </svg>
        </div>
        {!collapsed && (
          <div>
            <p className="font-bold text-gray-900 text-sm leading-tight tracking-tight">HR's Friend</p>
            <p className="text-[10px] font-medium tracking-widest uppercase mt-0.5 text-gray-400">Platform</p>
          </div>
        )}
      </div>

      {/* ── Navigation ───────────────────── */}
      <nav className="flex-1 overflow-y-auto sidebar-scroll py-3 px-2 space-y-0.5">
        {!collapsed && (
          <p className="text-[10px] font-bold uppercase tracking-widest px-2 mb-2 text-gray-400">
            Menu
          </p>
        )}
        {visibleItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            title={collapsed ? label : undefined}
            className={({ isActive }) => clsx(
              'group relative flex items-center gap-2.5 rounded-lg text-sm font-medium',
              'transition-all duration-150 cursor-pointer',
              collapsed ? 'px-0 py-2 justify-center' : 'px-3 py-2',
              isActive
                ? 'bg-indigo-50 text-indigo-700'
                : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
            )}
          >
            {({ isActive }) => (
              <>
                {/* Active left indicator */}
                {isActive && (
                  <span
                    className="absolute left-0 top-1/2 -translate-y-1/2 rounded-r-full"
                    style={{ width: '3px', height: '16px', background: '#6366f1' }}
                  />
                )}
                <Icon
                  style={{ width: '15px', height: '15px', flexShrink: 0 }}
                  className={clsx(isActive ? 'text-indigo-600' : 'text-gray-400 group-hover:text-gray-600')}
                />
                {!collapsed && (
                  <span className="truncate flex-1">{label}</span>
                )}
                {/* Collapsed tooltip */}
                {collapsed && (
                  <div
                    className="absolute left-full ml-3 px-2.5 py-1.5 rounded-lg text-xs font-semibold
                      text-gray-900 shadow-lg opacity-0 group-hover:opacity-100 pointer-events-none
                      whitespace-nowrap z-50 transition-all duration-150 translate-x-1 group-hover:translate-x-0"
                    style={{ background: '#fff', border: '1px solid #E5E7EB', boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}
                  >
                    {label}
                    <div className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent" style={{ borderRightColor: '#E5E7EB' }} />
                  </div>
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* ── User Section ─────────────────── */}
      <div className="p-2 flex-shrink-0 space-y-1" style={{ borderTop: '1px solid #F3F4F6' }}>
        {!collapsed && user && (
          <div
            className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg mb-1"
            style={{ background: '#F9FAFB', border: '1px solid #F3F4F6' }}
          >
            <div
              className="w-7 h-7 rounded-lg flex items-center justify-center text-white text-[11px] font-bold flex-shrink-0"
              style={{ background: 'linear-gradient(135deg, #6366f1, #818cf8)' }}
            >
              {initials}
            </div>
            <div className="flex-1 overflow-hidden min-w-0">
              <p className="text-xs font-semibold text-gray-900 truncate leading-tight">
                {user.fullName || `${user.firstName} ${user.lastName}`}
              </p>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span
                  className="inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-semibold"
                  style={{ background: roleStyle.bg, color: roleStyle.text }}
                >
                  {user.role}
                </span>
              </div>
            </div>
          </div>
        )}

        {collapsed && user && (
          <div className="flex justify-center mb-1">
            <div
              className="w-7 h-7 rounded-lg flex items-center justify-center text-white text-[11px] font-bold"
              style={{ background: 'linear-gradient(135deg, #6366f1, #818cf8)' }}
              title={user.fullName || `${user.firstName} ${user.lastName}`}
            >
              {initials}
            </div>
          </div>
        )}

        <button
          onClick={handleLogout}
          title={collapsed ? 'Sign Out' : undefined}
          className={clsx(
            'w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium',
            'text-gray-500 hover:bg-red-50 hover:text-red-600',
            'transition-all duration-150',
            collapsed && 'justify-center'
          )}
        >
          <LogOut className="w-3.5 h-3.5 flex-shrink-0" />
          {!collapsed && 'Sign Out'}
        </button>
      </div>

      {/* ── Collapse Toggle ──────────────── */}
      <button
        onClick={() => setCollapsed(p => !p)}
        className="absolute -right-3 top-[68px] w-6 h-6 flex items-center justify-center rounded-full z-50
          transition-all duration-200 hover:scale-110 hover:border-indigo-400"
        style={{
          background: '#fff',
          border: '1px solid #E5E7EB',
          color: '#9CA3AF',
          boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
        }}
      >
        {collapsed ? <ChevronRight className="w-3 h-3" /> : <ChevronLeft className="w-3 h-3" />}
      </button>
    </aside>
  );
}
