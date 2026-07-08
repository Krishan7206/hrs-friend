const onboardingRepository = require('../repositories/onboarding.repository');
const employeeRepository = require('../repositories/employee.repository');
const auditLogRepository = require('../repositories/auditLog.repository');
const { getPaginationParams } = require('../utils/pagination.util');

class AnalyticsService {
  async getDashboardStats() {
    const [
      employeeByStatus,
      onboardingByStatus,
      monthlyTrends,
      departmentDistribution,
      avgCompletionTime,
    ] = await Promise.all([
      employeeRepository.countByStatus(),
      onboardingRepository.countByStatus(),
      onboardingRepository.getMonthlyTrends(6),
      employeeRepository.countByDepartment(),
      onboardingRepository.getAverageCompletionTime(),
    ]);

    // Calculate KPIs
    const totalEmployees = employeeByStatus.reduce((sum, s) => sum + s.count, 0);
    const onboardingMap = {};
    onboardingByStatus.forEach((s) => { onboardingMap[s._id] = s.count; });

    const activeOnboardings = onboardingMap['IN_PROGRESS'] || 0;
    const completedOnboardings = onboardingMap['COMPLETED'] || 0;
    const failedOnboardings = onboardingMap['FAILED'] || 0;
    const totalOnboardings = Object.values(onboardingMap).reduce((a, b) => a + b, 0);
    const completionRate = totalOnboardings > 0
      ? Math.round((completedOnboardings / totalOnboardings) * 100)
      : 0;

    const avgDays = avgCompletionTime[0]
      ? Math.round(avgCompletionTime[0].avgDurationMs / (1000 * 60 * 60 * 24))
      : 0;

    // Format monthly trends for charts
    const trendChart = monthlyTrends.map((t) => ({
      month: `${t._id.year}-${String(t._id.month).padStart(2, '0')}`,
      total: t.count,
      completed: t.completed,
      failed: t.failed,
    }));

    return {
      kpi: {
        totalEmployees,
        activeOnboardings,
        completedOnboardings,
        failedOnboardings,
        completionRate,
        avgCompletionDays: avgDays,
      },
      charts: {
        monthlyTrends: trendChart,
        departmentDistribution: departmentDistribution.map((d) => ({
          department: d._id,
          count: d.count,
        })),
        onboardingByStatus: onboardingByStatus.map((s) => ({
          status: s._id,
          count: s.count,
        })),
      },
    };
  }

  async getDetailedReport(query) {
    const { page, limit, skip, sort } = getPaginationParams(query);
    const filter = {};
    if (query.status) filter.status = query.status;
    if (query.startDate || query.endDate) {
      filter.createdAt = {};
      if (query.startDate) filter.createdAt.$gte = new Date(query.startDate);
      if (query.endDate) filter.createdAt.$lte = new Date(query.endDate);
    }
    return onboardingRepository.findAll(filter, { skip, limit, sort });
  }

  async getAuditReport(query) {
    const { page, limit, skip, sort } = getPaginationParams(query);
    const filter = {};
    if (query.action) filter.action = query.action;
    if (query.entity) filter.entity = query.entity;
    if (query.performedBy) filter.performedBy = query.performedBy;
    return auditLogRepository.findAll(filter, { skip, limit, sort });
  }
}

module.exports = new AnalyticsService();
