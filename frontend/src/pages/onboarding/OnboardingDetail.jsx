import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { onboardingService } from '../../services';
import { useAuth } from '../../context/AuthContext';
import {
  ArrowLeft, CheckCircle2, XCircle, Clock, RotateCcw, AlertTriangle,
  ChevronRight, User, Calendar, Briefcase, Zap, BarChart3, Flag
} from 'lucide-react';
import toast from 'react-hot-toast';
import { format, formatDistanceToNow } from 'date-fns';
import clsx from 'clsx';

/* ── Stage configuration ─────────────── */
const STAGE_CONFIG = {
  COMPLETED:   { icon: CheckCircle2, iconColor: 'text-success-500',  bgColor: 'bg-success-500/10  border-success-500/25',  dotColor: 'bg-success-500',  lineColor: 'bg-success-400' },
  FAILED:      { icon: XCircle,      iconColor: 'text-danger-500',   bgColor: 'bg-danger-500/10   border-danger-500/25',   dotColor: 'bg-danger-500',   lineColor: 'bg-dark-200 dark:bg-dark-700' },
  IN_PROGRESS: { icon: Clock,        iconColor: 'text-primary-500',  bgColor: 'bg-primary-500/8   border-primary-500/30', dotColor: 'bg-primary-500',  lineColor: 'bg-dark-200 dark:bg-dark-700' },
  PENDING:     { icon: Clock,        iconColor: 'text-dark-300 dark:text-dark-600', bgColor: 'bg-transparent border-dark-200 dark:border-dark-700', dotColor: 'bg-dark-200 dark:bg-dark-700', lineColor: 'bg-dark-200 dark:bg-dark-700' },
};

const STATUS_BADGE = {
  COMPLETED:   'badge-completed',
  FAILED:      'badge-failed',
  IN_PROGRESS: 'badge-progress',
  PENDING:     'badge-pending',
  ON_HOLD:     'badge-pending',
};

/* ── Modal components ───────────────── */
const Modal = ({ children, onClose }) => (
  <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
       onClick={onClose}>
    <div onClick={(e) => e.stopPropagation()}
         className="card w-full max-w-md animate-scale-in shadow-xl-dark">
      {children}
    </div>
  </div>
);

const FailModal = ({ onClose, onSubmit }) => {
  const [reason, setReason] = useState('');
  return (
    <Modal onClose={onClose}>
      <div className="p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-danger-500/10 border border-danger-500/20 flex items-center justify-center">
            <XCircle className="w-5 h-5 text-danger-500" />
          </div>
          <div>
            <h3 className="font-bold text-dark-900 dark:text-white">Mark Stage as Failed</h3>
            <p className="text-xs text-dark-400">This will be logged in the audit trail</p>
          </div>
        </div>
        <textarea
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="e.g. Equipment out of stock, document missing…"
          className="form-input min-h-[100px] resize-none mb-4 text-sm"
          autoFocus
        />
        <div className="flex gap-3">
          <button onClick={onClose} className="btn-secondary flex-1 text-sm">Cancel</button>
          <button
            onClick={() => { if (reason.trim()) onSubmit(reason); else toast.error('Failure reason is required'); }}
            className="btn-danger flex-1 text-sm"
          >Mark as Failed</button>
        </div>
      </div>
    </Modal>
  );
};

const RetryModal = ({ stage, onClose, onSubmit }) => {
  const [notes, setNotes] = useState('');
  return (
    <Modal onClose={onClose}>
      <div className="p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-warning-500/10 border border-warning-500/20 flex items-center justify-center">
            <RotateCcw className="w-5 h-5 text-warning-500" />
          </div>
          <div>
            <h3 className="font-bold text-dark-900 dark:text-white">Retry Stage</h3>
            <p className="text-xs text-dark-400">{stage?.stageName}</p>
          </div>
        </div>
        <div className="p-3 rounded-xl bg-primary-50 dark:bg-primary-900/15 border border-primary-200 dark:border-primary-700/30 mb-4">
          <p className="text-xs text-primary-700 dark:text-primary-300 font-medium leading-relaxed">
            <Zap className="w-3.5 h-3.5 inline mr-1 text-primary-500" />
            <strong>Smart Retry:</strong> Only this failed stage will be retried. All {stage?.stageNumber - 1 > 0 ? stage?.stageNumber - 1 : 0} previously completed stages are preserved.
          </p>
        </div>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Add notes for this retry attempt (optional)"
          className="form-input min-h-[80px] resize-none mb-4 text-sm"
          autoFocus
        />
        <div className="flex gap-3">
          <button onClick={onClose} className="btn-secondary flex-1 text-sm">Cancel</button>
          <button onClick={() => onSubmit(notes)} className="btn-primary flex-1 text-sm flex items-center justify-center gap-2">
            <RotateCcw className="w-4 h-4" /> Retry Stage
          </button>
        </div>
      </div>
    </Modal>
  );
};

