const router = require('express').Router();
const { authenticate } = require('../middlewares/auth.middleware');
const { authorize } = require('../middlewares/rbac.middleware');
const { validate } = require('../middlewares/validate.middleware');
const { createEmployeeSchema, updateEmployeeSchema } = require('../validators/employee.validator');
const {
  createEmployee, getAllEmployees, getEmployee, updateEmployee, deleteEmployee, getEmployeeStats,
} = require('../controllers/employee.controller');

router.use(authenticate);

router.get('/stats', authorize('Admin', 'HR Manager'), getEmployeeStats);
router.get('/', getAllEmployees);
router.post('/', authorize('Admin', 'HR Manager', 'Recruiter'), validate(createEmployeeSchema), createEmployee);
router.get('/:id', getEmployee);
router.patch('/:id', authorize('Admin', 'HR Manager'), validate(updateEmployeeSchema), updateEmployee);
router.delete('/:id', authorize('Admin'), deleteEmployee);

module.exports = router;
