import messaging from '@react-native-firebase/messaging';
import notifee, { AndroidImportance, AndroidVisibility, AndroidStyle, EventType } from '@notifee/react-native';
import { Platform, Alert, PermissionsAndroid } from 'react-native';
import NotificationService from './NotificationService';
import { AsyncStorageService } from './AsyncStorageService';
import { getApp } from '@react-native-firebase/app';

/**
 * PushNotificationService - Handles Firebase Cloud Messaging
 */
class PushNotificationService {
  constructor() {
    this.fcmToken = null;
    this.isInitialized = false;
  }

  /**
   * Initialize push notifications
   */
  async initialize() {
    try {
      if (this.isInitialized) return;      // Ensure Firebase app is initialized
      await this.ensureFirebaseInitialized();

      // Request permission
      const hasPermission = await this.requestPermission();
      if (!hasPermission) {        return false;
      }

      // Initialize Notifee
      await this.initializeNotifee();

      // Get FCM token
      await this.getFCMToken();

      // Setup message handlers
      this.setupMessageHandlers();

      this.isInitialized = true;      return true;
    } catch (error) {      return false;
    }
  }

  /**
   * Ensure Firebase app is initialized
   */
  async ensureFirebaseInitialized() {
    try {
      // Check if Firebase app is already initialized
      const app = getApp();      return true;
    } catch (error) {      // Firebase should auto-initialize from google-services.json
      // Wait a bit and try again
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      try {
        const app = getApp();        return true;
      } catch (retryError) {        throw new Error('Firebase app initialization failed');
      }
    }
  }

  /**
   * Initialize Notifee
   */
  async initializeNotifee() {
    try {
      // Create notification channels for Android
      if (Platform.OS === 'android') {
        await notifee.createChannel({
          id: 'default',
          name: 'Default Channel',
          importance: AndroidImportance.HIGH,
          visibility: AndroidVisibility.PUBLIC,
        });

        await notifee.createChannel({
          id: 'quiz',
          name: 'Quiz Notifications',
          description: 'Notifications about quiz updates and results',
          importance: AndroidImportance.HIGH,
          visibility: AndroidVisibility.PUBLIC,
        });

        await notifee.createChannel({
          id: 'general',
          name: 'General Notifications',
          description: 'General app notifications',
          importance: AndroidImportance.DEFAULT,
          visibility: AndroidVisibility.PUBLIC,
        });
      }    } catch (error) {    }
  }

  /**
   * Request notification permission
   */
  async requestPermission() {
    try {
      // Request permission using Notifee
      const settings = await notifee.requestPermission();
      
      if (settings.authorizationStatus >= 1) {        return true;
      } else {        return false;
      }
    } catch (error) {      return false;
    }
  }

  /**
   * Get FCM token
   */
  async getFCMToken() {
    try {
      // Use React Native Firebase namespaced API
      const token = await messaging().getToken();
      if (token) {
        this.fcmToken = token;        // Store FCM token separately from auth token
        await AsyncStorageService.setFCMToken(token);

        // Register device with server (uses auth token from storage)
        await this.registerDevice(token);

        return token;
      }
    } catch (error) {    }
    return null;
  }

  /**
   * Register device with server
   */
  async registerDevice(token) {
    try {
      const deviceType = Platform.OS === 'ios' ? 'ios' : 'android';
      
      const response = await NotificationService.registerDevice(token, deviceType);
      if (response.success) {        return true;
      }
    } catch (error) {    }
    return false;
  }

