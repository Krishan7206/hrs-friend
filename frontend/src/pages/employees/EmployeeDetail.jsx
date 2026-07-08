import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { employeeService, onboardingService } from '../../services';
import { useAuth } from '../../context/AuthContext';
import { ArrowLeft, Edit2, UserCheck, Mail, Phone, MapPin, Calendar, Briefcase, DollarSign } from 'lucide-react';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import clsx from 'clsx';

const StatusBadge = ({ status }) => {
  const map = { Active: 'badge-completed', Onboarding: 'badge-progress', Inactive: 'badge-pending', Terminated: 'badge-failed' };
  return <span className={`badge ${map[status] || 'badge-pending'}`}>{status}</span>;
};

const InfoCard = ({ icon: Icon, label, value }) => (
  <div className="flex items-start gap-3">
    <div className="w-9 h-9 rounded-xl bg-primary-50 dark:bg-primary-900/20 flex items-center justify-center flex-shrink-0">
      <Icon className="w-4 h-4 text-primary-500" />
    </div>
    <div>
      <p className="text-xs text-dark-400 font-medium uppercase tracking-wide">{label}</p>
      <p className="text-sm font-semibold text-dark-800 dark:text-dark-100 mt-0.5">{value || '—'}</p>
    </div>
  </div>
);

export default function EmployeeDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isHRManager } = useAuth();

  const [employee, setEmployee] = useState(null);
  const [onboarding, setOnboarding] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [empRes, obRes] = await Promise.allSettled([
          employeeService.getById(id),
          onboardingService.getByEmployee(id),
        ]);
        if (empRes.status === 'fulfilled') setEmployee(empRes.value.data.data);
        if (obRes.status === 'fulfilled') setOnboarding(obRes.value.data.data);
      } catch { toast.error('Failed to load employee'); }
      finally { setIsLoading(false); }
    };
    fetchData();
  }, [id]);

  const handleInitiateOnboarding = async () => {
    try {
      const res = await onboardingService.initiate(id);
      setOnboarding(res.data.data);
      toast.success('Onboarding initiated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to initiate onboarding');
    }
  };

  if (isLoading) return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="skeleton h-8 w-64" />
      <div className="skeleton h-48 rounded-2xl" />
      <div className="grid grid-cols-2 gap-6">
        <div className="skeleton h-64 rounded-2xl" />
        <div className="skeleton h-64 rounded-2xl" />
      </div>
    </div>
  );

  if (!employee) return <div className="text-center py-20 text-dark-400">Employee not found</div>;

  const completedStages = onboarding?.stages?.filter((s) => s.status === 'COMPLETED').length || 0;
  const totalStages = onboarding?.stages?.length || 7;
  const pct = Math.round((completedStages / totalStages) * 100);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button onClick={() => navigate(-1)} className="btn-ghost p-2"><ArrowLeft className="w-5 h-5" /></button>
        <div className="flex-1">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="page-title">{employee.firstName} {employee.lastName}</h1>
            <StatusBadge status={employee.status} />
          </div>
          <p className="page-subtitle">{employee.employeeId} · {employee.department} · {employee.designation}</p>
        </div>
        <div className="flex gap-2">
          {isHRManager() && !onboarding && (
            <button onClick={handleInitiateOnboarding} className="btn-primary flex items-center gap-2 text-sm">
              <UserCheck className="w-4 h-4" /> Start Onboarding
            </button>
          )}
          {isHRManager() && (
            <button onClick={() => navigate(`/employees/${id}/edit`)} className="btn-secondary flex items-center gap-2 text-sm">
              <Edit2 className="w-4 h-4" /> Edit
            </button>
          )}
        </div>
      </div>

      {/* Employee Card */}
      <div className="card p-6">
        <div className="flex items-center gap-5 mb-6 pb-6 border-b border-dark-100 dark:border-dark-700">
          <div className="w-20 h-20 bg-gradient-primary rounded-2xl flex items-center justify-center flex-shrink-0">
            <span className="text-white text-2xl font-bold">{employee.firstName[0]}{employee.lastName[0]}</span>
          </div>
          <div>
            <h2 className="text-xl font-bold text-dark-900 dark:text-white">{employee.firstName} {employee.lastName}</h2>
            <p className="text-dark-500">{employee.designation} · {employee.employmentType}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <InfoCard icon={Mail}     label="Email"       value={employee.email} />
          <InfoCard icon={Phone}    label="Phone"       value={employee.phone} />
          <InfoCard icon={Briefcase} label="Department" value={employee.department} />
          <InfoCard icon={Calendar} label="Joining Date" value={employee.joiningDate ? format(new Date(employee.joiningDate), 'MMM dd, yyyy') : '—'} />
          <InfoCard icon={DollarSign} label="Salary"   value={employee.salary ? `$${employee.salary.toLocaleString()}` : undefined} />
          <InfoCard icon={MapPin}   label="City"        value={employee.address?.city} />
        </div>
      </div>

      {/* Onboarding Status */}
      {onboarding ? (
        <div className="card p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-bold text-dark-800 dark:text-dark-100">Onboarding Progress</h2>
            <Link to={`/onboarding/${onboarding._id}`} className="btn-ghost text-sm">View Full Details →</Link>
          </div>

          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-dark-500">{completedStages}/{totalStages} stages completed</span>
            <span className="font-bold text-primary-500">{pct}%</span>
          </div>
          <div className="h-3 bg-dark-100 dark:bg-dark-700 rounded-full overflow-hidden mb-6">
            <div className="h-full rounded-full bg-gradient-to-r from-primary-500 to-success-500 transition-all duration-700"
              style={{ width: `${pct}%` }} />
          </div>

          <div className="grid grid-cols-7 gap-2">
            {onboarding.stages?.map((stage) => (
              <div key={stage.stageNumber} className="flex flex-col items-center gap-1">
                <div className={clsx(
                  'w-full h-2 rounded-full',
                  stage.status === 'COMPLETED' ? 'bg-success-500' :
                  stage.status === 'FAILED'    ? 'bg-danger-500' :
                  stage.status === 'IN_PROGRESS'? 'bg-info-500 animate-pulse-slow' : 'bg-dark-200 dark:bg-dark-700'
                )} />
                <span className="text-[10px] text-dark-400 text-center leading-tight hidden sm:block">
                  {stage.stageName.split(' ').slice(0, 2).join(' ')}
                </span>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="card p-8 text-center">
          <UserCheck className="w-12 h-12 mx-auto text-dark-200 dark:text-dark-700 mb-3" />
          <p className="text-dark-500 mb-4">No onboarding process started yet</p>
          {isHRManager() && (
            <button onClick={handleInitiateOnboarding} className="btn-primary mx-auto">
              Start Onboarding Process
            </button>
          )}
        </div>
      )}
    </div>
  );
}
