const { AuditLog } = require('../models/AuditLog');

class AuditLogRepository {
  async create(data) {
    return AuditLog.create(data);
  }

  async findAll(filter = {}, options = {}) {
    const { skip = 0, limit = 20, sort = { createdAt: -1 } } = options;
    const [logs, total] = await Promise.all([
      AuditLog.find(filter)
        .populate('performedBy', 'firstName lastName email role')
        .skip(skip)
        .limit(limit)
        .sort(sort),
      AuditLog.countDocuments(filter),
    ]);
    return { logs, total };
  }

  async findByEntity(entity, entityId) {
    return AuditLog.find({ entity, entityId })
      .populate('performedBy', 'firstName lastName email role')
      .sort({ createdAt: -1 });
  }
}

module.exports = new AuditLogRepository();
