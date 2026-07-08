import { useEffect, useState, useRef, useCallback } from 'react';
import { analyticsService, onboardingService } from '../../services';
import {
  Users, Clock, CheckCircle2, XCircle, TrendingUp, BarChart2,
  ArrowUpRight, ArrowDownRight, Minus, RefreshCw, Activity,
  ChevronRight, Zap
} from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, BarChart, Bar, Area, AreaChart,
} from 'recharts';
import { format, parseISO, formatDistanceToNow } from 'date-fns';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import clsx from 'clsx';

/* ── Animated counter hook ─────────────── */
function useCountUp(target, duration = 1200, started = false) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!started || target === undefined || target === null) return;
    if (target === 0) { setCount(0); return; }
    const startTime = Date.now();
    const startVal = 0;
    const tick = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(startVal + eased * (target - startVal)));
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [target, duration, started]);
  return count;
}

/* ── KPI Card ──────────────────────────── */
const CARD_ACCENT = {
  indigo: { icon: '#6366f1', iconBg: 'rgba(99,102,241,0.1)',  bar: '#6366f1' },
  cyan:   { icon: '#06b6d4', iconBg: 'rgba(6,182,212,0.1)',   bar: '#06b6d4' },
  green:  { icon: '#22c55e', iconBg: 'rgba(34,197,94,0.1)',   bar: '#22c55e' },
  red:    { icon: '#ef4444', iconBg: 'rgba(239,68,68,0.1)',   bar: '#ef4444' },
  amber:  { icon: '#f59e0b', iconBg: 'rgba(245,158,11,0.1)',  bar: '#f59e0b' },
  purple: { icon: '#8b5cf6', iconBg: 'rgba(139,92,246,0.1)',  bar: '#8b5cf6' },
};

const Trend = ({ value }) => {
  if (!value || value === 0) return (
    <span className="flex items-center gap-0.5 text-dark-400 dark:text-dark-500 text-xs font-medium">
      <Minus className="w-3 h-3" />0%
    </span>
  );
  const up = value > 0;
  return (
    <span className={`flex items-center gap-0.5 text-xs font-semibold ${
      up ? 'text-success-600 dark:text-success-400' : 'text-danger-500 dark:text-danger-400'
    }`}>
      {up ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
      {Math.abs(value)}%
    </span>
  );
};

const KPICard = ({ icon: Icon, label, value, sub, color, suffix = '', delay = 0, trend }) => {
  const a = CARD_ACCENT[color] || CARD_ACCENT.indigo;
  const [visible, setVisible] = useState(false);
  const numericVal = typeof value === 'number' ? value : parseFloat(value) || 0;
  const counted = useCountUp(numericVal, 1000 + delay * 100, visible);

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), delay * 100);
    return () => clearTimeout(t);
  }, [delay]);

  return (
    <div
      className={clsx(
        'relative rounded-xl p-5 cursor-default group',
        'transition-all duration-200',
        visible ? 'animate-fade-in-up' : 'opacity-0'
      )}
      style={{
        background: '#fff',
        border: '1px solid #E5E7EB',
        boxShadow: '0 1px 3px rgba(0,0,0,0.05), 0 1px 2px rgba(0,0,0,0.03)',
        animationDelay: `${delay * 80}ms`,
        animationFillMode: 'forwards',
      }}
      onMouseEnter={e => { e.currentTarget.style.boxShadow = `0 4px 16px rgba(0,0,0,0.06), 0 0 0 1px ${a.bar}28`; e.currentTarget.style.borderColor = `${a.bar}35`; e.currentTarget.style.transform = 'translateY(-2px)'; }}
      onMouseLeave={e => { e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.05), 0 1px 2px rgba(0,0,0,0.03)'; e.currentTarget.style.borderColor = '#E5E7EB'; e.currentTarget.style.transform = 'translateY(0)'; }}
    >
      {/* Colored left border accent */}
      <div className="absolute left-0 top-4 bottom-4 w-[3px] rounded-r-full"
        style={{ background: a.bar, opacity: 0.7 }} />

      <div className="flex items-start justify-between mb-3">
        <div className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
          style={{ background: a.iconBg }}>
          <Icon style={{ width: '16px', height: '16px', color: a.icon }} />
        </div>
        <div className="flex flex-col items-end gap-0.5">
          <Trend value={trend} />
          <span className="text-[10px] text-gray-400 font-medium">{sub}</span>
        </div>
      </div>

      <p className="text-2xl font-bold tabular-nums leading-none mb-1"
        style={{ color: '#111827', letterSpacing: '-0.02em' }}>
        {counted.toLocaleString()}{suffix}
      </p>
      <p className="text-xs font-medium text-gray-500">{label}</p>
    </div>
  );
};