  /**
   * Setup message handlers
   */
  setupMessageHandlers() {
    // Use React Native Firebase namespaced API
    
    // Handle foreground messages
    const unsubscribeForeground = messaging().onMessage(async (remoteMessage) => {      this.handleForegroundMessage(remoteMessage);
    });

    // Handle background/quit state messages
    messaging().setBackgroundMessageHandler(async (remoteMessage) => {      // Handle background message if needed
    });

    // Handle notification opened app
    messaging().onNotificationOpenedApp((remoteMessage) => {      this.handleNotificationOpened(remoteMessage);
    });

    // Handle initial notification (app was opened from quit state)
    messaging()
      .getInitialNotification()
      .then((remoteMessage) => {
        if (remoteMessage) {          this.handleNotificationOpened(remoteMessage);
        }
      });

    // Handle Notifee foreground events (when app is in foreground)
    notifee.onForegroundEvent(({ type, detail }) => {
      console.log('[PushNotificationService] Notifee foreground event:', type, detail);
      this.handleNotifeeEvent(type, detail);
    });

    // Note: Background events should be handled in index.js using notifee.onBackgroundEvent
    // This is just a fallback
    notifee.onBackgroundEvent(async ({ type, detail }) => {
      console.log('[PushNotificationService] Notifee background event:', type, detail);
      this.handleNotifeeEvent(type, detail);
    });

    // Store unsubscribe function
    this.unsubscribeForeground = unsubscribeForeground;
  }

  /**
   * Handle foreground message
   */
  async handleForegroundMessage(remoteMessage) {
    if (!remoteMessage) {
      console.warn('[PushNotificationService] handleForegroundMessage: remoteMessage is undefined');
      return;
    }

    const { notification, data } = remoteMessage;
    
    if (notification) {
      // Extract image URL from multiple possible locations
      // Firebase Admin SDK sends images in different locations:
      // - Android: notification.android.notification.imageUrl
      // - iOS: notification.imageUrl or apns.payload.aps.alert.imageUrl
      // - Also check data payload for backward compatibility
      const imageUrl = 
        notification.android?.notification?.imageUrl || // Android format from Firebase Admin SDK
        notification.android?.imageUrl || // Alternative Android format
        notification.imageUrl || // iOS/General format
        notification.image || // Legacy format
        data?.imageUrl || // Data payload format
        data?.image; // Legacy data format

      // Display notification using Notifee
      await this.displayNotification({
        title: notification.title || 'New Notification',
        body: notification.body || 'You have a new notification',
        data: data || {},
        type: data?.type || 'general',
        imageUrl: imageUrl
      });
    }
  }

  /**
   * Display notification using Notifee
   * @param {Object} options - Notification options
   * @param {string} options.title - Notification title
   * @param {string} options.body - Notification body
   * @param {Object} options.data - Notification data
   * @param {string} options.type - Notification type (quiz, general, etc.)
   * @param {string} options.imageUrl - Optional image URL for notification
   */
  async displayNotification({ title, body, data = {}, type = 'general', imageUrl = null }) {
    try {
      const channelId = type === 'quiz' ? 'quiz' : 'general';
      
      // Build Android notification config
      const androidConfig = {
        channelId,
        importance: AndroidImportance.HIGH,
        visibility: AndroidVisibility.PUBLIC,
        smallIcon: 'ic_launcher', // Small icon (app icon)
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
      };

      // Add large icon (small image) if imageUrl is provided
      if (imageUrl && typeof imageUrl === 'string' && imageUrl.trim() !== '') {
        androidConfig.largeIcon = imageUrl;
      }

      // Add BigPicture style (big expanded image) if imageUrl is provided
      if (imageUrl && typeof imageUrl === 'string' && imageUrl.trim() !== '') {
        androidConfig.style = {
          type: AndroidStyle.BIGPICTURE,
          picture: imageUrl,
          title: title,
          ...(body ? { summary: body } : {}),
        };
      }

      // Build iOS notification config
      const iosConfig = {
        sound: 'default',
        critical: false,
      };

      // Add attachment (image) for iOS if available
      if (imageUrl && typeof imageUrl === 'string' && imageUrl.trim() !== '') {
        iosConfig.attachments = [
          {
            url: imageUrl,
            thumbnailHidden: false,
          },
        ];
      }
      
      await notifee.displayNotification({
        title,
        body,
        data,
        android: androidConfig,
        ios: iosConfig,
      });

      console.log('[PushNotificationService] Notification displayed', imageUrl ? 'with image' : 'without image');
    } catch (error) {
      console.error('[PushNotificationService] Display notification error:', error);
    }
  }

