import { API_CONFIG } from '../config/api';
import { Platform, Linking } from 'react-native';
import DeviceInfo from 'react-native-device-info';

/**
 * AppStatusService - Manages app status, version checks, and maintenance mode
 * Always fetches fresh status from server (no caching)
 */
class AppStatusService {
  /**
   * Get app status from server (no caching)
   * @returns {Promise<Object>} App status configuration
   */
  static async getAppStatus() {
    let timeoutId = null;
    try {
      // Fetch from server with timeout
      const controller = new AbortController();
      timeoutId = setTimeout(() => controller.abort(), API_CONFIG.CONFIG.TIMEOUT);

      const response = await fetch(`${API_CONFIG.CONFIG.BASE_URL}${API_CONFIG.CONFIG.ENDPOINTS.GET_APP_STATUS}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'User-Agent': 'PadhaQ-Mobile-App/1.0',
        },
        signal: controller.signal,
      });

      if (timeoutId) {
        clearTimeout(timeoutId);
      }

      if (!response.ok) {
        throw new Error(`Server returned status ${response.status}`);
      }

      const result = await response.json();

      if (result.success && result.data) {
        return {
          success: true,
          data: result.data,
          fromCache: false
        };
      }

      throw new Error(result.message || 'Failed to fetch app status');

    } catch (error) {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }

      // Return error but allow app to continue (fail gracefully)
      return {
        success: false,
        error: error.message || 'Failed to fetch app status',
        data: null
      };
    }
  }


  /**
   * Check if app version meets minimum requirements
   * @param {string} currentVersion - Current app version (e.g., "1.0.0")
   * @param {string} minVersion - Minimum required version (e.g., "1.0.1")
   * @returns {boolean} True if current version meets minimum
   */
  static isVersionValid(currentVersion, minVersion) {
    if (!currentVersion || !minVersion) {
      return true; // Allow if versions not specified
    }

    // Normalize versions - split by dots and convert to numbers
    const currentParts = currentVersion.split('.').map(part => {
      const num = parseInt(part, 10);
      return isNaN(num) ? 0 : num;
    });
    
    const minParts = minVersion.split('.').map(part => {
      const num = parseInt(part, 10);
      return isNaN(num) ? 0 : num;
    });

    // Compare version parts
    const maxLength = Math.max(currentParts.length, minParts.length);
    
    for (let i = 0; i < maxLength; i++) {
      const currentPart = currentParts[i] || 0;
      const minPart = minParts[i] || 0;

      if (currentPart > minPart) {
        // Current version is higher - valid
        return true;
      } else if (currentPart < minPart) {
        // Current version is lower - invalid
        return false;
      }
      // If equal, continue to next part
    }

    // All parts are equal - valid (meets minimum)
    return true;
  }

  /**
   * Get current app version from device
   * @returns {Promise<string>} Current app version
   */
  static async getCurrentAppVersion() {
    try {
      // Use DeviceInfo to get actual installed app version
      const version = await DeviceInfo.getVersion();
      if (version) {
        return version;
      }
    } catch (error) {
      // Silent fail, try fallback
    }
    
    try {
      // Fallback: Read package.json to get version
      const packageJson = require('../../package.json');
      if (packageJson && packageJson.version) {
        return packageJson.version;
      }
    } catch (error) {
      // Silent fail
    }
    
    // Final fallback
    return '0.0.1';
  }

  /**
   * Get current app version synchronously (for use in non-async contexts)
   * @returns {string} Current app version
   */
  static getCurrentAppVersionSync() {
    try {
      // Try to get version synchronously from DeviceInfo
      const version = DeviceInfo.getVersionSync();
      if (version) {
        return version;
      }
    } catch (error) {
      // Silent fail, try fallback
    }
    
    try {
      // Fallback: Read package.json to get version
      const packageJson = require('../../package.json');
      if (packageJson && packageJson.version) {
        return packageJson.version;
      }
    } catch (error) {
      // Silent fail
    }
    
    // Final fallback
    return '0.0.1';
  }

  /**
   * Check if update is required
   * @param {Object} appStatus - App status from server
   * @returns {Promise<Object>} Update check result
   */
  static async checkUpdateRequired(appStatus) {
    if (!appStatus) {
      return { updateRequired: false };
    }

    // Get current version from device
    const currentVersion = await this.getCurrentAppVersion();
    const minVersion = Platform.OS === 'ios' 
      ? appStatus.min_version_ios 
      : appStatus.min_version_android;

    // If force_update_required is false, no update needed
    if (!appStatus.force_update_required) {
      return {
        updateRequired: false,
        currentVersion,
        minVersion: minVersion || '',
        versionValid: true
      };
    }

    // If no min version specified, no update required
    if (!minVersion || minVersion === '' || minVersion.trim() === '') {
      return {
        updateRequired: false,
        currentVersion,
        minVersion: '',
        versionValid: true
      };
    }

    const versionValid = this.isVersionValid(currentVersion, minVersion);
    // Update required if force_update_required is true AND version is invalid
    const updateRequired = !versionValid;

    return {
      updateRequired,
      currentVersion,
      minVersion,
      versionValid,
      updateMessage: appStatus.update_message || 'A new version of the app is available. Please update to continue.',
      storeUrl: Platform.OS === 'ios' 
        ? appStatus.app_store_url 
        : appStatus.play_store_url
    };
  }

  /**
   * Open app store for update
   * @param {string} storeUrl - Store URL to open
   */
  static async openStore(storeUrl) {
    try {
      const canOpen = await Linking.canOpenURL(storeUrl);
      if (canOpen) {
        await Linking.openURL(storeUrl);
      }
    } catch (error) {
      // Silent fail
    }
  }

  /**
   * Check app status and determine what to show
   * @returns {Promise<Object>} Status check result
   */
  static async checkAppStatus() {
    try {
      // Always fetch fresh status from server (no caching)
      const result = await this.getAppStatus();

      if (!result.success || !result.data) {
        // If fetch failed - allow app to continue (fail gracefully)
        return {
          maintenanceMode: false,
          updateRequired: false,
          error: result.error
        };
      }

      const appStatus = result.data;
      const updateCheck = await this.checkUpdateRequired(appStatus);

      return {
        maintenanceMode: appStatus.maintenance_mode || false,
        maintenanceMessage: appStatus.maintenance_message || 'The app is currently under maintenance. Please try again later.',
        updateRequired: updateCheck.updateRequired || false,
        updateMessage: updateCheck.updateMessage || 'A new version of the app is available. Please update to continue.',
        storeUrl: updateCheck.storeUrl || (Platform.OS === 'ios' ? appStatus.app_store_url : appStatus.play_store_url) || '',
        currentVersion: updateCheck.currentVersion || '',
        availableVersion: Platform.OS === 'ios' 
          ? (appStatus.available_version_ios || '')
          : (appStatus.available_version_android || ''),
        bugsFixed: appStatus.bugs_fixed || '',
        improvements: appStatus.improvements || ''
      };

    } catch (error) {
      // Fail gracefully - allow app to continue
      return {
        maintenanceMode: false,
        updateRequired: false,
        error: error.message
      };
    }
  }
}

export default AppStatusService;

