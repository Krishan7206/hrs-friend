const { z } = require('zod');

const DEPARTMENTS = [
  'Engineering', 'Human Resources', 'Finance', 'Marketing',
  'Sales', 'Operations', 'Legal', 'Design', 'Product',
  'Customer Support', 'Administration', 'IT',
];

const createEmployeeSchema = z.object({
  firstName: z.string().min(1, 'First name required').max(50),
  lastName: z.string().min(1, 'Last name required').max(50),
  email: z.string().email('Invalid email address'),
  phone: z.string().optional(),
  department: z.enum(DEPARTMENTS, { errorMap: () => ({ message: 'Invalid department' }) }),
  designation: z.string().min(1, 'Designation required').max(100),
  employmentType: z.enum(['Full-Time', 'Part-Time', 'Contract', 'Intern']).optional(),
  joiningDate: z.string().refine((d) => !isNaN(Date.parse(d)), 'Invalid joining date'),
  managerId: z.string().optional(),
  salary: z.number().min(0).optional(),
  address: z
    .object({
      street: z.string().optional(),
      city: z.string().optional(),
      state: z.string().optional(),
      country: z.string().optional(),
      zipCode: z.string().optional(),
    })
    .optional(),
  emergencyContact: z
    .object({
      name: z.string().optional(),
      relationship: z.string().optional(),
      phone: z.string().optional(),
    })
    .optional(),
});

const updateEmployeeSchema = createEmployeeSchema.partial();

const employeeQuerySchema = z.object({
  page: z.string().optional(),
  limit: z.string().optional(),
  search: z.string().optional(),
  department: z.string().optional(),
  status: z.string().optional(),
  employmentType: z.string().optional(),
  sortBy: z.string().optional(),
  sortOrder: z.enum(['asc', 'desc']).optional(),
  joiningDateFrom: z.string().optional(),
  joiningDateTo: z.string().optional(),
});

module.exports = { createEmployeeSchema, updateEmployeeSchema, employeeQuerySchema };
