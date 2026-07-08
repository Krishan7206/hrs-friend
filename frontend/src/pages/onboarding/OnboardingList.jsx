import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { onboardingService } from '../../services';
import {
  Eye, ChevronLeft, ChevronRight, ClipboardList,
  RotateCcw, AlertTriangle, CheckCircle2, Clock, XCircle
} from 'lucide-react';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import clsx from 'clsx';

const STATUS_CONFIG = {
  COMPLETED:   { badge: 'badge-completed', icon: CheckCircle2, iconColor: 'text-success-500' },
  FAILED:      { badge: 'badge-failed',    icon: XCircle,      iconColor: 'text-danger-500'  },
  IN_PROGRESS: { badge: 'badge-progress',  icon: Clock,        iconColor: 'text-primary-500' },
  PENDING:     { badge: 'badge-pending',   icon: Clock,        iconColor: 'text-dark-400'    },
  ON_HOLD:     { badge: 'badge-pending',   icon: AlertTriangle,iconColor: 'text-warning-500' },
};

const AVATAR_GRADIENTS = [
  'from-primary-500 to-violet-600', 'from-cyan-500 to-primary-600',
  'from-success-500 to-emerald-600','from-warning-500 to-orange-500',
  'from-violet-500 to-purple-600',  'from-rose-500 to-pink-600',
];

