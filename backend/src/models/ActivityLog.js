const mongoose = require('mongoose');

const ACTIVITY_ACTIONS = {
  EMPLOYEE_CREATED: 'EMPLOYEE_CREATED',
  EMPLOYEE_UPDATED: 'EMPLOYEE_UPDATED',
  EMPLOYEE_DELETED: 'EMPLOYEE_DELETED',
  ONBOARDING_STARTED: 'ONBOARDING_STARTED',
  STAGE_STARTED: 'STAGE_STARTED',
  STAGE_COMPLETED: 'STAGE_COMPLETED',
  STAGE_FAILED: 'STAGE_FAILED',
  STAGE_RETRIED: 'STAGE_RETRIED',
  ONBOARDING_COMPLETED: 'ONBOARDING_COMPLETED',
  USER_LOGIN: 'USER_LOGIN',
  USER_LOGOUT: 'USER_LOGOUT',
  USER_REGISTERED: 'USER_REGISTERED',
  PASSWORD_RESET: 'PASSWORD_RESET',
};

const activityLogSchema = new mongoose.Schema(
  {
    actor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    actorName: {
      type: String,
      required: true,
    },
    actorRole: {
      type: String,
      required: true,
    },
    action: {
      type: String,
      enum: Object.values(ACTIVITY_ACTIONS),
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    relatedEmployee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee',
      default: null,
    },
    relatedOnboarding: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'OnboardingRequest',
      default: null,
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    ipAddress: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
activityLogSchema.index({ actor: 1 });
activityLogSchema.index({ action: 1 });
activityLogSchema.index({ relatedEmployee: 1 });
activityLogSchema.index({ createdAt: -1 });

const ActivityLog = mongoose.model('ActivityLog', activityLogSchema);

module.exports = { ActivityLog, ACTIVITY_ACTIONS };
