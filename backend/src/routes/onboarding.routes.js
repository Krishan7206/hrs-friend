const router = require('express').Router();
const { authenticate } = require('../middlewares/auth.middleware');
const { authorize } = require('../middlewares/rbac.middleware');
const { validate } = require('../middlewares/validate.middleware');
const { advanceStageSchema, failStageSchema, retryStageSchema } = require('../validators/onboarding.validator');
const {
  initiateOnboarding, getAllOnboardings, getOnboarding,
  getOnboardingByEmployee, advanceStage, failStage, retryStage,
} = require('../controllers/onboarding.controller');

router.use(authenticate);

router.get('/', getAllOnboardings);
router.post('/employee/:employeeId', authorize('Admin', 'HR Manager'), initiateOnboarding);
router.get('/employee/:employeeId', getOnboardingByEmployee);
router.get('/:id', getOnboarding);
router.patch('/:id/stage/:stageNumber/advance', authorize('Admin', 'HR Manager'), validate(advanceStageSchema), advanceStage);
router.patch('/:id/stage/:stageNumber/fail', authorize('Admin', 'HR Manager'), validate(failStageSchema), failStage);
router.patch('/:id/stage/:stageNumber/retry', authorize('Admin', 'HR Manager'), validate(retryStageSchema), retryStage);

module.exports = router;
