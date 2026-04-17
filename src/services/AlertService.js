/**
 * AlertService - Global alert management service
 * Provides a centralized way to show custom alerts throughout the app
 */

class AlertService {
  constructor() {
    this.currentAlert = null;
    this.listeners = {
      show: [],
      hide: [],
    };
  }

  /**
   * Add event listener
   */
  on(event, callback) {
    if (this.listeners[event]) {
      this.listeners[event].push(callback);
    }
  }

  /**
   * Remove event listener
   */
  off(event, callback) {
    if (this.listeners[event]) {
      this.listeners[event] = this.listeners[event].filter(cb => cb !== callback);
    }
  }

  /**
   * Emit event
   */
  emit(event, data) {
    if (this.listeners[event]) {
      this.listeners[event].forEach(callback => {
        try {
          callback(data);
        } catch (error) {
          console.error(`[AlertService] Error in ${event} listener:`, error);
        }
      });
    }
  }

  /**
   * Show an alert
   * @param {Object} options
   * @param {string} options.title - Alert title
   * @param {string} options.message - Alert message
   * @param {string} options.type - Alert type: 'success', 'error', 'warning', 'info'
   * @param {Array} options.buttons - Array of button objects: [{ text: 'OK', onPress: () => {} }]
   */
  show(options) {
    const {
      title = '',
      message = '',
      type = 'info',
      buttons = [{ text: 'OK', onPress: () => {} }],
    } = options;

    this.currentAlert = {
      visible: true,
      title,
      message,
      type,
      buttons,
    };

    this.emit('show', this.currentAlert);
  }

  /**
   * Show success alert
   */
  success(title, message, onPress) {
    this.show({
      title,
      message,
      type: 'success',
      buttons: [{ text: 'OK', onPress: onPress || (() => {}) }],
    });
  }

  /**
   * Show error alert
   */
  error(title, message, onPress) {
    this.show({
      title,
      message,
      type: 'error',
      buttons: [{ text: 'OK', onPress: onPress || (() => {}) }],
    });
  }

  /**
   * Show warning alert
   */
  warning(title, message, onPress) {
    this.show({
      title,
      message,
      type: 'warning',
      buttons: [{ text: 'OK', onPress: onPress || (() => {}) }],
    });
  }

  /**
   * Show info alert
   */
  info(title, message, onPress) {
    this.show({
      title,
      message,
      type: 'info',
      buttons: [{ text: 'OK', onPress: onPress || (() => {}) }],
    });
  }

  /**
   * Show confirm dialog
   */
  confirm(title, message, onConfirm, onCancel) {
    this.show({
      title,
      message,
      type: 'warning',
      buttons: [
        {
          text: 'Cancel',
          style: 'cancel',
          onPress: onCancel || (() => {}),
        },
        {
          text: 'Confirm',
          onPress: onConfirm || (() => {}),
        },
      ],
    });
  }

  /**
   * Hide current alert
   */
  hide() {
    if (this.currentAlert) {
      this.currentAlert.visible = false;
      this.emit('hide');
      this.currentAlert = null;
    }
  }

  /**
   * Get current alert state
   */
  getCurrentAlert() {
    return this.currentAlert;
  }
}

// Export singleton instance
const alertService = new AlertService();
export default alertService;

