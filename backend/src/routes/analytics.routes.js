const router = require('express').Router();
const { authenticate } = require('../middlewares/auth.middleware');
const { authorize } = require('../middlewares/rbac.middleware');
const { getDashboardStats, getDetailedReport, getAuditLogs } = require('../controllers/analytics.controller');

router.use(authenticate);
router.use(authorize('Admin', 'HR Manager'));

router.get('/dashboard', getDashboardStats);
router.get('/reports', getDetailedReport);
router.get('/audit-logs', getAuditLogs);

module.exports = router;