  /**
   * Handle notification opened
   */
  handleNotificationOpened(remoteMessage) {
    if (!remoteMessage) {
      console.warn('[PushNotificationService] handleNotificationOpened: remoteMessage is undefined');
      return;
    }

    const { data } = remoteMessage;
    
    if (data) {
      // Handle navigation based on notification data
      this.handleNotificationNavigation(data);
    }
  }

  /**
   * Handle Notifee events
   */
  handleNotifeeEvent(type, detail) {
    if (!detail) {
      console.warn('[PushNotificationService] handleNotifeeEvent: detail is undefined');
      return;
    }

    const { notification, pressAction } = detail;

    switch (type) {
      case EventType.PRESS:
        if (notification) {
          this.handleNotifeeNotificationPress(notification);
        }
        break;
      case EventType.DISMISSED:
        console.log('[PushNotificationService] User dismissed notification');
        break;
      case EventType.ACTION_PRESS:
        if (pressAction && pressAction.id) {
          console.log('[PushNotificationService] Action pressed:', pressAction.id);
          if (notification) {
            this.handleNotifeeNotificationPress(notification);
          }
        }
        break;
      default:
        console.log('[PushNotificationService] Unknown event type:', type);
        break;
    }
  }

  /**
   * Handle Notifee notification press
   */
  handleNotifeeNotificationPress(notification) {
    if (!notification || !notification.data) {
      console.warn('[PushNotificationService] handleNotifeeNotificationPress: notification or data is undefined');
      return;
    }

    const data = notification.data;
    this.handleNotificationNavigation(data);
  }

  /**
   * Handle notification navigation
   */
  handleNotificationNavigation(data) {
    if (!data) {
      console.warn('[PushNotificationService] handleNotificationNavigation: data is undefined');
      return;
    }

    // You can implement navigation logic here based on notification data
    // For example:
    // if (data.type === 'quiz') {
    //   navigation.navigate('QuizScreen', { quizId: data.quizId });
    // } else if (data.type === 'profile') {
    //   navigation.navigate('ProfileScreen');
    // }
  }

  /**
   * Check if notifications are enabled
   */
  async isNotificationEnabled() {
    try {
      const settings = await notifee.getNotificationSettings();
      return settings.authorizationStatus >= 1;
    } catch (error) {      return false;
    }
  }

  /**
   * Get notification settings
   */
  async getNotificationSettings() {
    try {
      const settings = await notifee.getNotificationSettings();
      return settings;
    } catch (error) {
      return null;
    }
  }

  /**
   * Cancel all notifications
   */
  async cancelAllNotifications() {
    try {
      await notifee.cancelAllNotifications();
    } catch (error) {
      // Silent fail
    }
  }

  /**
   * Cancel specific notification
   */
  async cancelNotification(notificationId) {
    try {
      await notifee.cancelNotification(notificationId);
    } catch (error) {
      // Silent fail
    }
  }

  /**
   * Get stored FCM token
   */
  async getStoredToken() {
    try {
      const token = await AsyncStorageService.getFCMToken();
      return token;
    } catch (error) {
      return null;
    }
  }

  /**
   * Refresh FCM token
   */
  async refreshToken() {
    try {
      const newToken = await messaging().getToken();
      if (newToken && newToken !== this.fcmToken) {
        this.fcmToken = newToken;
        await AsyncStorageService.setFCMToken(newToken);
        await this.registerDevice(newToken);
        return newToken;
      }
    } catch (error) {
      // Silent fail
    }
    return null;
  }

  /**
   * Cleanup
   */
  cleanup() {
    if (this.unsubscribeForeground) {
      this.unsubscribeForeground();
    }
    this.isInitialized = false;
  }

  /**
   * Get current FCM token
   */
  getCurrentToken() {
    return this.fcmToken;
  }
}

// Create singleton instance
const pushNotificationService = new PushNotificationService();

export default pushNotificationService;
