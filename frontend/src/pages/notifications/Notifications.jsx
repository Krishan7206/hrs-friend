import { useState, useEffect, useCallback } from 'react';
import { notificationService } from '../../services';
import { Bell, CheckCheck, Trash2, CheckCircle2, XCircle, AlertTriangle, RotateCcw, User } from 'lucide-react';
import toast from 'react-hot-toast';
import { formatDistanceToNow } from 'date-fns';
import clsx from 'clsx';

const TYPE_ICONS = {
  EMPLOYEE_CREATED: User,
  STAGE_COMPLETED: CheckCircle2,
  STAGE_FAILED: XCircle,
  STAGE_RETRIED: RotateCcw,
  ONBOARDING_COMPLETED: CheckCircle2,
  EMPLOYEE_UPDATED: User,
  EMPLOYEE_DELETED: Trash2,
  APPROVAL_REQUIRED: AlertTriangle,
  SYSTEM: Bell,
};

const TYPE_COLORS = {
  EMPLOYEE_CREATED: 'text-primary-500 bg-primary-500/10',
  STAGE_COMPLETED:  'text-success-500 bg-success-500/10',
  STAGE_FAILED:     'text-danger-500  bg-danger-500/10',
  STAGE_RETRIED:    'text-warning-500 bg-warning-500/10',
  ONBOARDING_COMPLETED: 'text-success-500 bg-success-500/10',
  APPROVAL_REQUIRED: 'text-warning-500 bg-warning-500/10',
};

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [total, setTotal] = useState(0);

  const fetch = useCallback(async () => {
    try {
      const res = await notificationService.getAll({ limit: 50 });
      setNotifications(res.data.data);
      setTotal(res.data.meta.total);
      setUnreadCount(res.data.meta.unreadCount);
    } catch { toast.error('Failed to load notifications'); }
    finally { setIsLoading(false); }
  }, []);

  useEffect(() => { fetch(); }, [fetch]);

  const handleMarkRead = async (id) => {
    try {
      await notificationService.markAsRead(id);
      setNotifications((prev) => prev.map((n) => n._id === id ? { ...n, isRead: true } : n));
      setUnreadCount((c) => Math.max(0, c - 1));
    } catch {}
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationService.markAllAsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
      toast.success('All notifications marked as read');
    } catch {}
  };

  const handleDelete = async (id) => {
    try {
      await notificationService.delete(id);
      setNotifications((prev) => prev.filter((n) => n._id !== id));
      toast.success('Notification deleted');
    } catch {}
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title flex items-center gap-3">
            Notifications
            {unreadCount > 0 && (
              <span className="badge bg-primary-500 text-white">{unreadCount} unread</span>
            )}
          </h1>
          <p className="page-subtitle">{total} total notifications</p>
        </div>
        {unreadCount > 0 && (
          <button onClick={handleMarkAllRead} className="btn-secondary flex items-center gap-2 text-sm">
            <CheckCheck className="w-4 h-4" /> Mark All Read
          </button>
        )}
      </div>

      <div className="card divide-y divide-dark-100 dark:divide-dark-800">
        {isLoading ? (
          [...Array(5)].map((_, i) => (
            <div key={i} className="p-4 flex gap-4">
              <div className="skeleton w-10 h-10 rounded-xl flex-shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="skeleton h-4 w-3/4" />
                <div className="skeleton h-3 w-full" />
              </div>
            </div>
          ))
        ) : notifications.length === 0 ? (
          <div className="p-12 text-center">
            <Bell className="w-12 h-12 mx-auto text-dark-200 dark:text-dark-700 mb-3" />
            <p className="text-dark-400">No notifications yet</p>
          </div>
        ) : notifications.map((n) => {
          const Icon = TYPE_ICONS[n.type] || Bell;
          const colorClass = TYPE_COLORS[n.type] || 'text-dark-400 bg-dark-100';

          return (
            <div
              key={n._id}
              className={clsx(
                'p-4 flex gap-4 hover:bg-dark-50 dark:hover:bg-dark-800/30 transition-colors',
                !n.isRead && 'bg-primary-50/50 dark:bg-primary-900/10'
              )}
            >
              <div className={clsx('w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0', colorClass)}>
                <Icon className="w-5 h-5" />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className={clsx('font-semibold text-sm', !n.isRead ? 'text-dark-900 dark:text-dark-50' : 'text-dark-600 dark:text-dark-300')}>
                      {n.title}
                      {!n.isRead && <span className="inline-block w-2 h-2 bg-primary-500 rounded-full ml-2 align-middle" />}
                    </p>
                    <p className="text-sm text-dark-500 dark:text-dark-400 mt-0.5">{n.message}</p>
                    <p className="text-xs text-dark-300 dark:text-dark-600 mt-1">
                      {formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}
                    </p>
                  </div>
                  <div className="flex gap-1 flex-shrink-0">
                    {!n.isRead && (
                      <button onClick={() => handleMarkRead(n._id)} className="btn-ghost p-1.5" title="Mark as read">
                        <CheckCircle2 className="w-4 h-4" />
                      </button>
                    )}
                    <button onClick={() => handleDelete(n._id)} className="btn-ghost p-1.5 text-danger-400 hover:text-danger-600" title="Delete">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
