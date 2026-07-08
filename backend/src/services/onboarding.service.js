const onboardingRepository = require('../repositories/onboarding.repository');
const employeeRepository = require('../repositories/employee.repository');
const auditLogRepository = require('../repositories/auditLog.repository');
const notificationService = require('./notification.service');
const { AppError } = require('../middlewares/errorHandler.middleware');
const { STAGE_STATUS, ONBOARDING_STATUS, STAGE_NAMES } = require('../models/OnboardingRequest');
const { AUDIT_ACTIONS, AUDIT_ENTITIES } = require('../models/AuditLog');
const { NOTIFICATION_TYPES } = require('../models/Notification');
const { getPaginationParams } = require('../utils/pagination.util');
const logger = require('../config/logger');

class OnboardingService {
  /**
   * Initiate onboarding for an employee.
   * Idempotent: throws if onboarding already exists for this employee.
   */
  async initiateOnboarding(employeeId, initiatedByUser) {
    const employee = await employeeRepository.findById(employeeId);
    if (!employee) throw new AppError('Employee not found', 404);

    // Idempotency check
    const existing = await onboardingRepository.findByEmployeeId(employeeId);
    if (existing) {
      throw new AppError(
        `Onboarding already exists for employee ${employee.fullName}. Duplicate onboarding prevented.`,
        409
      );
    }

    const onboarding = await onboardingRepository.create({
      employee: employeeId,
      initiatedBy: initiatedByUser._id,
      status: ONBOARDING_STATUS.IN_PROGRESS,
      startedAt: new Date(),
      expectedCompletionDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days
    });

    // Auto-complete Stage 1 (Employee Record Created)
    await this._completeStage(onboarding._id, 1, initiatedByUser, 'Employee record successfully created');

    // Notify admins
    await notificationService.createNotification({
      recipientId: initiatedByUser._id,
      type: NOTIFICATION_TYPES.EMPLOYEE_CREATED,
      title: 'New Employee Onboarding Started',
      message: `Onboarding initiated for ${employee.fullName}`,
      relatedEmployee: employeeId,
      relatedOnboarding: onboarding._id,
    });

    await auditLogRepository.create({
      performedBy: initiatedByUser._id,
      performedByName: `${initiatedByUser.firstName} ${initiatedByUser.lastName}`,
      performedByRole: initiatedByUser.role,
      action: AUDIT_ACTIONS.CREATE,
      entity: AUDIT_ENTITIES.ONBOARDING_REQUEST,
      entityId: onboarding._id,
      description: `Onboarding initiated for ${employee.fullName} (${employee.employeeId})`,
    });

    logger.info(`Onboarding initiated for employee ${employee.employeeId}`);
    return onboardingRepository.findById(onboarding._id);
  }

  async getOnboarding(id) {
    const onboarding = await onboardingRepository.findById(id);
    if (!onboarding) throw new AppError('Onboarding request not found', 404);
    return onboarding;
  }

  async getOnboardingByEmployee(employeeId) {
    const onboarding = await onboardingRepository.findByEmployeeId(employeeId);
    if (!onboarding) throw new AppError('No onboarding found for this employee', 404);
    return onboarding;
  }

  async getAllOnboardings(query) {
    const { page, limit, skip, sort } = getPaginationParams(query);
    const filter = {};

    if (query.status) filter.status = query.status;

    const { requests, total } = await onboardingRepository.findAll(filter, { skip, limit, sort });
    return { requests, total, page, limit };
  }

