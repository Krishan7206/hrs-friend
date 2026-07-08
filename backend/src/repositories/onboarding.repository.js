const { OnboardingRequest, STAGE_STATUS, ONBOARDING_STATUS } = require('../models/OnboardingRequest');

class OnboardingRepository {
  async create(data) {
    return OnboardingRequest.create(data);
  }

  async findById(id) {
    return OnboardingRequest.findById(id)
      .populate('employee', 'firstName lastName email department designation employeeId')
      .populate('initiatedBy', 'firstName lastName email role')
      .populate('assignedTo', 'firstName lastName email role')
      .populate('stages.performedBy', 'firstName lastName email role');
  }

  async findByEmployeeId(employeeId) {
    return OnboardingRequest.findOne({ employee: employeeId })
      .populate('employee', 'firstName lastName email department designation employeeId')
      .populate('initiatedBy', 'firstName lastName email role')
      .populate('stages.performedBy', 'firstName lastName email role');
  }

  async findAll(filter = {}, options = {}) {
    const { skip = 0, limit = 10, sort = { createdAt: -1 } } = options;
    const [requests, total] = await Promise.all([
      OnboardingRequest.find(filter)
        .populate('employee', 'firstName lastName email department designation employeeId status')
        .populate('initiatedBy', 'firstName lastName email role')
        .skip(skip)
        .limit(limit)
        .sort(sort),
      OnboardingRequest.countDocuments(filter),
    ]);
    return { requests, total };
  }

  async update(id, data) {
    return OnboardingRequest.findByIdAndUpdate(id, data, { new: true, runValidators: true })
      .populate('employee', 'firstName lastName email department designation employeeId')
      .populate('initiatedBy', 'firstName lastName email role');
  }

  async countByStatus() {
    return OnboardingRequest.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);
  }

  async getMonthlyTrends(months = 6) {
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - months);

    return OnboardingRequest.aggregate([
      { $match: { createdAt: { $gte: startDate } } },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
          },
          count: { $sum: 1 },
          completed: {
            $sum: { $cond: [{ $eq: ['$status', ONBOARDING_STATUS.COMPLETED] }, 1, 0] },
          },
          failed: {
            $sum: { $cond: [{ $eq: ['$status', ONBOARDING_STATUS.FAILED] }, 1, 0] },
          },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);
  }

  async getAverageCompletionTime() {
    return OnboardingRequest.aggregate([
      {
        $match: {
          status: ONBOARDING_STATUS.COMPLETED,
          startedAt: { $ne: null },
          completedAt: { $ne: null },
        },
      },
      {
        $project: {
          durationMs: { $subtract: ['$completedAt', '$startedAt'] },
        },
      },
      {
        $group: {
          _id: null,
          avgDurationMs: { $avg: '$durationMs' },
        },
      },
    ]);
  }
}

module.exports = new OnboardingRepository();
