const router = require('express').Router();
const { authenticate } = require('../middlewares/auth.middleware');
const {
  getNotifications, getUnreadCount, markAsRead, markAllAsRead, deleteNotification,
} = require('../controllers/notification.controller');

router.use(authenticate);

router.get('/', getNotifications);
router.get('/unread-count', getUnreadCount);
router.patch('/mark-all-read', markAllAsRead);
router.patch('/:id/read', markAsRead);
router.delete('/:id', deleteNotification);

module.exports = router;
