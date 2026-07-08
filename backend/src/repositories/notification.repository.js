const { Notification } = require('../models/Notification');

class NotificationRepository {
  async create(data) {
    return Notification.create(data);
  }

  async createMany(notifications) {
    return Notification.insertMany(notifications);
  }

  async findByRecipient(recipientId, options = {}) {
    const { skip = 0, limit = 20, sort = { createdAt: -1 } } = options;
    const [notifications, total, unreadCount] = await Promise.all([
      Notification.find({ recipient: recipientId })
        .populate('relatedEmployee', 'firstName lastName employeeId')
        .skip(skip)
        .limit(limit)
        .sort(sort),
      Notification.countDocuments({ recipient: recipientId }),
      Notification.countDocuments({ recipient: recipientId, isRead: false }),
    ]);
    return { notifications, total, unreadCount };
  }

  async markAsRead(notificationId, recipientId) {
    return Notification.findOneAndUpdate(
      { _id: notificationId, recipient: recipientId },
      { isRead: true, readAt: new Date() },
      { new: true }
    );
  }

  async markAllAsRead(recipientId) {
    return Notification.updateMany(
      { recipient: recipientId, isRead: false },
      { isRead: true, readAt: new Date() }
    );
  }

  async getUnreadCount(recipientId) {
    return Notification.countDocuments({ recipient: recipientId, isRead: false });
  }

  async deleteById(id) {
    return Notification.findByIdAndDelete(id);
  }
}

module.exports = new NotificationRepository();