  /**
   * Advance the current stage to IN_PROGRESS, then COMPLETED.
   * Skips already-COMPLETED stages.
   */
  async advanceStage(onboardingId, stageNumber, performedByUser, notes = '') {
    const onboarding = await onboardingRepository.findById(onboardingId);
    if (!onboarding) throw new AppError('Onboarding not found', 404);

    if (onboarding.status === ONBOARDING_STATUS.COMPLETED) {
      throw new AppError('Onboarding is already completed', 400);
    }

    const stage = onboarding.stages.find((s) => s.stageNumber === stageNumber);
    if (!stage) throw new AppError(`Stage ${stageNumber} not found`, 404);

    if (stage.status === STAGE_STATUS.COMPLETED) {
      throw new AppError(`Stage ${stageNumber} is already completed`, 400);
    }

    if (stage.status === STAGE_STATUS.IN_PROGRESS) {
      throw new AppError(`Stage ${stageNumber} is already in progress`, 400);
    }

    await this._completeStage(onboardingId, stageNumber, performedByUser, notes);

    const updated = await onboardingRepository.findById(onboardingId);

    // Check if all stages are done
    const allCompleted = updated.stages.every((s) => s.status === STAGE_STATUS.COMPLETED);
    if (allCompleted) {
      await onboardingRepository.update(onboardingId, {
        status: ONBOARDING_STATUS.COMPLETED,
        completedAt: new Date(),
        currentStage: 7,
      });

      await employeeRepository.update(updated.employee._id, { status: 'Active' });

      await notificationService.createNotification({
        recipientId: performedByUser._id,
        type: NOTIFICATION_TYPES.ONBOARDING_COMPLETED,
        title: 'Onboarding Completed!',
        message: `${updated.employee.fullName} has completed all onboarding stages.`,
        relatedEmployee: updated.employee._id,
        relatedOnboarding: onboardingId,
      });
    }

    return onboardingRepository.findById(onboardingId);
  }

  /**
   * Mark a stage as FAILED.
   */
  async failStage(onboardingId, stageNumber, performedByUser, failureReason, notes = '') {
    const onboarding = await onboardingRepository.findById(onboardingId);
    if (!onboarding) throw new AppError('Onboarding not found', 404);

    const stageIndex = onboarding.stages.findIndex((s) => s.stageNumber === stageNumber);
    if (stageIndex === -1) throw new AppError(`Stage ${stageNumber} not found`, 404);

    const stage = onboarding.stages[stageIndex];
    if (stage.status === STAGE_STATUS.COMPLETED) {
      throw new AppError('Cannot fail a completed stage', 400);
    }

    // Build stage update
    const updatePath = `stages.${stageIndex}`;
    await onboardingRepository.update(onboardingId, {
      [`${updatePath}.status`]: STAGE_STATUS.FAILED,
      [`${updatePath}.failedAt`]: new Date(),
      [`${updatePath}.failureReason`]: failureReason,
      [`${updatePath}.notes`]: notes,
      [`${updatePath}.performedBy`]: performedByUser._id,
      status: ONBOARDING_STATUS.FAILED,
    });

    await notificationService.createNotification({
      recipientId: performedByUser._id,
      type: NOTIFICATION_TYPES.STAGE_FAILED,
      title: `Stage Failed: ${stage.stageName}`,
      message: `Stage "${stage.stageName}" failed for ${onboarding.employee.firstName} ${onboarding.employee.lastName}. Reason: ${failureReason}`,
      relatedEmployee: onboarding.employee._id,
      relatedOnboarding: onboardingId,
    });

    await auditLogRepository.create({
      performedBy: performedByUser._id,
      performedByName: `${performedByUser.firstName} ${performedByUser.lastName}`,
      performedByRole: performedByUser.role,
      action: AUDIT_ACTIONS.STAGE_TRANSITION,
      entity: AUDIT_ENTITIES.ONBOARDING_REQUEST,
      entityId: onboardingId,
      description: `Stage ${stageNumber} (${stage.stageName}) marked as FAILED. Reason: ${failureReason}`,
      previousValues: { status: stage.status },
      newValues: { status: STAGE_STATUS.FAILED, failureReason },
    });

    logger.warn(`Stage ${stageNumber} FAILED for onboarding ${onboardingId}: ${failureReason}`);
    return onboardingRepository.findById(onboardingId);
  }

