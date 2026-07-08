const analyticsService = require('../services/analytics.service');
const auditLogRepository = require('../repositories/auditLog.repository');
const { successResponse, paginatedResponse } = require('../utils/apiResponse.util');
const { getPaginationParams } = require('../utils/pagination.util');

const getDashboardStats = async (req, res, next) => {
  try {
    const stats = await analyticsService.getDashboardStats();
    return successResponse(res, { message: 'Dashboard stats fetched', data: stats });
  } catch (err) { next(err); }
};

const getDetailedReport = async (req, res, next) => {
  try {
    const { requests, total } = await analyticsService.getDetailedReport(req.query);
    const { page, limit } = getPaginationParams(req.query);
    return paginatedResponse(res, { message: 'Report generated', data: requests, page, limit, total });
  } catch (err) { next(err); }
};

const getAuditLogs = async (req, res, next) => {
  try {
    const { page, limit, skip, sort } = getPaginationParams(req.query);
    const filter = {};
    if (req.query.action) filter.action = req.query.action;
    if (req.query.entity) filter.entity = req.query.entity;

    const { logs, total } = await auditLogRepository.findAll(filter, { skip, limit, sort });
    return paginatedResponse(res, { message: 'Audit logs fetched', data: logs, page, limit, total });
  } catch (err) { next(err); }
};

module.exports = { getDashboardStats, getDetailedReport, getAuditLogs };
