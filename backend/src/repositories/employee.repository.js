const { Employee } = require('../models/Employee');

class EmployeeRepository {
  async create(data) {
    return Employee.create(data);
  }

  async findById(id) {
    return Employee.findById(id).populate('managerId', 'firstName lastName email').populate('createdBy', 'firstName lastName email role');
  }

  async findByEmail(email) {
    return Employee.findOne({ email: email.toLowerCase() });
  }

  async update(id, data) {
    return Employee.findByIdAndUpdate(id, data, { new: true, runValidators: true })
      .populate('managerId', 'firstName lastName email')
      .populate('createdBy', 'firstName lastName email role');
  }

  async softDelete(id, deletedAt = new Date()) {
    return Employee.findByIdAndUpdate(
      id,
      { isDeleted: true, deletedAt, status: 'Inactive' },
      { new: true }
    );
  }

  async findAll(filter = {}, options = {}) {
    const { skip = 0, limit = 10, sort = { createdAt: -1 } } = options;
    const [employees, total] = await Promise.all([
      Employee.find(filter)
        .populate('managerId', 'firstName lastName email')
        .populate('createdBy', 'firstName lastName email role')
        .skip(skip)
        .limit(limit)
        .sort(sort),
      Employee.countDocuments(filter),
    ]);
    return { employees, total };
  }

  async countByDepartment() {
    return Employee.aggregate([
      { $match: { isDeleted: false } },
      { $group: { _id: '$department', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);
  }

  async countByStatus() {
    return Employee.aggregate([
      { $match: { isDeleted: false } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);
  }
}

module.exports = new EmployeeRepository();