/* ── Custom Chart Tooltip ──────────────── */
const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl px-3 py-2.5 text-sm" style={{ background: '#fff', border: '1px solid #E5E7EB', boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }}>
      <p className="font-semibold text-gray-800 mb-1.5 text-xs">{label}</p>
      {payload.map((p, i) => (
        <div key={i} className="flex items-center gap-2 text-xs">
          <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: p.color }} />
          <span className="text-gray-500">{p.name}:</span>
          <span className="font-bold text-gray-900">{p.value}</span>
        </div>
      ))}
    </div>
  );
};

/* ── Status chip ───────────────────────── */
const STATUS_MAP = {
  COMPLETED:   { label: 'Completed',  cls: 'badge-completed' },
  IN_PROGRESS: { label: 'In Progress',cls: 'badge-progress'  },
  FAILED:      { label: 'Failed',     cls: 'badge-failed'    },
  PENDING:     { label: 'Pending',    cls: 'badge-pending'   },
};

const PIE_COLORS = ['#6366f1', '#22c55e', '#ef4444', '#f59e0b', '#06b6d4', '#8b5cf6'];

/* ── Main Component ────────────────────── */
export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [recentOnboardings, setRecentOnboardings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const navigate = useNavigate();

  const fetchData = useCallback(async (showRefresh = false) => {
    if (showRefresh) setIsRefreshing(true);
    try {
      const [statsRes, onboardRes] = await Promise.all([
        analyticsService.getDashboardStats(),
        onboardingService.getAll({ limit: 6, page: 1 }),
      ]);
      setStats(statsRes.data.data);
      setRecentOnboardings(onboardRes.data.data || []);
    } catch {
      toast.error('Failed to load dashboard data');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  /* ── Loading skeleton ────────────── */
  if (isLoading) return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-start justify-between">
        <div>
          <div className="skeleton h-8 w-64 mb-2 rounded-xl" />
          <div className="skeleton h-4 w-80 rounded-lg" />
        </div>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {[...Array(6)].map((_, i) => <div key={i} className="skeleton h-36 rounded-2xl" />)}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="skeleton h-72 rounded-2xl lg:col-span-2" />
        <div className="skeleton h-72 rounded-2xl" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="skeleton h-80 rounded-2xl" />
        <div className="skeleton h-80 rounded-2xl lg:col-span-2" />
      </div>
    </div>
  );

  const { kpi = {}, charts = { monthlyTrends: [], departmentDistribution: [], onboardingByStatus: [] } } = stats || {};

  const trendData = (charts.monthlyTrends || []).map((t) => ({
    ...t,
    month: format(parseISO(t.month + '-01'), 'MMM yy'),
  }));

  const kpis = [
    { icon: Users,        label: 'Total Employees',    value: kpi.totalEmployees       ?? 0, sub: 'All time',    color: 'indigo',  suffix: '',  delay: 0, trend: 12 },
    { icon: Clock,        label: 'Active Onboardings', value: kpi.activeOnboardings    ?? 0, sub: 'In progress', color: 'cyan',    suffix: '',  delay: 1, trend: 5  },
    { icon: CheckCircle2, label: 'Completed',          value: kpi.completedOnboardings ?? 0, sub: 'Total',       color: 'green',   suffix: '',  delay: 2, trend: 18 },
    { icon: XCircle,      label: 'Failed',             value: kpi.failedOnboardings    ?? 0, sub: 'Needs retry', color: 'red',     suffix: '',  delay: 3, trend: -3 },
    { icon: TrendingUp,   label: 'Completion Rate',    value: kpi.completionRate       ?? 0, sub: 'Overall',     color: 'amber',   suffix: '%', delay: 4, trend: 4  },
    { icon: BarChart2,    label: 'Avg. Completion',    value: kpi.avgCompletionDays    ?? 0, sub: 'Days',        color: 'purple',  suffix: 'd', delay: 5, trend: -2 },
  ];

  return (
    <div className="space-y-5 animate-fade-in">

      {/* ── Header ───────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
            Dashboard
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-100">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Live
            </span>
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">Real-time insights into your employee onboarding pipeline</p>
        </div>
        <button
          onClick={() => fetchData(true)}
          disabled={isRefreshing}
          className="flex items-center gap-2 text-xs font-semibold px-3.5 py-2 rounded-lg bg-white text-gray-600 border border-gray-200 hover:bg-gray-50 hover:text-gray-900 transition-all duration-150 disabled:opacity-50 self-start sm:self-auto"
          style={{ boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}
        >
          <RefreshCw className={clsx('w-3.5 h-3.5', isRefreshing && 'animate-spin')} />
          Refresh
        </button>
      </div>

      {/* ── KPI Grid ─────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3">
        {kpis.map((k, i) => <KPICard key={i} {...k} />)}
      </div>

      {/* ── Charts Row 1 ─────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Area trend */}
        <div className="card p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-sm font-semibold text-gray-900">Onboarding Trends</h2>
              <p className="text-xs text-gray-400 mt-0.5">Last 6 months</p>
            </div>
            <div className="flex items-center gap-3">
              {[
                { color: '#6366f1', label: 'Total' },
                { color: '#22c55e', label: 'Completed' },
                { color: '#ef4444', label: 'Failed' },
              ].map(({ color, label }) => (
                <span key={label} className="flex items-center gap-1.5 text-[11px] text-gray-500">
                  <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: color }} />
                  {label}
                </span>
              ))}
            </div>
          </div>
          {trendData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={trendData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="gradTotal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#6366f1" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gradCompleted" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#22c55e" stopOpacity={0.12} />
                    <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gradFailed" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#ef4444" stopOpacity={0.12} />
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="0" stroke="#F3F4F6" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="total"     stroke="#6366f1" strokeWidth={2} fill="url(#gradTotal)"     dot={{ fill: '#6366f1', r: 3, strokeWidth: 0 }} activeDot={{ r: 4, strokeWidth: 0 }} name="Total" />
                <Area type="monotone" dataKey="completed" stroke="#22c55e" strokeWidth={2} fill="url(#gradCompleted)" dot={{ fill: '#22c55e', r: 3, strokeWidth: 0 }} activeDot={{ r: 4, strokeWidth: 0 }} name="Completed" />
                <Area type="monotone" dataKey="failed"    stroke="#ef4444" strokeWidth={2} fill="url(#gradFailed)"   dot={{ fill: '#ef4444', r: 3, strokeWidth: 0 }} activeDot={{ r: 4, strokeWidth: 0 }} name="Failed" />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[200px] flex flex-col items-center justify-center text-gray-300">
              <Activity className="w-8 h-8 mb-2" />
              <p className="text-sm text-gray-400">No trend data yet</p>
            </div>
          )}
        </div>

        {/* Pie chart */}
        <div className="card p-5">
          <div className="mb-5">
            <h2 className="text-sm font-semibold text-gray-900">By Department</h2>
            <p className="text-xs text-gray-400 mt-0.5">Employee distribution</p>
          </div>
          {charts.departmentDistribution.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={170}>
                <PieChart>
                  <Pie
                    data={charts.departmentDistribution}
                    dataKey="count"
                    nameKey="department"
                    cx="50%" cy="50%"
                    outerRadius={68}
                    innerRadius={40}
                    strokeWidth={2}
                    stroke="#F5F7FA"
                  >
                    {charts.departmentDistribution.map((_, idx) => (
                      <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-1.5 mt-3">
                {charts.departmentDistribution.slice(0, 4).map((d, i) => (
                  <div key={i} className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-xs text-gray-600 truncate">
                      <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
                      {d.department}
                    </span>
                    <span className="text-xs font-bold text-gray-900 ml-2">{d.count}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="h-[170px] flex items-center justify-center text-sm text-gray-400">
              No department data
            </div>
          )}
        </div>
      </div>

      {/* ── Charts Row 2 ─────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

        {/* Status breakdown */}
        <div className="card p-5">
          <div className="mb-4">
            <h2 className="text-sm font-semibold text-gray-900">Status Breakdown</h2>
            <p className="text-xs text-gray-400 mt-0.5">Onboarding pipeline</p>
          </div>
          {charts.onboardingByStatus.length > 0 ? (
            <div className="space-y-3.5">
              {charts.onboardingByStatus.map((s, i) => {
                const total = charts.onboardingByStatus.reduce((a, b) => a + b.count, 0);
                const pct = total > 0 ? Math.round((s.count / total) * 100) : 0;
                const colorMap = {
                  COMPLETED:   { bar: '#22c55e', text: '#166534' },
                  IN_PROGRESS: { bar: '#6366f1', text: '#4338ca' },
                  FAILED:      { bar: '#ef4444', text: '#991b1b' },
                  PENDING:     { bar: '#f59e0b', text: '#92400e' },
                };
                const c = colorMap[s.status] || { bar: '#9CA3AF', text: '#6B7280' };
                return (
                  <div key={i}>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-medium text-gray-700">{s.status.replace('_', ' ')}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold" style={{ color: c.text }}>{s.count}</span>
                        <span className="text-[11px] text-gray-400">{pct}%</span>
                      </div>
                    </div>
                    <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-700"
                        style={{ width: `${pct}%`, background: c.bar }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex items-center justify-center h-32 text-sm text-gray-400">
              No data yet
            </div>
          )}
        </div>

        {/* Recent Onboardings */}
        <div className="card overflow-hidden lg:col-span-2">
          <div className="flex items-center justify-between px-5 pt-5 pb-4" style={{ borderBottom: '1px solid #F3F4F6' }}>
            <div>
              <h2 className="text-sm font-semibold text-gray-900">Recent Onboardings</h2>
              <p className="text-xs text-gray-400 mt-0.5">Latest onboarding activities</p>
            </div>
            <button
              onClick={() => navigate('/onboarding')}
              className="flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700 transition-colors"
            >
              View all <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {recentOnboardings.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-gray-300">
              <Zap className="w-7 h-7 mb-2" />
              <p className="text-sm text-gray-400">No onboardings yet</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {recentOnboardings.map((ob, i) => {
                const completedStages = ob.stages?.filter((s) => s.status === 'COMPLETED').length || 0;
                const totalStages = ob.stages?.length || 7;
                const pct = Math.round((completedStages / totalStages) * 100);
                const s = STATUS_MAP[ob.status] || { label: ob.status, cls: 'badge-pending' };

                return (
                  <div
                    key={ob._id}
                    className="flex items-center gap-3.5 px-5 py-3.5 hover:bg-gray-50 cursor-pointer transition-colors duration-100 group"
                    onClick={() => navigate(`/onboarding/${ob._id}`)}
                  >
                    {/* Avatar */}
                    <div
                      className="w-8 h-8 rounded-lg flex-shrink-0 flex items-center justify-center text-white text-xs font-bold"
                      style={{ background: PIE_COLORS[i % PIE_COLORS.length] }}
                    >
                      {ob.employee?.firstName?.[0]}{ob.employee?.lastName?.[0]}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-semibold text-gray-900 truncate">
                          {ob.employee?.firstName} {ob.employee?.lastName}
                        </p>
                        <span className={`badge ${s.cls}`}>{s.label}</span>
                      </div>
                      <div className="flex items-center gap-2 mt-1.5">
                        <div className="w-20 h-1 bg-gray-100 rounded-full overflow-hidden">
                          <div className="h-full rounded-full bg-indigo-500"
                               style={{ width: `${pct}%` }} />
                        </div>
                        <span className="text-[11px] text-gray-400">{pct}%</span>
                        {ob.employee?.department && (
                          <span className="text-[11px] text-gray-300">· {ob.employee.department}</span>
                        )}
                      </div>
                    </div>

                    {/* Time + chevron */}
                    <div className="flex flex-col items-end gap-1 flex-shrink-0">
                      <span className="text-[11px] text-gray-400">
                        {ob.startedAt ? formatDistanceToNow(new Date(ob.startedAt), { addSuffix: true }) : '—'}
                      </span>
                      <ChevronRight className="w-3.5 h-3.5 text-gray-300 group-hover:text-indigo-500 transition-colors" />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
