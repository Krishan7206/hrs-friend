const notificationService = require('../services/notification.service');
const { successResponse, paginatedResponse } = require('../utils/apiResponse.util');

const getNotifications = async (req, res, next) => {
  try {
    const result = await notificationService.getUserNotifications(req.user._id, req.query);
    return res.status(200).json({
      success: true,
      message: 'Notifications fetched',
      data: result.notifications,
      meta: { total: result.total, unreadCount: result.unreadCount },
    });
  } catch (err) { next(err); }
};

const getUnreadCount = async (req, res, next) => {
  try {
    const count = await notificationService.getUnreadCount(req.user._id);
    return successResponse(res, { message: 'Unread count', data: { unreadCount: count } });
  } catch (err) { next(err); }
};

const markAsRead = async (req, res, next) => {
  try {
    const notification = await notificationService.markAsRead(req.params.id, req.user._id);
    return successResponse(res, { message: 'Notification marked as read', data: notification });
  } catch (err) { next(err); }
};

const markAllAsRead = async (req, res, next) => {
  try {
    await notificationService.markAllAsRead(req.user._id);
    return successResponse(res, { message: 'All notifications marked as read' });
  } catch (err) { next(err); }
};

const deleteNotification = async (req, res, next) => {
  try {
    await notificationService.deleteNotification(req.params.id);
    return successResponse(res, { message: 'Notification deleted' });
  } catch (err) { next(err); }
};

module.exports = { getNotifications, getUnreadCount, markAsRead, markAllAsRead, deleteNotification };
