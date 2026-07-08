const employeeService = require('../services/employee.service');
const { successResponse, paginatedResponse } = require('../utils/apiResponse.util');

const createEmployee = async (req, res, next) => {
  try {
    const employee = await employeeService.createEmployee(req.body, req.user);
    return successResponse(res, { statusCode: 201, message: 'Employee created successfully', data: employee });
  } catch (err) { next(err); }
};

const getAllEmployees = async (req, res, next) => {
  try {
    const { employees, total, page, limit } = await employeeService.getAllEmployees(req.query);
    return paginatedResponse(res, { message: 'Employees fetched', data: employees, page, limit, total });
  } catch (err) { next(err); }
};

const getEmployee = async (req, res, next) => {
  try {
    const employee = await employeeService.getEmployee(req.params.id);
    return successResponse(res, { message: 'Employee fetched', data: employee });
  } catch (err) { next(err); }
};

const updateEmployee = async (req, res, next) => {
  try {
    const employee = await employeeService.updateEmployee(req.params.id, req.body, req.user);
    return successResponse(res, { message: 'Employee updated', data: employee });
  } catch (err) { next(err); }
};

const deleteEmployee = async (req, res, next) => {
  try {
    const result = await employeeService.deleteEmployee(req.params.id, req.user);
    return successResponse(res, { message: result.message });
  } catch (err) { next(err); }
};

const getEmployeeStats = async (req, res, next) => {
  try {
    const stats = await employeeService.getStats();
    return successResponse(res, { message: 'Stats fetched', data: stats });
  } catch (err) { next(err); }
};

module.exports = { createEmployee, getAllEmployees, getEmployee, updateEmployee, deleteEmployee, getEmployeeStats };
