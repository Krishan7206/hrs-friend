import { Sun, Moon, Bell, Search, Command, X } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { useState, useEffect, useRef } from 'react';
import { notificationService } from '../../services';
import { useNavigate } from 'react-router-dom';
import clsx from 'clsx';

const ROLE_COLORS = {
  'Admin':      { bg: '#EEF2FF', text: '#4338CA' },
  'HR Manager': { bg: '#F0F9FF', text: '#0369A1' },
  'Recruiter':  { bg: '#F0FDFA', text: '#0F766E' },
  'Employee':   { bg: '#F0FDF4', text: '#166534' },
};

export default function Topbar({ sidebarCollapsed }) {
  const { isDark, toggleTheme } = useTheme();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [unreadCount, setUnreadCount]     = useState(0);
  const [searchQuery, setSearchQuery]     = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const searchRef = useRef(null);

  const roleStyle = ROLE_COLORS[user?.role] || ROLE_COLORS['Admin'];
  const initials  = `${user?.firstName?.[0] || ''}${user?.lastName?.[0] || ''}`;

  useEffect(() => {
    const fetchUnread = async () => {
      try {
        const res = await notificationService.getUnreadCount();
        setUnreadCount(res.data.data.unreadCount);
      } catch {}
    };
    fetchUnread();
    const interval = setInterval(fetchUnread, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handler = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const handleSearch = (e) => {
    if (e.key === 'Enter' && searchQuery.trim()) {
      navigate(`/employees?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
      searchRef.current?.blur();
    }
    if (e.key === 'Escape') {
      setSearchQuery('');
      searchRef.current?.blur();
    }
  };

  return (
    <header
      className="fixed top-0 right-0 z-30 h-14 flex items-center justify-between px-5 transition-all duration-300"
      style={{
        left: sidebarCollapsed ? '64px' : '240px',
        background: '#FFFFFF',
        borderBottom: '1px solid #F3F4F6',
        boxShadow: '0 1px 0 rgba(0,0,0,0.03)',
      }}
    >
      {/* ── Search ──────────────────── */}
      <div className={clsx('relative transition-all duration-200', searchFocused ? 'w-72' : 'w-56')}>
        <Search className={clsx(
          'absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 transition-colors duration-150 pointer-events-none',
          searchFocused ? 'text-indigo-500' : 'text-gray-400'
        )} />
        <input
          ref={searchRef}
          type="text"
          placeholder="Search employees…"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onKeyDown={handleSearch}
          onFocus={() => setSearchFocused(true)}
          onBlur={() => setSearchFocused(false)}
          className="w-full pl-9 pr-12 py-2 rounded-lg text-sm transition-all duration-150 focus:outline-none bg-gray-50"
          style={{
            border: searchFocused ? '1.5px solid #6366f1' : '1.5px solid #E5E7EB',
            color: '#111827',
            boxShadow: searchFocused ? '0 0 0 3px rgba(99,102,241,0.1)' : 'none',
          }}
        />
        {searchQuery ? (
          <button
            onClick={() => setSearchQuery('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        ) : (
          <div className="absolute right-3 top-1/2 -translate-y-1/2">
            <kbd className="flex items-center gap-0.5 px-1.5 py-0.5 text-[10px] font-medium text-gray-400 rounded"
              style={{ background: '#F9FAFB', border: '1px solid #E5E7EB' }}>
              <Command className="w-2.5 h-2.5" />K
            </kbd>
          </div>
        )}
      </div>

      {/* ── Right Actions ────────────── */}
      <div className="flex items-center gap-1">
        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-all duration-150"
          title={isDark ? 'Light Mode' : 'Dark Mode'}
        >
          {isDark ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4" />}
        </button>

        {/* Notifications */}
        <button
          onClick={() => navigate('/notifications')}
          className="relative w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-all duration-150"
          title="Notifications"
        >
          <Bell className={clsx('w-4 h-4', unreadCount > 0 && 'text-amber-500')} />
          {unreadCount > 0 && (
            <>
              <span
                className="absolute -top-0.5 -right-0.5 min-w-[15px] h-[15px] text-white text-[9px] font-bold rounded-full flex items-center justify-center px-0.5 leading-none z-10"
                style={{ background: '#ef4444', border: '1.5px solid #fff' }}
              >
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
              <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full opacity-30 animate-ping-slow"
                style={{ background: '#ef4444' }} />
            </>
          )}
        </button>

        {/* Divider */}
        <div className="h-5 w-px mx-1.5 bg-gray-200" />

        {/* User */}
        <button
          onClick={() => navigate('/profile')}
          className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg hover:bg-gray-50 transition-all duration-150 group"
        >
          <div
            className="w-7 h-7 rounded-lg flex items-center justify-center text-white text-[11px] font-bold flex-shrink-0 transition-transform duration-150 group-hover:scale-105"
            style={{ background: 'linear-gradient(135deg, #6366f1, #818cf8)' }}
          >
            {initials}
          </div>
          <div className="hidden sm:block text-left">
            <p className="text-xs font-semibold text-gray-900 leading-tight" style={{ letterSpacing: '-0.01em' }}>
              {user?.firstName} {user?.lastName}
            </p>
            <p className="text-[10px] font-medium text-gray-400">{user?.role}</p>
          </div>
        </button>
      </div>
    </header>
  );
}