/* ── Main component ─────────────────── */
export default function OnboardingDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isHRManager } = useAuth();

  const [onboarding, setOnboarding] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [failModal, setFailModal] = useState(null);
  const [retryModal, setRetryModal] = useState(null);
  const [processing, setProcessing] = useState(false);

  const fetchOnboarding = async () => {
    try {
      const res = await onboardingService.getById(id);
      setOnboarding(res.data.data);
    } catch { toast.error('Failed to load onboarding'); }
    finally { setIsLoading(false); }
  };

  useEffect(() => { fetchOnboarding(); }, [id]);

  const handleAdvance = async (stageNumber) => {
    setProcessing(true);
    try {
      await onboardingService.advanceStage(id, stageNumber, { notes: 'Stage completed manually' });
      toast.success('Stage advanced successfully!');
      await fetchOnboarding();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to advance stage'); }
    finally { setProcessing(false); }
  };

  const handleFail = async (stageNumber, reason) => {
    setProcessing(true);
    try {
      await onboardingService.failStage(id, stageNumber, { failureReason: reason });
      toast.error('Stage marked as failed');
      setFailModal(null);
      await fetchOnboarding();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setProcessing(false); }
  };

  const handleRetry = async (stageNumber, notes) => {
    setProcessing(true);
    try {
      await onboardingService.retryStage(id, stageNumber, { notes });
      toast.success('Retry initiated! Stage is now IN PROGRESS');
      setRetryModal(null);
      await fetchOnboarding();
    } catch (err) { toast.error(err.response?.data?.message || 'Retry failed'); }
    finally { setProcessing(false); }
  };

  /* ── Loading ─── */
  if (isLoading) return (
    <div className="space-y-6 max-w-4xl mx-auto animate-fade-in">
      <div className="skeleton h-8 w-64 rounded-xl" />
      <div className="skeleton h-32 rounded-2xl" />
      <div className="skeleton h-96 rounded-2xl" />
    </div>
  );

  if (!onboarding) return (
    <div className="text-center py-20 text-dark-400">Onboarding not found</div>
  );

  const { employee, stages, status, completionPercentage, totalRetries } = onboarding;

  const completedCount   = stages.filter((s) => s.status === 'COMPLETED').length;
  const failedCount      = stages.filter((s) => s.status === 'FAILED').length;
  const inProgressCount  = stages.filter((s) => s.status === 'IN_PROGRESS').length;

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">

      {/* ── Header ─────────────────── */}
      <div className="flex items-start gap-4">
        <button onClick={() => navigate(-1)} className="btn-ghost p-2 mt-0.5 flex-shrink-0">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex-1">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="page-title">{employee?.firstName} {employee?.lastName}</h1>
            <span className={`badge ${STATUS_BADGE[status]}`}>{status.replace('_', ' ')}</span>
            {totalRetries > 0 && (
              <span className="badge bg-warning-50 dark:bg-warning-500/10 text-warning-700 dark:text-warning-400 border border-warning-200 dark:border-warning-500/20">
                <RotateCcw className="w-3 h-3" /> {totalRetries} Retries
              </span>
            )}
          </div>
          <div className="flex items-center gap-4 mt-1.5 text-xs text-dark-400 flex-wrap">
            <span className="flex items-center gap-1"><Briefcase className="w-3.5 h-3.5" />{employee?.department}</span>
            <span className="flex items-center gap-1"><User className="w-3.5 h-3.5" />{employee?.designation}</span>
            {onboarding.startedAt && (
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />
                Started {format(new Date(onboarding.startedAt), 'MMM dd, yyyy')}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* ── Progress Overview ───────── */}
      <div className="card p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-dark-800 dark:text-dark-100 flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-primary-500" />
            Overall Progress
          </h2>
          <span className="text-3xl font-black text-gradient">{completionPercentage}%</span>
        </div>

        {/* Segmented progress bar */}
        <div className="flex gap-0.5 h-3 rounded-full overflow-hidden mb-4">
          {stages.map((s, i) => (
            <div key={i} className={clsx(
              'flex-1 transition-all duration-500',
              s.status === 'COMPLETED'   ? 'bg-success-500' :
              s.status === 'FAILED'      ? 'bg-danger-500' :
              s.status === 'IN_PROGRESS' ? 'bg-primary-500 animate-pulse-slow' :
              'bg-dark-100 dark:bg-dark-700'
            )} style={{ animationDelay: `${i * 100}ms` }} />
          ))}
        </div>

        <div className="grid grid-cols-3 gap-4">
          {[
            { icon: CheckCircle2, label: 'Completed', count: completedCount,   color: 'text-success-500' },
            { icon: XCircle,      label: 'Failed',    count: failedCount,      color: 'text-danger-500'  },
            { icon: Clock,        label: 'Pending',   count: stages.length - completedCount - failedCount - inProgressCount, color: 'text-dark-400' },
          ].map(({ icon: Icon, label, count, color }) => (
            <div key={label} className="flex items-center gap-2">
              <Icon className={`w-4 h-4 ${color}`} />
              <span className="text-sm text-dark-500 dark:text-dark-400">{count} {label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ── Timeline Pipeline ───────── */}
      <div className="card p-6">
        <h2 className="font-bold text-dark-800 dark:text-dark-100 mb-6 flex items-center gap-2">
          <Flag className="w-4 h-4 text-primary-500" />
          Onboarding Pipeline
        </h2>

        <div className="relative">
          {stages.map((stage, idx) => {
            const cfg = STAGE_CONFIG[stage.status] || STAGE_CONFIG.PENDING;
            const Icon = cfg.icon;
            const isLast = idx === stages.length - 1;

            const canAdvance = isHRManager() && ['PENDING', 'IN_PROGRESS'].includes(stage.status) && stage.stageNumber !== 7;
            const canFail    = isHRManager() && ['IN_PROGRESS', 'PENDING'].includes(stage.status) && stage.stageNumber !== 1;
            const canRetry   = isHRManager() && stage.status === 'FAILED';

            return (
              <div key={stage._id || idx} className="relative flex gap-4 pb-6">
                {/* Connector line */}
                {!isLast && (
                  <div className={clsx('absolute left-5 top-10 bottom-0 w-0.5', cfg.lineColor)} />
                )}

                {/* Stage dot/icon */}
                <div className="flex-shrink-0 relative z-10">
                  <div className={clsx(
                    'w-10 h-10 rounded-xl border-2 flex items-center justify-center',
                    'transition-all duration-300',
                    stage.status === 'COMPLETED'   ? 'bg-success-500/15 border-success-500/40' :
                    stage.status === 'FAILED'      ? 'bg-danger-500/15  border-danger-500/40' :
                    stage.status === 'IN_PROGRESS' ? 'bg-primary-500/15 border-primary-500/40 shadow-[0_0_12px_rgba(99,102,241,0.3)]' :
                    'bg-dark-100 dark:bg-dark-800 border-dark-200 dark:border-dark-700'
                  )}>
                    <Icon className={clsx('w-4.5 h-4.5', cfg.iconColor)} style={{ width: '18px', height: '18px' }} />
                  </div>
                </div>

                {/* Content */}
                <div className={clsx(
                  'flex-1 min-w-0 rounded-2xl border p-4 transition-all duration-200',
                  cfg.bgColor
                )}>
                  <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span className="text-[10px] text-dark-400 font-mono font-semibold uppercase tracking-wider">
                          Stage {stage.stageNumber}
                        </span>
                        {stage.retryCount > 0 && (
                          <span className="badge bg-warning-50 dark:bg-warning-500/10 text-warning-700 dark:text-warning-400 border border-warning-200 dark:border-warning-500/20 text-[10px]">
                            <RotateCcw className="w-2.5 h-2.5" /> {stage.retryCount}x retried
                          </span>
                        )}
                      </div>

                      <h3 className={clsx(
                        'font-bold text-sm mb-1',
                        stage.status === 'PENDING' ? 'text-dark-400 dark:text-dark-500' : 'text-dark-900 dark:text-dark-100'
                      )}>
                        {stage.stageName}
                      </h3>

                      {/* Timestamps */}
                      <div className="flex items-center gap-3 text-[10px] text-dark-400 flex-wrap">
                        {stage.completedAt && (
                          <span className="flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3 text-success-500" />
                            Completed {format(new Date(stage.completedAt), 'MMM dd, yyyy HH:mm')}
                          </span>
                        )}
                        {stage.failedAt && (
                          <span className="flex items-center gap-1">
                            <XCircle className="w-3 h-3 text-danger-500" />
                            Failed {format(new Date(stage.failedAt), 'MMM dd, yyyy HH:mm')}
                          </span>
                        )}
                        {stage.lastRetriedAt && (
                          <span className="flex items-center gap-1">
                            <RotateCcw className="w-3 h-3 text-warning-500" />
                            Retried {formatDistanceToNow(new Date(stage.lastRetriedAt), { addSuffix: true })}
                          </span>
                        )}
                      </div>

                      {/* Failure reason */}
                      {stage.status === 'FAILED' && stage.failureReason && (
                        <div className="flex items-start gap-2 mt-3 p-2.5 rounded-xl bg-danger-500/8 border border-danger-500/15">
                          <AlertTriangle className="w-3.5 h-3.5 text-danger-500 flex-shrink-0 mt-0.5" />
                          <p className="text-xs text-danger-700 dark:text-danger-400 leading-relaxed">{stage.failureReason}</p>
                        </div>
                      )}

                      {/* Notes */}
                      {stage.notes && stage.status !== 'FAILED' && (
                        <p className="text-xs text-dark-500 dark:text-dark-400 mt-2 italic">
                          📝 {stage.notes}
                        </p>
                      )}
                    </div>

                    {/* Actions */}
                    {isHRManager() && (
                      <div className="flex gap-2 flex-shrink-0">
                        {canAdvance && (
                          <button
                            onClick={() => handleAdvance(stage.stageNumber)}
                            disabled={processing}
                            className="btn-primary py-1.5 px-3 text-xs flex items-center gap-1.5"
                          >
                            <ChevronRight className="w-3.5 h-3.5" /> Complete
                          </button>
                        )}
                        {canFail && (
                          <button
                            onClick={() => setFailModal(stage.stageNumber)}
                            disabled={processing}
                            className="btn-danger py-1.5 px-3 text-xs flex items-center gap-1.5"
                          >
                            <XCircle className="w-3.5 h-3.5" /> Fail
                          </button>
                        )}
                        {canRetry && (
                          <button
                            onClick={() => setRetryModal(stage)}
                            disabled={processing}
                            className="py-1.5 px-3 text-xs flex items-center gap-1.5 rounded-xl font-semibold text-warning-700 dark:text-warning-400 bg-warning-50 dark:bg-warning-500/10 border border-warning-200 dark:border-warning-500/20 hover:bg-warning-100 dark:hover:bg-warning-500/20 transition-all duration-200"
                          >
                            <RotateCcw className="w-3.5 h-3.5" /> Retry
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Modals ───────────────── */}
      {failModal !== null && (
        <FailModal onClose={() => setFailModal(null)} onSubmit={(r) => handleFail(failModal, r)} />
      )}
      {retryModal !== null && (
        <RetryModal stage={retryModal} onClose={() => setRetryModal(null)} onSubmit={(n) => handleRetry(retryModal.stageNumber, n)} />
      )}
    </div>
  );
}