  /**
   * RETRY LOGIC — Core Feature:
   * Retries ONLY the failed stage. Skips all COMPLETED stages.
   * Does not re-run stages that already passed.
   */
  async retryFailedStage(onboardingId, stageNumber, performedByUser, notes = '') {
    const onboarding = await onboardingRepository.findById(onboardingId);
    if (!onboarding) throw new AppError('Onboarding not found', 404);

    const stageIndex = onboarding.stages.findIndex((s) => s.stageNumber === stageNumber);
    if (stageIndex === -1) throw new AppError(`Stage ${stageNumber} not found`, 404);

    const stage = onboarding.stages[stageIndex];

    // Only allow retry on FAILED stages
    if (stage.status !== STAGE_STATUS.FAILED) {
      throw new AppError(
        `Stage ${stageNumber} cannot be retried. Current status: ${stage.status}. Only FAILED stages can be retried.`,
        400
      );
    }

    // Verify all previous stages are COMPLETED (no skipping)
    const previousStages = onboarding.stages.filter((s) => s.stageNumber < stageNumber);
    const allPreviousCompleted = previousStages.every((s) => s.status === STAGE_STATUS.COMPLETED);
    if (!allPreviousCompleted) {
      throw new AppError('Cannot retry: previous stages must be completed first', 400);
    }

    logger.info(
      `Retrying stage ${stageNumber} (${stage.stageName}) for onboarding ${onboardingId}. ` +
      `Skipping ${previousStages.filter(s => s.status === STAGE_STATUS.COMPLETED).length} completed stages.`
    );

    const updatePath = `stages.${stageIndex}`;
    await onboardingRepository.update(onboardingId, {
      [`${updatePath}.status`]: STAGE_STATUS.IN_PROGRESS,
      [`${updatePath}.failedAt`]: null,
      [`${updatePath}.failureReason`]: null,
      [`${updatePath}.lastRetriedAt`]: new Date(),
      [`${updatePath}.retryCount`]: stage.retryCount + 1,
      [`${updatePath}.notes`]: notes || `Retry attempt ${stage.retryCount + 1}`,
      status: ONBOARDING_STATUS.IN_PROGRESS,
      totalRetries: (onboarding.totalRetries || 0) + 1,
    });

    await notificationService.createNotification({
      recipientId: performedByUser._id,
      type: NOTIFICATION_TYPES.STAGE_RETRIED,
      title: `Stage Retried: ${stage.stageName}`,
      message: `Retry #${stage.retryCount + 1} initiated for stage "${stage.stageName}" for ${onboarding.employee.firstName} ${onboarding.employee.lastName}.`,
      relatedEmployee: onboarding.employee._id,
      relatedOnboarding: onboardingId,
    });

    await auditLogRepository.create({
      performedBy: performedByUser._id,
      performedByName: `${performedByUser.firstName} ${performedByUser.lastName}`,
      performedByRole: performedByUser.role,
      action: AUDIT_ACTIONS.RETRY,
      entity: AUDIT_ENTITIES.ONBOARDING_REQUEST,
      entityId: onboardingId,
      description: `Stage ${stageNumber} (${stage.stageName}) retry #${stage.retryCount + 1} initiated`,
      previousValues: { status: STAGE_STATUS.FAILED, retryCount: stage.retryCount },
      newValues: { status: STAGE_STATUS.IN_PROGRESS, retryCount: stage.retryCount + 1 },
    });

    return onboardingRepository.findById(onboardingId);
  }

  // Private: Complete a stage
  async _completeStage(onboardingId, stageNumber, performedByUser, notes = '') {
    const onboarding = await onboardingRepository.findById(onboardingId);
    const stageIndex = onboarding.stages.findIndex((s) => s.stageNumber === stageNumber);
    const stage = onboarding.stages[stageIndex];
    const updatePath = `stages.${stageIndex}`;

    await onboardingRepository.update(onboardingId, {
      [`${updatePath}.status`]: STAGE_STATUS.COMPLETED,
      [`${updatePath}.startedAt`]: new Date(),
      [`${updatePath}.completedAt`]: new Date(),
      [`${updatePath}.performedBy`]: performedByUser._id,
      [`${updatePath}.notes`]: notes,
      currentStage: Math.min(stageNumber + 1, 7),
    });

    await notificationService.createNotification({
      recipientId: performedByUser._id,
      type: NOTIFICATION_TYPES.STAGE_COMPLETED,
      title: `Stage Completed: ${stage.stageName}`,
      message: `Stage "${stage.stageName}" completed successfully.`,
      relatedEmployee: onboarding.employee._id || onboarding.employee,
      relatedOnboarding: onboardingId,
    });

    await auditLogRepository.create({
      performedBy: performedByUser._id,
      performedByName: `${performedByUser.firstName} ${performedByUser.lastName}`,
      performedByRole: performedByUser.role,
      action: AUDIT_ACTIONS.STAGE_TRANSITION,
      entity: AUDIT_ENTITIES.ONBOARDING_REQUEST,
      entityId: onboardingId,
      description: `Stage ${stageNumber} (${stage.stageName}) COMPLETED`,
      previousValues: { status: stage.status },
      newValues: { status: STAGE_STATUS.COMPLETED },
    });
  }
}

module.exports = new OnboardingService();
