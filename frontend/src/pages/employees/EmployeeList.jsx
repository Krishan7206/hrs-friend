import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { employeeService, onboardingService } from '../../services';
import {
  Plus, Search, Users, Eye, Edit2, Trash2, UserCheck,
  ChevronLeft, ChevronRight, Filter, X, Building2
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import clsx from 'clsx';

const DEPARTMENTS = ['Engineering', 'Human Resources', 'Finance', 'Marketing', 'Sales', 'Operations', 'Legal', 'Design', 'Product', 'Customer Support', 'Administration', 'IT'];
const STATUSES = ['Active', 'Onboarding', 'Inactive', 'Terminated'];

const STATUS_CONFIG = {
  Active:     { cls: 'badge-completed', dot: 'bg-success-500' },
  Onboarding: { cls: 'badge-progress',  dot: 'bg-primary-500 animate-pulse' },
  Inactive:   { cls: 'badge-pending',   dot: 'bg-warning-500' },
  Terminated: { cls: 'badge-failed',    dot: 'bg-danger-500' },
};

const AVATAR_GRADIENTS = [
  'from-primary-500 to-violet-600',
  'from-cyan-500 to-primary-600',
  'from-success-500 to-emerald-600',
  'from-warning-500 to-orange-500',
  'from-violet-500 to-purple-600',
  'from-rose-500 to-pink-600',
];

const StatusBadge = ({ status }) => {
  const cfg = STATUS_CONFIG[status] || { cls: 'badge-pending', dot: 'bg-dark-400' };
  return (
    <span className={`badge ${cfg.cls} flex items-center gap-1.5`}>
      <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${cfg.dot}`} />
      {status}
    </span>
  );
};

export default function EmployeeList() {
  const { isHRManager, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [employees, setEmployees] = useState([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [initiatingId, setInitiatingId] = useState(null);

  const page       = parseInt(searchParams.get('page') || '1');
  const limit      = 12;
  const search     = searchParams.get('search') || '';
  const department = searchParams.get('department') || '';
  const status     = searchParams.get('status') || '';

  const fetchEmployees = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await employeeService.getAll({ page, limit, search, department, status });
      setEmployees(res.data.data);
      setTotal(res.data.meta.total);
    } catch { toast.error('Failed to fetch employees'); }
    finally { setIsLoading(false); }
  }, [page, search, department, status]);

  useEffect(() => { fetchEmployees(); }, [fetchEmployees]);

  const setParam = (key, val) => {
    const p = new URLSearchParams(searchParams);
    if (val) p.set(key, val); else p.delete(key);
    p.set('page', '1');
    setSearchParams(p);
  };

  const handleDelete = async (id) => {
    try {
      await employeeService.delete(id);
      toast.success('Employee deleted');
      setDeleteTarget(null);
      fetchEmployees();
    } catch (err) { toast.error(err.response?.data?.message || 'Delete failed'); }
  };

  const handleInitiateOnboarding = async (employeeId) => {
    setInitiatingId(employeeId);
    try {
      await onboardingService.initiate(employeeId);
      toast.success('Onboarding initiated!');
      navigate('/onboarding');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to initiate onboarding'); }
    finally { setInitiatingId(null); }
  };

  const totalPages = Math.ceil(total / limit);
  const hasFilters = Boolean(search || department || status);

  return (
    <div className="space-y-6 animate-fade-in">

      {/* ── Header ─────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title flex items-center gap-2">
            <Users className="w-6 h-6 text-primary-500" />
            Employees
          </h1>
          <p className="page-subtitle">
            {isLoading ? 'Loading…' : `${total.toLocaleString()} total employees`}
          </p>
        </div>
        {isHRManager() && (
          <Link to="/employees/new" className="btn-primary flex items-center gap-2 self-start sm:self-auto text-sm">
            <Plus className="w-4 h-4" /> Add Employee
          </Link>
        )}
      </div>

      {/* ── Filters ────────────────── */}
      <div className="card p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-400" />
            <input
              type="text"
              placeholder="Search by name, email, ID, designation…"
              defaultValue={search}
              onChange={(e) => setParam('search', e.target.value)}
              className="form-input pl-9 pr-4"
            />
          </div>

          <div className="flex gap-2">
            <div className="relative">
              <select
                value={department}
                onChange={(e) => setParam('department', e.target.value)}
                className="form-input pl-3 pr-8 appearance-none min-w-[150px] cursor-pointer"
              >
                <option value="">All Departments</option>
                {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>

            <div className="relative">
              <select
                value={status}
                onChange={(e) => setParam('status', e.target.value)}
                className="form-input pl-3 pr-8 appearance-none min-w-[130px] cursor-pointer"
              >
                <option value="">All Statuses</option>
                {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>

            {hasFilters && (
              <button
                onClick={() => { setSearchParams(new URLSearchParams()); }}
                className="btn-ghost px-3 text-danger-500 hover:bg-danger-50 dark:hover:bg-danger-500/10 flex items-center gap-1.5 text-sm"
              >
                <X className="w-4 h-4" /> Clear
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ── Table ──────────────────── */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>Employee</th>
                <th>Employee ID</th>
                <th>Department</th>
                <th>Designation</th>
                <th>Joining Date</th>
                <th>Status</th>
                <th className="text-right pr-6">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                [...Array(8)].map((_, i) => (
                  <tr key={i}>
                    <td><div className="flex items-center gap-3">
                      <div className="skeleton w-9 h-9 rounded-xl flex-shrink-0" />
                      <div className="space-y-1.5 flex-1">
                        <div className="skeleton h-3.5 w-28 rounded" />
                        <div className="skeleton h-2.5 w-36 rounded" />
                      </div>
                    </div></td>
                    {[...Array(5)].map((__, j) => (
                      <td key={j}><div className="skeleton h-3.5 w-full rounded" /></td>
                    ))}
                    <td><div className="skeleton h-7 w-20 rounded-lg ml-auto" /></td>
                  </tr>
                ))
              ) : employees.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-16 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-14 h-14 rounded-2xl bg-dark-100 dark:bg-dark-700 flex items-center justify-center">
                        <Users className="w-7 h-7 text-dark-300 dark:text-dark-500" />
                      </div>
                      <p className="text-dark-400 font-medium">
                        {hasFilters ? 'No employees match your filters' : 'No employees yet'}
                      </p>
                      {hasFilters && (
                        <button onClick={() => setSearchParams(new URLSearchParams())} className="btn-ghost text-sm text-primary-500">
                          Clear filters
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                employees.map((emp, idx) => (
                  <tr
                    key={emp._id}
                    className="cursor-pointer animate-fade-in-up"
                    style={{ animationDelay: `${idx * 30}ms`, animationFillMode: 'both' }}
                    onClick={() => navigate(`/employees/${emp._id}`)}
                  >
                    <td onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center gap-3">
                        <div className={`w-9 h-9 flex-shrink-0 rounded-xl flex items-center justify-center text-white text-xs font-black bg-gradient-to-br ${AVATAR_GRADIENTS[idx % AVATAR_GRADIENTS.length]}`}>
                          {emp.firstName[0]}{emp.lastName[0]}
                        </div>
                        <div>
                          <button
                            onClick={() => navigate(`/employees/${emp._id}`)}
                            className="font-semibold text-dark-900 dark:text-dark-100 text-sm hover:text-primary-600 dark:hover:text-primary-400 transition-colors text-left"
                          >
                            {emp.firstName} {emp.lastName}
                          </button>
                          <p className="text-xs text-dark-400">{emp.email}</p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <code className="text-xs bg-dark-100 dark:bg-dark-700 border border-dark-200 dark:border-dark-600 px-2 py-0.5 rounded-lg font-mono">
                        {emp.employeeId}
                      </code>
                    </td>
                    <td>
                      <span className="flex items-center gap-1.5 text-dark-600 dark:text-dark-300 text-sm">
                        <Building2 className="w-3.5 h-3.5 text-dark-300 dark:text-dark-600" />
                        {emp.department}
                      </span>
                    </td>
                    <td className="text-dark-600 dark:text-dark-300 text-sm">{emp.designation}</td>
                    <td className="text-dark-400 text-sm">
                      {emp.joiningDate ? format(new Date(emp.joiningDate), 'MMM dd, yyyy') : '—'}
                    </td>
                    <td><StatusBadge status={emp.status} /></td>
                    <td>
                      <div
                        className="flex items-center justify-end gap-1 pr-2"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          onClick={() => navigate(`/employees/${emp._id}`)}
                          className="w-8 h-8 rounded-lg flex items-center justify-center text-dark-400 hover:text-primary-500 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-all duration-150"
                          title="View"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        {isHRManager() && (
                          <button
                            onClick={() => navigate(`/employees/${emp._id}/edit`)}
                            className="w-8 h-8 rounded-lg flex items-center justify-center text-dark-400 hover:text-warning-500 hover:bg-warning-50 dark:hover:bg-warning-500/10 transition-all duration-150"
                            title="Edit"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                        )}
                        {isHRManager() && emp.status === 'Onboarding' && (
                          <button
                            onClick={() => handleInitiateOnboarding(emp._id)}
                            disabled={initiatingId === emp._id}
                            className="w-8 h-8 rounded-lg flex items-center justify-center text-dark-400 hover:text-success-500 hover:bg-success-50 dark:hover:bg-success-500/10 transition-all duration-150 disabled:opacity-50"
                            title="Start Onboarding"
                          >
                            {initiatingId === emp._id
                              ? <div className="w-3.5 h-3.5 border-2 border-success-500 border-t-transparent rounded-full animate-spin" />
                              : <UserCheck className="w-4 h-4" />
                            }
                          </button>
                        )}
                        {isAdmin() && (
                          <button
                            onClick={() => setDeleteTarget(emp)}
                            className="w-8 h-8 rounded-lg flex items-center justify-center text-dark-400 hover:text-danger-500 hover:bg-danger-50 dark:hover:bg-danger-500/10 transition-all duration-150"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-5 py-3.5 border-t border-dark-100 dark:border-dark-700">
            <p className="text-xs text-dark-500">
              Showing <span className="font-bold text-dark-700 dark:text-dark-200">{((page - 1) * limit) + 1}–{Math.min(page * limit, total)}</span> of <span className="font-bold text-dark-700 dark:text-dark-200">{total}</span>
            </p>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setParam('page', String(page - 1))}
                disabled={page <= 1}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-dark-500 hover:text-dark-800 dark:hover:text-dark-200 hover:bg-dark-100 dark:hover:bg-dark-700 disabled:opacity-30 transition-all"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              {[...Array(Math.min(totalPages, 5))].map((_, i) => {
                const p = i + 1;
                return (
                  <button
                    key={p}
                    onClick={() => setParam('page', String(p))}
                    className={clsx(
                      'w-8 h-8 rounded-lg text-xs font-bold transition-all',
                      p === page
                        ? 'bg-gradient-to-br from-primary-600 to-primary-500 text-white shadow-glow-sm'
                        : 'text-dark-500 hover:bg-dark-100 dark:hover:bg-dark-700 hover:text-dark-800 dark:hover:text-dark-200'
                    )}
                  >
                    {p}
                  </button>
                );
              })}

              <button
                onClick={() => setParam('page', String(page + 1))}
                disabled={page >= totalPages}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-dark-500 hover:text-dark-800 dark:hover:text-dark-200 hover:bg-dark-100 dark:hover:bg-dark-700 disabled:opacity-30 transition-all"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ── Delete Modal ─────────── */}
      {deleteTarget && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="card p-6 max-w-sm w-full animate-scale-in shadow-xl-dark">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-danger-500/10 border border-danger-500/20 flex items-center justify-center">
                <Trash2 className="w-5 h-5 text-danger-500" />
              </div>
              <div>
                <h3 className="font-bold text-dark-900 dark:text-white">Delete Employee</h3>
                <p className="text-xs text-dark-400">This action cannot be undone</p>
              </div>
            </div>
            <p className="text-sm text-dark-600 dark:text-dark-300 mb-5">
              Are you sure you want to delete{' '}
              <strong className="text-dark-900 dark:text-white">{deleteTarget.firstName} {deleteTarget.lastName}</strong>?
            </p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteTarget(null)} className="btn-secondary flex-1 text-sm">Cancel</button>
              <button onClick={() => handleDelete(deleteTarget._id)} className="btn-danger flex-1 text-sm">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
