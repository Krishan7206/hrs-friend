import { useState, useEffect } from 'react';
import { analyticsService } from '../../services';
import { Shield, ChevronLeft, ChevronRight } from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

const ACTION_COLORS = {
  CREATE: 'badge-completed', UPDATE: 'badge-progress', DELETE: 'badge-failed',
  STAGE_TRANSITION: 'badge-progress', RETRY: 'bg-warning-50 text-warning-700',
  LOGIN: 'badge-pending', LOGOUT: 'badge-pending',
};

export default function AuditLogs() {
  const [logs, setLogs] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [action, setAction] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const limit = 20;

  useEffect(() => {
    const fetch = async () => {
      setIsLoading(true);
      try {
        const res = await analyticsService.getAuditLogs({ page, limit, action });
        setLogs(res.data.data);
        setTotal(res.data.meta.total);
      } catch { toast.error('Failed to load audit logs'); }
      finally { setIsLoading(false); }
    };
    fetch();
  }, [page, action]);

  const totalPages = Math.ceil(total / limit);
  const ACTIONS = ['CREATE','UPDATE','DELETE','STAGE_TRANSITION','RETRY','LOGIN','LOGOUT','APPROVE','REJECT'];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="page-title flex items-center gap-2">
            <Shield className="w-7 h-7 text-primary-500" /> Audit Logs
          </h1>
          <p className="page-subtitle">{total} total audit entries</p>
        </div>
        <select value={action} onChange={(e) => { setAction(e.target.value); setPage(1); }} className="form-input max-w-[200px]">
          <option value="">All Actions</option>
          {ACTIONS.map((a) => <option key={a} value={a}>{a}</option>)}
        </select>
      </div>

      <div className="card overflow-hidden">
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Timestamp</th>
                <th>Performed By</th>
                <th>Action</th>
                <th>Entity</th>
                <th>Description</th>
                <th>Changed Fields</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i}>{[...Array(6)].map((__, j) => <td key={j}><div className="skeleton h-4 w-full rounded" /></td>)}</tr>
                ))
              ) : logs.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-12 text-dark-400">No audit logs found</td></tr>
              ) : logs.map((log) => (
                <tr key={log._id}>
                  <td className="text-xs text-dark-400 whitespace-nowrap">
                    {format(new Date(log.createdAt), 'MMM dd, HH:mm:ss')}
                  </td>
                  <td>
                    <div>
                      <p className="text-sm font-semibold">{log.performedByName}</p>
                      <p className="text-xs text-dark-400">{log.performedByRole}</p>
                    </div>
                  </td>
                  <td>
                    <span className={`badge ${ACTION_COLORS[log.action] || 'badge-pending'}`}>{log.action}</span>
                  </td>
                  <td className="text-sm text-dark-500">{log.entity}</td>
                  <td className="text-sm text-dark-600 dark:text-dark-300 max-w-xs">
                    <p className="truncate" title={log.description}>{log.description}</p>
                  </td>
                  <td className="text-xs text-dark-400">
                    {log.changedFields?.length > 0 ? (
                      <span className="font-mono">{log.changedFields.slice(0, 3).join(', ')}{log.changedFields.length > 3 ? '...' : ''}</span>
                    ) : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-dark-100 dark:border-dark-800">
            <p className="text-sm text-dark-500">Page {page} of {totalPages}</p>
            <div className="flex gap-2">
              <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page <= 1} className="btn-secondary py-1.5 px-3 disabled:opacity-50">
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page >= totalPages} className="btn-secondary py-1.5 px-3 disabled:opacity-50">
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
