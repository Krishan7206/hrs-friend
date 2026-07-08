const router = require('express').Router();

const authRoutes = require('./auth.routes');
const employeeRoutes = require('./employee.routes');
const onboardingRoutes = require('./onboarding.routes');
const notificationRoutes = require('./notification.routes');
const analyticsRoutes = require('./analytics.routes');

router.use('/auth', authRoutes);
router.use('/employees', employeeRoutes);
router.use('/onboarding', onboardingRoutes);
router.use('/notifications', notificationRoutes);
router.use('/analytics', analyticsRoutes);

module.exports = router;
