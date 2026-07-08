const mongoose = require('mongoose');

const STAGE_NAMES = {
  EMPLOYEE_RECORD_CREATED: 'Employee Record Created',
  DOCUMENT_VERIFICATION: 'Document Verification',
  DEPARTMENT_ASSIGNMENT: 'Department Assignment',
  EQUIPMENT_ALLOCATION: 'Equipment Allocation',
  TRAINING_ASSIGNMENT: 'Training Assignment',
  MANAGER_APPROVAL: 'Manager Approval',
  COMPLETED: 'Completed',
};

const STAGE_STATUS = {
  PENDING: 'PENDING',
  IN_PROGRESS: 'IN_PROGRESS',
  COMPLETED: 'COMPLETED',
  FAILED: 'FAILED',
};

const ONBOARDING_STATUS = {
  PENDING: 'PENDING',
  IN_PROGRESS: 'IN_PROGRESS',
  COMPLETED: 'COMPLETED',
  FAILED: 'FAILED',
  ON_HOLD: 'ON_HOLD',
};

const stageSchema = new mongoose.Schema(
  {
    stageNumber: {
      type: Number,
      required: true,
      min: 1,
      max: 7,
    },
    stageName: {
      type: String,
      enum: Object.values(STAGE_NAMES),
      required: true,
    },
    status: {
      type: String,
      enum: Object.values(STAGE_STATUS),
      default: STAGE_STATUS.PENDING,
    },
    startedAt: { type: Date, default: null },
    completedAt: { type: Date, default: null },
    failedAt: { type: Date, default: null },
    failureReason: { type: String, default: null },
    retryCount: { type: Number, default: 0 },
    lastRetriedAt: { type: Date, default: null },
    performedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    notes: { type: String, default: null },
  },
  { _id: true }
);

const onboardingRequestSchema = new mongoose.Schema(
  {
    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee',
      required: true,
      unique: true, // One onboarding request per employee (idempotent)
    },
    status: {
      type: String,
      enum: Object.values(ONBOARDING_STATUS),
      default: ONBOARDING_STATUS.PENDING,
    },
    currentStage: {
      type: Number,
      default: 1,
      min: 1,
      max: 7,
    },
    stages: {
      type: [stageSchema],
      default: () => [
        { stageNumber: 1, stageName: STAGE_NAMES.EMPLOYEE_RECORD_CREATED, status: STAGE_STATUS.PENDING },
        { stageNumber: 2, stageName: STAGE_NAMES.DOCUMENT_VERIFICATION, status: STAGE_STATUS.PENDING },
        { stageNumber: 3, stageName: STAGE_NAMES.DEPARTMENT_ASSIGNMENT, status: STAGE_STATUS.PENDING },
        { stageNumber: 4, stageName: STAGE_NAMES.EQUIPMENT_ALLOCATION, status: STAGE_STATUS.PENDING },
        { stageNumber: 5, stageName: STAGE_NAMES.TRAINING_ASSIGNMENT, status: STAGE_STATUS.PENDING },
        { stageNumber: 6, stageName: STAGE_NAMES.MANAGER_APPROVAL, status: STAGE_STATUS.PENDING },
        { stageNumber: 7, stageName: STAGE_NAMES.COMPLETED, status: STAGE_STATUS.PENDING },
      ],
    },
    initiatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    startedAt: { type: Date, default: null },
    completedAt: { type: Date, default: null },
    expectedCompletionDate: { type: Date, default: null },
    notes: { type: String, default: null },
    totalRetries: { type: Number, default: 0 },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Virtual: completion percentage
onboardingRequestSchema.virtual('completionPercentage').get(function () {
  const completed = this.stages.filter((s) => s.status === STAGE_STATUS.COMPLETED).length;
  return Math.round((completed / this.stages.length) * 100);
});

// Indexes (employee already indexed via unique:true)
onboardingRequestSchema.index({ status: 1 });
onboardingRequestSchema.index({ initiatedBy: 1 });
onboardingRequestSchema.index({ createdAt: -1 });

const OnboardingRequest = mongoose.model('OnboardingRequest', onboardingRequestSchema);

module.exports = { OnboardingRequest, STAGE_NAMES, STAGE_STATUS, ONBOARDING_STATUS };
