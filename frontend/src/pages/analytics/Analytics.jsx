import { useState, useEffect } from 'react';
import { analyticsService } from '../../services';
import {
  BarChart3, Users, Clock, CheckCircle2, XCircle, TrendingUp,
  Calendar, Download, RefreshCw, PieChart as PieIcon, Activity
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, BarChart, Bar, Legend
} from 'recharts';
import { format, parseISO } from 'date-fns';
import toast from 'react-hot-toast';
import clsx from 'clsx';

const PIE_COLORS = ['#6366f1', '#22c55e', '#ef4444', '#f59e0b', '#06b6d4', '#8b5cf6', '#f43f5e'];
const BAR_COLORS = ['#6366f1', '#8b5cf6', '#06b6d4', '#22c55e', '#f59e0b', '#f43f5e'];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="card-glass px-4 py-3 text-sm border border-dark-200/50 dark:border-dark-700 shadow-lg">
      <p className="font-bold text-dark-800 dark:text-dark-100 mb-2">{label}</p>
      {payload.map((p, i) => (
        <div key={i} className="flex items-center gap-2 text-xs">
          <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: p.color }} />
          <span className="text-dark-500 dark:text-dark-400">{p.name}:</span>
          <span className="font-bold text-dark-800 dark:text-dark-100">{p.value}</span>
        </div>
      ))}
    </div>
  );
};

const StatCard = ({ icon: Icon, label, value, sub, gradient }) => (
  <div className={`rounded-2xl p-5 text-white relative overflow-hidden bg-gradient-to-br ${gradient} hover:-translate-y-1 transition-all duration-300`}
       style={{ boxShadow: '0 8px 28px rgba(0,0,0,0.2)' }}>
    <div className="absolute -bottom-4 -right-4 w-24 h-24 rounded-full bg-white/8" />
    <div className="relative">
      <div className="w-9 h-9 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center mb-3">
        <Icon className="w-4.5 h-4.5 text-white" style={{ width: 18, height: 18 }} />
      </div>
      <p className="text-2xl font-black tabular-nums">{value}</p>
      <p className="text-sm text-white/75 font-medium mt-0.5">{label}</p>
      {sub && <p className="text-[10px] text-white/50 mt-1">{sub}</p>}
    </div>
  </div>
);

