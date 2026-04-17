import AsyncStorage from '@react-native-async-storage/async-storage';

export class AsyncStorageService {
  static KEYS = {
    USER: '@PadhaQ_user',
    TOKEN: '@PadhaQ_token',
    REFRESH_TOKEN: '@PadhaQ_refresh_token',
    FCM_TOKEN: '@PadhaQ_fcm_token',
    BIOMETRIC_ENABLED: '@PadhaQ_biometric',
    REMEMBER_ME: '@PadhaQ_remember_me',
    LAST_EMAIL: '@PadhaQ_last_email',
    APP_INTRO_SHOWN: '@PadhaQ_intro_shown',
    THEME_PREFERENCE: '@PadhaQ_theme',
  };

  // User management
  static async setUser(user) {
    try {
      await AsyncStorage.setItem(this.KEYS.USER, JSON.stringify(user));
    } catch (error) {throw new Error('Failed to save user data');
    }
  }

  static async getUser() {
    try {
      const userData = await AsyncStorage.getItem(this.KEYS.USER);
      return userData ? JSON.parse(userData) : null;
    } catch (error) {return null;
    }
  }

  static async clearUser() {
    try {
      await AsyncStorage.removeItem(this.KEYS.USER);
    } catch (error) {}
  }

  // Token management
  static async setToken(token) {
    try {
      await AsyncStorage.setItem(this.KEYS.TOKEN, token);
    } catch (error) {throw new Error('Failed to save token');
    }
  }

  static async getToken() {
    try {
      return await AsyncStorage.getItem(this.KEYS.TOKEN);
    } catch (error) {return null;
    }
  }

  // Alias for getToken for consistency with AuthService
  static async getAccessToken() {
    return await this.getToken();
  }

  // Set both access and refresh tokens at once
  static async setTokens(accessToken, refreshToken) {
    try {
      await AsyncStorage.multiSet([
        [this.KEYS.TOKEN, accessToken],
        [this.KEYS.REFRESH_TOKEN, refreshToken]
      ]);
    } catch (error) {throw new Error('Failed to save tokens');
    }
  }

  static async setRefreshToken(refreshToken) {
    try {
      await AsyncStorage.setItem(this.KEYS.REFRESH_TOKEN, refreshToken);
    } catch (error) {}
  }

  static async getRefreshToken() {
    try {
      return await AsyncStorage.getItem(this.KEYS.REFRESH_TOKEN);
    } catch (error) {return null;
    }
  }

  // FCM token management (kept separate from auth token)
  static async setFCMToken(token) {
    try {
      await AsyncStorage.setItem(this.KEYS.FCM_TOKEN, token);
    } catch (error) {}
  }

  static async getFCMToken() {
    try {
      return await AsyncStorage.getItem(this.KEYS.FCM_TOKEN);
    } catch (error) {return null;
    }
  }

  static async clearTokens() {
    try {
      await AsyncStorage.multiRemove([this.KEYS.TOKEN, this.KEYS.REFRESH_TOKEN]);
    } catch (error) {}
  }

  // App preferences
  static async setBiometricEnabled(enabled) {
    try {
      await AsyncStorage.setItem(this.KEYS.BIOMETRIC_ENABLED, JSON.stringify(enabled));
    } catch (error) {}
  }

  static async getBiometricEnabled() {
    try {
      const value = await AsyncStorage.getItem(this.KEYS.BIOMETRIC_ENABLED);
      return value ? JSON.parse(value) : false;
    } catch (error) {return false;
    }
  }

  static async setRememberMe(remember) {
    try {
      await AsyncStorage.setItem(this.KEYS.REMEMBER_ME, JSON.stringify(remember));
    } catch (error) {}
  }

  static async getRememberMe() {
    try {
      const value = await AsyncStorage.getItem(this.KEYS.REMEMBER_ME);
      return value ? JSON.parse(value) : false;
    } catch (error) {return false;
    }
  }

  static async setLastEmail(email) {
    try {
      await AsyncStorage.setItem(this.KEYS.LAST_EMAIL, email);
    } catch (error) {}
  }

  static async getLastEmail() {
    try {
      return await AsyncStorage.getItem(this.KEYS.LAST_EMAIL);
    } catch (error) {return null;
    }
  }

  static async setAppIntroShown(shown) {
    try {
      await AsyncStorage.setItem(this.KEYS.APP_INTRO_SHOWN, JSON.stringify(shown));
    } catch (error) {}
  }

  static async getAppIntroShown() {
    try {
      const value = await AsyncStorage.getItem(this.KEYS.APP_INTRO_SHOWN);
      return value ? JSON.parse(value) : false;
    } catch (error) {return false;
    }
  }

  // Complete logout - clear all auth related data
  static async clearAllAuthData() {
    try {
      await AsyncStorage.multiRemove([
        this.KEYS.USER,
        this.KEYS.TOKEN,
        this.KEYS.REFRESH_TOKEN,
      ]);
    } catch (error) {}
  }

  // Alias for clearAllAuthData for consistency with AuthService
  static async clear() {
    return await this.clearAllAuthData();
  }

  // Get all stored data (for debugging)
  static async getAllKeys() {
    try {
      return await AsyncStorage.getAllKeys();
    } catch (error) {return [];
    }
  }

  // Clear all app data (for app reset)
  static async clearAll() {
    try {
      await AsyncStorage.clear();
    } catch (error) {}
  }
} 