export default function OnboardingList() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [onboardings, setOnboardings] = useState([]);
  const [total, setTotal]     = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  const page   = parseInt(searchParams.get('page') || '1');
  const limit  = 10;
  const status = searchParams.get('status') || '';

  const fetch = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await onboardingService.getAll({ page, limit, status });
      setOnboardings(res.data.data);
      setTotal(res.data.meta.total);
    } catch { toast.error('Failed to fetch onboardings'); }
    finally { setIsLoading(false); }
  }, [page, status]);

  useEffect(() => { fetch(); }, [fetch]);

  const setParam = (key, val) => {
    const p = new URLSearchParams(searchParams);
    if (val) p.set(key, val); else p.delete(key);
    p.set('page', '1');
    setSearchParams(p);
  };

  const totalPages = Math.ceil(total / limit);
  const STATUS_FILTERS = ['', 'PENDING', 'IN_PROGRESS', 'COMPLETED', 'FAILED', 'ON_HOLD'];

  return (
    <div className="space-y-6 animate-fade-in">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title flex items-center gap-2">
            <ClipboardList className="w-6 h-6 text-primary-500" />
            Onboarding Requests
          </h1>
          <p className="page-subtitle">{isLoading ? 'Loading…' : `${total.toLocaleString()} total workflows`}</p>
        </div>
      </div>

      {/* Status filter pills */}
      <div className="flex flex-wrap gap-2">
        {STATUS_FILTERS.map((s) => {
          const active = status === s;
          const label  = s === '' ? 'All' : s.replace('_', ' ');
          return (
            <button
              key={s}
              onClick={() => setParam('status', s)}
              className={clsx(
                'px-4 py-1.5 rounded-xl text-xs font-bold transition-all duration-200',
                active
                  ? 'text-white shadow-glow-sm'
                  : 'bg-dark-100 dark:bg-dark-800 text-dark-600 dark:text-dark-400 hover:bg-dark-200 dark:hover:bg-dark-700 border border-dark-200 dark:border-dark-700'
              )}
              style={active ? {
                background: 'linear-gradient(135deg, #4f46e5, #6366f1)',
                boxShadow: '0 4px 12px rgba(99,102,241,0.35)',
              } : {}}
            >
              {label}
            </button>
          );
        })}
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>Employee</th>
                <th>Department</th>
                <th>Status</th>
                <th>Progress</th>
                <th>Current Stage</th>
                <th>Retries</th>
                <th>Started</th>
                <th className="text-right pr-5">View</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                [...Array(6)].map((_, i) => (
                  <tr key={i}>
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="skeleton w-9 h-9 rounded-xl flex-shrink-0" />
                        <div className="space-y-1.5">
                          <div className="skeleton h-3.5 w-28 rounded" />
                          <div className="skeleton h-2.5 w-20 rounded" />
                        </div>
                      </div>
                    </td>
                    {[...Array(6)].map((_, j) => <td key={j}><div className="skeleton h-3.5 w-full rounded" /></td>)}
                    <td><div className="skeleton h-7 w-8 rounded-lg ml-auto" /></td>
                  </tr>
                ))
              ) : onboardings.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-16 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-14 h-14 rounded-2xl bg-dark-100 dark:bg-dark-800 flex items-center justify-center">
                        <ClipboardList className="w-7 h-7 text-dark-300 dark:text-dark-600" />
                      </div>
                      <p className="text-dark-400 font-medium">No onboarding requests found</p>
                    </div>
                  </td>
                </tr>
              ) : (
                onboardings.map((ob, idx) => {
                  const completedStages = ob.stages?.filter((s) => s.status === 'COMPLETED').length || 0;
                  const totalStages     = ob.stages?.length || 7;
                  const pct             = Math.round((completedStages / totalStages) * 100);
                  const currentStage    = ob.stages?.find((s) => s.stageNumber === ob.currentStage);
                  const cfg             = STATUS_CONFIG[ob.status] || STATUS_CONFIG.PENDING;
                  const StatusIcon      = cfg.icon;

                  return (
                    <tr
                      key={ob._id}
                      className="cursor-pointer animate-fade-in-up"
                      style={{ animationDelay: `${idx * 30}ms`, animationFillMode: 'both' }}
                      onClick={() => navigate(`/onboarding/${ob._id}`)}
                    >
                      {/* Employee */}
                      <td>
                        <div className="flex items-center gap-3">
                          <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-white text-xs font-black flex-shrink-0 bg-gradient-to-br ${AVATAR_GRADIENTS[idx % AVATAR_GRADIENTS.length]}`}>
                            {ob.employee?.firstName?.[0]}{ob.employee?.lastName?.[0]}
                          </div>
                          <div>
                            <p className="font-semibold text-sm text-dark-900 dark:text-dark-100">
                              {ob.employee?.firstName} {ob.employee?.lastName}
                            </p>
                            <p className="text-xs text-dark-400">{ob.employee?.employeeId}</p>
                          </div>
                        </div>
                      </td>

                      {/* Department */}
                      <td className="text-sm text-dark-500 dark:text-dark-400">{ob.employee?.department}</td>

                      {/* Status */}
                      <td>
                        <span className={`badge ${cfg.badge} flex items-center gap-1.5`}>
                          <StatusIcon className={`w-3 h-3 ${cfg.iconColor}`} />
                          {ob.status.replace('_', ' ')}
                        </span>
                      </td>

                      {/* Progress */}
                      <td>
                        <div className="flex items-center gap-2.5 min-w-[110px]">
                          {/* Segmented mini-bar */}
                          <div className="flex gap-0.5 flex-1">
                            {(ob.stages || Array(7).fill(null)).map((s, i) => (
                              <div key={i} className={clsx(
                                'flex-1 h-2 rounded-full',
                                s?.status === 'COMPLETED'   ? 'bg-success-500' :
                                s?.status === 'FAILED'      ? 'bg-danger-500' :
                                s?.status === 'IN_PROGRESS' ? 'bg-primary-500 animate-pulse-slow' :
                                'bg-dark-100 dark:bg-dark-700'
                              )} />
                            ))}
                          </div>
                          <span className="text-xs font-bold text-dark-500 dark:text-dark-400 w-8 text-right">{pct}%</span>
                        </div>
                      </td>

                      {/* Current Stage */}
                      <td>
                        <span className="text-sm text-dark-600 dark:text-dark-300">
                          {currentStage ? (
                            <span className="flex items-center gap-1.5">
                              <span className="text-[10px] text-dark-400 font-mono">S{currentStage.stageNumber}</span>
                              {currentStage.stageName}
                            </span>
                          ) : '—'}
                        </span>
                      </td>

                      {/* Retries */}
                      <td className="text-center">
                        {ob.totalRetries > 0 ? (
                          <span className="badge bg-warning-50 dark:bg-warning-500/10 text-warning-700 dark:text-warning-400 border border-warning-200 dark:border-warning-500/20 gap-1">
                            <RotateCcw className="w-2.5 h-2.5" /> {ob.totalRetries}
                          </span>
                        ) : <span className="text-dark-300 dark:text-dark-600 text-sm">—</span>}
                      </td>

                      {/* Date */}
                      <td className="text-sm text-dark-400">
                        {ob.startedAt ? format(new Date(ob.startedAt), 'MMM dd, yyyy') : '—'}
                      </td>

                      {/* View */}
                      <td className="text-right pr-4" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={() => navigate(`/onboarding/${ob._id}`)}
                          className="w-8 h-8 rounded-lg flex items-center justify-center ml-auto text-dark-400 hover:text-primary-500 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-all duration-150"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-5 py-3.5 border-t border-dark-100 dark:border-dark-700">
            <p className="text-xs text-dark-500">
              Page <span className="font-bold text-dark-800 dark:text-dark-200">{page}</span> of <span className="font-bold text-dark-800 dark:text-dark-200">{totalPages}</span>
            </p>
            <div className="flex gap-1">
              <button onClick={() => setParam('page', String(page - 1))} disabled={page <= 1}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-dark-500 hover:bg-dark-100 dark:hover:bg-dark-700 disabled:opacity-30 transition-all">
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button onClick={() => setParam('page', String(page + 1))} disabled={page >= totalPages}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-dark-500 hover:bg-dark-100 dark:hover:bg-dark-700 disabled:opacity-30 transition-all">
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
