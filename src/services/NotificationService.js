import { authAPIClient } from '../config/api';

/**
 * NotificationService - Handles all notification-related API calls
 */
class NotificationService {
  /**
   * Register device for push notifications
   * @param {string} fcmToken - Firebase Cloud Messaging token
   * @param {string} deviceType - Device type (default: 'mobile')
   * @returns {Promise<Object>} API response
   */
  static async registerDevice(fcmToken, deviceType = 'mobile') {
    try {
      const response = await authAPIClient.post('/user/device/register', {
        fcmToken,
        deviceType
      });
      return response;
    } catch (error) {throw error;
    }
  }

  /**
   * Get user notifications with pagination and filtering
   * @param {Object} options - Query options
   * @param {number} options.page - Page number (default: 1)
   * @param {number} options.limit - Items per page (default: 20)
   * @param {string} options.type - Filter by type (info, success, warning, error, all)
   * @param {string} options.read - Filter by read status (read, unread, all)
   * @returns {Promise<Object>} API response with notifications and pagination
   */
  static async getNotifications(options = {}) {
    try {
      const {
        page = 1,
        limit = 20,
        type = 'all',
        read = 'all'
      } = options;

      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        type,
        read
      });

      const response = await authAPIClient.get(`/user/notifications?${params}`);
      return response;
    } catch (error) {throw error;
    }
  }

  /**
   * Get a specific notification by ID
   * @param {string} notificationId - Notification ID
   * @returns {Promise<Object>} API response with notification
   */
  static async getNotification(notificationId) {
    try {
      const response = await authAPIClient.get(`/user/notifications/${notificationId}`);
      return response;
    } catch (error) {throw error;
    }
  }

  /**
   * Mark a notification as read
   * @param {string} notificationId - Notification ID
   * @returns {Promise<Object>} API response
   */
  static async markAsRead(notificationId) {
    try {
      const response = await authAPIClient.post(`/user/notifications/${notificationId}/read`);
      return response;
    } catch (error) {throw error;
    }
  }

  /**
   * Mark all notifications as read
   * @returns {Promise<Object>} API response with modified count
   */
  static async markAllAsRead() {
    try {
      const response = await authAPIClient.post('/user/notifications/read-all');
      return response;
    } catch (error) {throw error;
    }
  }

  /**
   * Get notification statistics
   * @returns {Promise<Object>} API response with stats
   */
  static async getStats() {
    try {
      const response = await authAPIClient.get('/user/notifications/stats');
      return response;
    } catch (error) {throw error;
    }
  }

  /**
   * Get unread notifications count (convenience method)
   * @returns {Promise<number>} Unread count
   */
  static async getUnreadCount() {
    try {
      const response = await this.getStats();
      return response.data?.unread || 0;
    } catch (error) {return 0;
    }
  }

  /**
   * Get recent notifications (last 5)
   * @returns {Promise<Array>} Array of recent notifications
   */
  static async getRecentNotifications() {
    try {
      const response = await this.getNotifications({
        page: 1,
        limit: 5,
        read: 'all'
      });
      return response.data?.notifications || [];
    } catch (error) {return [];
    }
  }
}

export default NotificationService;