export default function Analytics() {
  const [stats, setStats]         = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [activeChart, setActiveChart]   = useState('trends');

  const fetchData = async (showRefresh = false) => {
    if (showRefresh) setIsRefreshing(true);
    try {
      const res = await analyticsService.getDashboardStats();
      setStats(res.data.data);
    } catch { toast.error('Failed to load analytics'); }
    finally { setIsLoading(false); setIsRefreshing(false); }
  };

  useEffect(() => { fetchData(); }, []);

  if (isLoading) return (
    <div className="space-y-6 animate-fade-in">
      <div className="skeleton h-8 w-48 rounded-xl" />
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {[...Array(6)].map((_, i) => <div key={i} className="skeleton h-32 rounded-2xl" />)}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="skeleton h-80 rounded-2xl" />
        <div className="skeleton h-80 rounded-2xl" />
      </div>
    </div>
  );

  const { kpi = {}, charts = {} } = stats || {};

  const trendData = (charts.monthlyTrends || []).map((t) => ({
    ...t,
    month: format(parseISO(t.month + '-01'), 'MMM yy'),
  }));

  const deptData = (charts.departmentDistribution || []).sort((a, b) => b.count - a.count);
  const statusData = charts.onboardingByStatus || [];

  return (
    <div className="space-y-6 animate-fade-in">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-primary-500" />
            Analytics & Reports
          </h1>
          <p className="page-subtitle">Comprehensive insights into your onboarding performance</p>
        </div>
        <button
          onClick={() => fetchData(true)}
          disabled={isRefreshing}
          className={clsx(
            'flex items-center gap-2 text-sm font-semibold px-4 py-2 rounded-xl',
            'bg-dark-100 dark:bg-dark-700 text-dark-700 dark:text-dark-200',
            'hover:bg-primary-50 dark:hover:bg-primary-900/20 hover:text-primary-600',
            'border border-dark-200 dark:border-dark-600 transition-all duration-200',
            'disabled:opacity-50 self-start'
          )}
        >
          <RefreshCw className={clsx('w-3.5 h-3.5', isRefreshing && 'animate-spin')} />
          Refresh
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard icon={Users}        label="Total Employees"    value={kpi.totalEmployees ?? 0}       gradient="from-primary-600 to-violet-600" />
        <StatCard icon={Clock}        label="Active Onboardings" value={kpi.activeOnboardings ?? 0}    gradient="from-cyan-500 to-primary-600" />
        <StatCard icon={CheckCircle2} label="Completed"          value={kpi.completedOnboardings ?? 0} gradient="from-success-600 to-emerald-500" />
        <StatCard icon={XCircle}      label="Failed"             value={kpi.failedOnboardings ?? 0}    gradient="from-danger-600 to-rose-500" />
        <StatCard icon={TrendingUp}   label="Completion Rate"    value={`${kpi.completionRate ?? 0}%`} gradient="from-warning-500 to-orange-500" />
        <StatCard icon={Calendar}     label="Avg. Days"          value={`${kpi.avgCompletionDays ?? 0}d`} gradient="from-violet-600 to-purple-700" />
      </div>

      {/* Chart selector tabs */}
      <div className="flex gap-1 p-1 bg-dark-100 dark:bg-dark-800 rounded-xl w-fit">
        {[
          { key: 'trends',  label: 'Trends',       icon: Activity },
          { key: 'dept',    label: 'Departments',  icon: PieIcon },
          { key: 'status',  label: 'Status',       icon: BarChart3 },
        ].map(({ key, label, icon: Icon }) => (
          <button key={key}
            onClick={() => setActiveChart(key)}
            className={clsx(
              'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-200',
              activeChart === key
                ? 'bg-white dark:bg-dark-700 shadow text-dark-900 dark:text-white'
                : 'text-dark-500 hover:text-dark-700 dark:hover:text-dark-300'
            )}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </div>

      {/* Charts */}
      <div className="card p-6">
        {/* Trends Area Chart */}
        {activeChart === 'trends' && (
          <>
            <div className="mb-6">
              <h2 className="font-bold text-dark-800 dark:text-dark-100">Monthly Onboarding Trends</h2>
              <p className="text-xs text-dark-400 mt-0.5">Last 6 months overview</p>
            </div>
            {trendData.length > 0 ? (
              <ResponsiveContainer width="100%" height={340}>
                <AreaChart data={trendData} margin={{ top: 5, right: 10, left: -15, bottom: 0 }}>
                  <defs>
                    <linearGradient id="aTotal" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="aCompleted" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#22c55e" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="aFailed" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ef4444" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-dark-200 dark:text-dark-700" strokeOpacity={0.4} />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11, paddingTop: 12 }} />
                  <Area type="monotone" dataKey="total"     stroke="#6366f1" strokeWidth={2.5} fill="url(#aTotal)"     name="Total" dot={{ r: 3, strokeWidth: 0, fill: '#6366f1' }} activeDot={{ r: 5 }} />
                  <Area type="monotone" dataKey="completed" stroke="#22c55e" strokeWidth={2}   fill="url(#aCompleted)" name="Completed" dot={{ r: 3, strokeWidth: 0, fill: '#22c55e' }} activeDot={{ r: 5 }} />
                  <Area type="monotone" dataKey="failed"    stroke="#ef4444" strokeWidth={2}   fill="url(#aFailed)"    name="Failed" dot={{ r: 3, strokeWidth: 0, fill: '#ef4444' }} activeDot={{ r: 5 }} />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[340px] flex items-center justify-center text-dark-300 dark:text-dark-600 text-sm">
                No trend data available
              </div>
            )}
          </>
        )}

        {/* Department Pie */}
        {activeChart === 'dept' && (
          <>
            <div className="mb-6">
              <h2 className="font-bold text-dark-800 dark:text-dark-100">Department Distribution</h2>
              <p className="text-xs text-dark-400 mt-0.5">Employee count by department</p>
            </div>
            {deptData.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie data={deptData} dataKey="count" nameKey="department" cx="50%" cy="50%"
                         outerRadius={110} innerRadius={65} strokeWidth={0} paddingAngle={2}>
                      {deptData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="space-y-2.5">
                  {deptData.map((d, i) => {
                    const totalAll = deptData.reduce((a, b) => a + b.count, 0);
                    const pct = totalAll > 0 ? Math.round((d.count / totalAll) * 100) : 0;
                    return (
                      <div key={i} className="flex items-center gap-3">
                        <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
                        <span className="flex-1 text-sm text-dark-600 dark:text-dark-300 truncate">{d.department}</span>
                        <span className="text-sm font-black text-dark-800 dark:text-dark-100">{d.count}</span>
                        <span className="text-xs text-dark-400 w-10 text-right">{pct}%</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-dark-300 dark:text-dark-600 text-sm">
                No department data
              </div>
            )}
          </>
        )}

        {/* Status Bar */}
        {activeChart === 'status' && (
          <>
            <div className="mb-6">
              <h2 className="font-bold text-dark-800 dark:text-dark-100">Onboarding by Status</h2>
              <p className="text-xs text-dark-400 mt-0.5">Current pipeline distribution</p>
            </div>
            {statusData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={statusData} margin={{ top: 5, right: 10, left: -15, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-dark-200 dark:text-dark-700" strokeOpacity={0.4} />
                  <XAxis dataKey="status" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="count" name="Count" radius={[8, 8, 0, 0]} barSize={48}>
                    {statusData.map((_, i) => (
                      <Cell key={i} fill={BAR_COLORS[i % BAR_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-dark-300 dark:text-dark-600 text-sm">
                No status data
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
