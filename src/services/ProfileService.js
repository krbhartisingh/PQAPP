import { authAPIClient, API_CONFIG, AuthAPIError } from '../config/api';
import { AuthService } from './AuthService';

export class ProfileService {
  /**
   * Get user profile
   * @returns {Promise<Object>} Response with profile data
   */
  static async getProfile() {
    try {
      // Get access token for authentication
      const token = await AuthService.getAccessToken();
      
      if (!token) {
        throw new AuthAPIError('Authentication required', 401);
      }

      const response = await authAPIClient.request(API_CONFIG.PROFILE.ENDPOINTS.GET_PROFILE, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.success && response.data) {
        return {
          success: true,
          message: response.message || 'Profile retrieved successfully',
          data: response.data.profile
        };
      }

      return {
        success: response.success || false,
        message: response.message || 'Failed to retrieve profile'
      };
    } catch (error) {
      return this.handleAPIError(error);
    }
  }

  /**
   * Get user wallet balance
   * @returns {Promise<Object>} Response with wallet balance data
   */
  static async getWalletBalance() {
    try {
      // Get access token for authentication
      const token = await AuthService.getAccessToken();
      
      if (!token) {
        throw new AuthAPIError('Authentication required', 401);
      }

      const response = await authAPIClient.request(API_CONFIG.PROFILE.ENDPOINTS.GET_WALLET, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      console.log('Raw wallet API response:', JSON.stringify(response, null, 2));

      if (response.success && response.data) {
        const walletData = response.data.wallet;
        console.log('Wallet data extracted:', walletData);
        return {
          success: true,
          message: response.message || 'Wallet balance retrieved successfully',
          data: walletData
        };
      }

      return {
        success: response.success || false,
        message: response.message || 'Failed to retrieve wallet balance'
      };
    } catch (error) {
      console.error('Wallet balance error:', error);
      return this.handleAPIError(error);
    }
  }

  /**
   * Update user profile
   * @param {Object} profileData - Profile data to update
   * @returns {Promise<Object>} Response with updated profile data
   */
  static async updateProfile(profileData) {
    try {
      // Get access token for authentication
      const token = await AuthService.getAccessToken();
      
      if (!token) {
        throw new AuthAPIError('Authentication required', 401);
      }

      // Clean up the profile data - only send allowed fields
      const updateData = {};
      
      if (profileData.name && profileData.name.trim()) {
        updateData.name = profileData.name.trim();
      }

      if (profileData.preferences) {
        updateData.preferences = {};
        
        if (typeof profileData.preferences.language === 'string') {
          updateData.preferences.language = profileData.preferences.language;
        }
        
        if (typeof profileData.preferences.notifications === 'boolean') {
          updateData.preferences.notifications = profileData.preferences.notifications;
        }
        
        if (typeof profileData.preferences.emailUpdates === 'boolean') {
          updateData.preferences.emailUpdates = profileData.preferences.emailUpdates;
        }
        
        if (typeof profileData.preferences.darkMode === 'boolean') {
          updateData.preferences.darkMode = profileData.preferences.darkMode;
        }
      }

      const response = await authAPIClient.request(API_CONFIG.PROFILE.ENDPOINTS.UPDATE_PROFILE, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(updateData),
      });

      if (response.success && response.data) {
        return {
          success: true,
          message: response.message || 'Profile updated successfully',
          data: response.data.profile
        };
      }

      return {
        success: response.success || false,
        message: response.message || 'Failed to update profile'
      };
    } catch (error) {
      return this.handleAPIError(error);
    }
  }

  /**
   * Get supported languages
   * @returns {Array} Array of supported language objects
   */
  static getSupportedLanguages() {
    return [
      { code: 'en', name: 'English' },
      { code: 'hi', name: 'Hindi' },
      { code: 'te', name: 'Telugu' },
      { code: 'ta', name: 'Tamil' },
      { code: 'kn', name: 'Kannada' },
      { code: 'ml', name: 'Malayalam' },
      { code: 'bn', name: 'Bengali' },
      { code: 'gu', name: 'Gujarati' },
      { code: 'mr', name: 'Marathi' },
      { code: 'or', name: 'Odia' },
      { code: 'pa', name: 'Punjabi' },
      { code: 'as', name: 'Assamese' }
    ];
  }

  /**
   * Get language name by code
   * @param {string} code - Language code
   * @returns {string} Language name
   */
  static getLanguageName(code) {
    const language = this.getSupportedLanguages().find(lang => lang.code === code);
    return language ? language.name : 'English';
  }

  /**
   * Handle API errors
   * @param {Error} error - Error object
   * @returns {Object} Formatted error response
   */
  static handleAPIError(error) {
    if (error instanceof AuthAPIError) {
      return {
        success: false,
        message: error.message,
        status: error.status,
        data: error.data
      };
    }

    return {
      success: false,
      message: error.message || 'An unexpected error occurred'
    };
  }
} 