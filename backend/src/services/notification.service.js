const notificationRepository = require('../repositories/notification.repository');
const { getPaginationParams } = require('../utils/pagination.util');

class NotificationService {
  async createNotification({ recipientId, type, title, message, relatedEmployee, relatedOnboarding, metadata = {} }) {
    return notificationRepository.create({
      recipient: recipientId,
      type,
      title,
      message,
      relatedEmployee,
      relatedOnboarding,
      metadata,
    });
  }

  async getUserNotifications(userId, query) {
    const { page, limit, skip } = getPaginationParams(query);
    return notificationRepository.findByRecipient(userId, { skip, limit });
  }

  async markAsRead(notificationId, userId) {
    return notificationRepository.markAsRead(notificationId, userId);
  }

  async markAllAsRead(userId) {
    return notificationRepository.markAllAsRead(userId);
  }

  async getUnreadCount(userId) {
    return notificationRepository.getUnreadCount(userId);
  }

  async deleteNotification(id) {
    return notificationRepository.deleteById(id);
  }
}

module.exports = new NotificationService();
