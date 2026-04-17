import notifee, { AndroidImportance, AndroidVisibility } from '@notifee/react-native';
import { Platform } from 'react-native';

/**
 * NotificationUtils - Utility functions for local notifications using Notifee
 */
class NotificationUtils {
  /**
   * Display a local notification
   * @param {Object} options - Notification options
   * @param {string} options.title - Notification title
   * @param {string} options.body - Notification body
   * @param {Object} options.data - Additional data
   * @param {string} options.type - Notification type (quiz, general, etc.)
   * @param {string} options.id - Unique notification ID
   */
  static async displayNotification({
    title,
    body,
    data = {},
    type = 'general',
    id = null
  }) {
    try {
      const channelId = this.getChannelId(type);
      const notificationId = id || `notification_${Date.now()}`;

      await notifee.displayNotification({
        id: notificationId,
        title,
        body,
        data,
        android: {
          channelId,
          importance: AndroidImportance.HIGH,
          visibility: AndroidVisibility.PUBLIC,
          pressAction: {
            id: 'default',
          },
          actions: [
            {
              title: 'View',
              pressAction: {
                id: 'view',
              },
            },
            {
              title: 'Dismiss',
              pressAction: {
                id: 'dismiss',
              },
            },
          ],
        },
        ios: {
          sound: 'default',
          critical: false,
        },
      });return notificationId;
    } catch (error) {return null;
    }
  }

  /**
   * Display quiz completion notification
   * @param {Object} quizData - Quiz data
   */
  static async displayQuizCompletionNotification(quizData) {
    const { score, totalQuestions, subject, topic } = quizData;
    const percentage = Math.round((score / totalQuestions) * 100);

    return await this.displayNotification({
      title: '🎉 Quiz Completed!',
      body: `You scored ${score}/${totalQuestions} (${percentage}%) in ${subject} - ${topic}`,
      type: 'quiz',
      data: {
        type: 'quiz_completion',
        quizId: quizData.id,
        score,
        totalQuestions,
        percentage
      }
    });
  }

  /**
   * Display quiz reminder notification
   * @param {Object} quizData - Quiz data
   */
  static async displayQuizReminderNotification(quizData) {
    const { subject, topic, difficulty } = quizData;

    return await this.displayNotification({
      title: '📚 Quiz Reminder',
      body: `Don't forget to practice ${subject} - ${topic} (${difficulty} level)`,
      type: 'quiz',
      data: {
        type: 'quiz_reminder',
        subject,
        topic,
        difficulty
      }
    });
  }

  /**
   * Display achievement notification
   * @param {Object} achievement - Achievement data
   */
  static async displayAchievementNotification(achievement) {
    const { title, description, type } = achievement;

    return await this.displayNotification({
      title: `🏆 ${title}`,
      body: description,
      type: 'achievement',
      data: {
        type: 'achievement',
        achievementType: type
      }
    });
  }

  /**
   * Display study streak notification
   * @param {number} streakDays - Number of consecutive days
   */
  static async displayStudyStreakNotification(streakDays) {
    return await this.displayNotification({
      title: '🔥 Study Streak!',
      body: `Amazing! You've studied for ${streakDays} days in a row. Keep it up!`,
      type: 'streak',
      data: {
        type: 'study_streak',
        streakDays
      }
    });
  }

  /**
   * Display performance improvement notification
   * @param {Object} performanceData - Performance data
   */
  static async displayPerformanceImprovementNotification(performanceData) {
    const { subject, improvement, previousScore, currentScore } = performanceData;

    return await this.displayNotification({
      title: '📈 Performance Improved!',
      body: `Great progress in ${subject}! Your score improved from ${previousScore}% to ${currentScore}%`,
      type: 'performance',
      data: {
        type: 'performance_improvement',
        subject,
        improvement,
        previousScore,
        currentScore
      }
    });
  }

  /**
   * Display daily study reminder
   * @param {Object} options - Reminder options
   */
  static async displayDailyStudyReminder(options = {}) {
    const { time = '09:00', subject = 'your studies' } = options;

    return await this.displayNotification({
      title: '📖 Daily Study Reminder',
      body: `Time for ${subject}! Ready to learn something new today?`,
      type: 'reminder',
      data: {
        type: 'daily_reminder',
        time,
        subject
      }
    });
  }

  /**
   * Schedule a notification
   * @param {Object} options - Scheduling options
   * @param {Date} options.trigger - When to show the notification
   */
  static async scheduleNotification(options, trigger) {
    try {
      const channelId = this.getChannelId(options.type || 'general');

      await notifee.createTriggerNotification(
        {
          id: options.id || `scheduled_${Date.now()}`,
          title: options.title,
          body: options.body,
          data: options.data || {},
          android: {
            channelId,
            importance: AndroidImportance.HIGH,
            visibility: AndroidVisibility.PUBLIC,
          },
          ios: {
            sound: 'default',
          },
        },
        trigger
      );return true;
    } catch (error) {return false;
    }
  }

  /**
   * Cancel a scheduled notification
   * @param {string} notificationId - Notification ID to cancel
   */
  static async cancelScheduledNotification(notificationId) {
    try {
      await notifee.cancelNotification(notificationId);return true;
    } catch (error) {return false;
    }
  }

  /**
   * Cancel all notifications
   */
  static async cancelAllNotifications() {
    try {
      await notifee.cancelAllNotifications();return true;
    } catch (error) {return false;
    }
  }

  /**
   * Get notification channel ID based on type
   * @param {string} type - Notification type
   * @returns {string} Channel ID
   */
  static getChannelId(type) {
    switch (type) {
      case 'quiz':
        return 'quiz';
      case 'achievement':
        return 'achievement';
      case 'streak':
        return 'streak';
      case 'performance':
        return 'performance';
      case 'reminder':
        return 'reminder';
      default:
        return 'general';
    }
  }

  /**
   * Check if notifications are enabled
   */
  static async areNotificationsEnabled() {
    try {
      const settings = await notifee.getNotificationSettings();
      return settings.authorizationStatus >= 1;
    } catch (error) {return false;
    }
  }

  /**
   * Request notification permissions
   */
  static async requestPermissions() {
    try {
      const settings = await notifee.requestPermission();
      return settings.authorizationStatus >= 1;
    } catch (error) {return false;
    }
  }

  /**
   * Get notification settings
   */
  static async getNotificationSettings() {
    try {
      const settings = await notifee.getNotificationSettings();
      return settings;
    } catch (error) {return null;
    }
  }

  /**
   * Get all active notifications
   */
  static async getActiveNotifications() {
    try {
      const notifications = await notifee.getDisplayedNotifications();
      return notifications;
    } catch (error) {return [];
    }
  }

  /**
   * Get all scheduled notifications
   */
  static async getScheduledNotifications() {
    try {
      const notifications = await notifee.getTriggerNotifications();
      return notifications;
    } catch (error) {return [];
    }
  }
}

export default NotificationUtils;
