const employeeRepository = require('../repositories/employee.repository');
const auditLogRepository = require('../repositories/auditLog.repository');
const { AppError } = require('../middlewares/errorHandler.middleware');
const { getPaginationParams } = require('../utils/pagination.util');
const { AUDIT_ACTIONS, AUDIT_ENTITIES } = require('../models/AuditLog');

class EmployeeService {
  async createEmployee(data, createdByUser) {
    // Duplicate prevention
    const existing = await employeeRepository.findByEmail(data.email);
    if (existing) {
      throw new AppError(
        `An employee with email ${data.email} already exists. Duplicate onboarding prevented.`,
        409
      );
    }

    const employee = await employeeRepository.create({
      ...data,
      createdBy: createdByUser._id,
    });

    // Audit log
    await auditLogRepository.create({
      performedBy: createdByUser._id,
      performedByName: `${createdByUser.firstName} ${createdByUser.lastName}`,
      performedByRole: createdByUser.role,
      action: AUDIT_ACTIONS.CREATE,
      entity: AUDIT_ENTITIES.EMPLOYEE,
      entityId: employee._id,
      description: `Employee ${employee.fullName} (${employee.employeeId}) created`,
      newValues: { email: employee.email, department: employee.department, designation: employee.designation },
    });

    return employee;
  }

  async getEmployee(id) {
    const employee = await employeeRepository.findById(id);
    if (!employee) {
      throw new AppError('Employee not found', 404);
    }
    return employee;
  }

  async getAllEmployees(query) {
    const { page, limit, skip, sort } = getPaginationParams(query);
    const filter = this._buildFilter(query);

    const { employees, total } = await employeeRepository.findAll(filter, { skip, limit, sort });
    return { employees, total, page, limit };
  }

  async updateEmployee(id, data, updatedByUser) {
    const employee = await employeeRepository.findById(id);
    if (!employee) {
      throw new AppError('Employee not found', 404);
    }

    const prevValues = {
      firstName: employee.firstName,
      lastName: employee.lastName,
      department: employee.department,
      designation: employee.designation,
      status: employee.status,
    };

    const updated = await employeeRepository.update(id, data);

    const changedFields = Object.keys(data).filter((k) => String(employee[k]) !== String(data[k]));

    await auditLogRepository.create({
      performedBy: updatedByUser._id,
      performedByName: `${updatedByUser.firstName} ${updatedByUser.lastName}`,
      performedByRole: updatedByUser.role,
      action: AUDIT_ACTIONS.UPDATE,
      entity: AUDIT_ENTITIES.EMPLOYEE,
      entityId: id,
      description: `Employee ${employee.fullName} updated: ${changedFields.join(', ')}`,
      previousValues: prevValues,
      newValues: data,
      changedFields,
    });

    return updated;
  }

  async deleteEmployee(id, deletedByUser) {
    const employee = await employeeRepository.findById(id);
    if (!employee) {
      throw new AppError('Employee not found', 404);
    }

    await employeeRepository.softDelete(id);

    await auditLogRepository.create({
      performedBy: deletedByUser._id,
      performedByName: `${deletedByUser.firstName} ${deletedByUser.lastName}`,
      performedByRole: deletedByUser.role,
      action: AUDIT_ACTIONS.DELETE,
      entity: AUDIT_ENTITIES.EMPLOYEE,
      entityId: id,
      description: `Employee ${employee.fullName} (${employee.employeeId}) soft-deleted`,
      previousValues: { status: employee.status },
    });

    return { message: `Employee ${employee.fullName} successfully deleted` };
  }

  async getStats() {
    const [byDept, byStatus] = await Promise.all([
      employeeRepository.countByDepartment(),
      employeeRepository.countByStatus(),
    ]);
    return { byDepartment: byDept, byStatus };
  }

  _buildFilter(query) {
    const filter = {};

    if (query.search) {
      filter.$or = [
        { firstName: { $regex: query.search, $options: 'i' } },
        { lastName: { $regex: query.search, $options: 'i' } },
        { email: { $regex: query.search, $options: 'i' } },
        { employeeId: { $regex: query.search, $options: 'i' } },
        { designation: { $regex: query.search, $options: 'i' } },
      ];
    }

    if (query.department) filter.department = query.department;
    if (query.status) filter.status = query.status;
    if (query.employmentType) filter.employmentType = query.employmentType;

    if (query.joiningDateFrom || query.joiningDateTo) {
      filter.joiningDate = {};
      if (query.joiningDateFrom) filter.joiningDate.$gte = new Date(query.joiningDateFrom);
      if (query.joiningDateTo) filter.joiningDate.$lte = new Date(query.joiningDateTo);
    }

    return filter;
  }
}

module.exports = new EmployeeService();
