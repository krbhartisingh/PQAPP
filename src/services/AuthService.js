import { AsyncStorageService } from './AsyncStorageService';
import { authAPIClient, API_CONFIG, AuthAPIError } from '../config/api';

export class AuthService {
  /**
   * Send OTP to phone number
   * @param {string} phoneNumber - User's phone number (should include country code)
   * @param {string} type - 'login' or 'register'
   * @returns {Promise<Object>} Response with success status
   */
  static async sendOTP(phoneNumber, type = 'login') {
    try {
      // Format phone number to include country code if not present
      const formattedPhone = this.formatPhoneNumber(phoneNumber);
      
      const response = await authAPIClient.post(API_CONFIG.AUTH.ENDPOINTS.SEND_OTP, {
        phone: formattedPhone,
        type: type
      });

      // API returns success: true/false in response
      return {
        success: response.success || false,
        message: response.message || 'OTP sent successfully',
        data: response.data || null
      };
    } catch (error) {
      return this.handleAPIError(error);
    }
  }

  /**
   * Resend OTP to phone number
   * @param {string} phoneNumber - User's phone number
   * @param {string} type - 'login' or 'register'
   * @returns {Promise<Object>} Response with success status
   */
  static async resendOTP(phoneNumber, type = 'login') {
    try {
      const formattedPhone = this.formatPhoneNumber(phoneNumber);
      
      const response = await authAPIClient.post(API_CONFIG.AUTH.ENDPOINTS.RESEND_OTP, {
        phone: formattedPhone,
        type: type
      });

      return {
        success: response.success || false,
        message: response.message || 'OTP resent successfully',
        data: response.data || null
      };
    } catch (error) {
      return this.handleAPIError(error);
    }
  }

  /**
   * Verify OTP
   * @param {string} phoneNumber - User's phone number
   * @param {string} otp - 4-digit OTP
   * @param {string} type - 'login' or 'register'
   * @returns {Promise<Object>} Response with success status
   */
  static async verifyOTP(phoneNumber, otp, type = 'login') {
    try {
      const formattedPhone = this.formatPhoneNumber(phoneNumber);
      
      const response = await authAPIClient.post(API_CONFIG.AUTH.ENDPOINTS.VERIFY_OTP, {
        phone: formattedPhone,
        otp: otp,
        type: type
      });

      return {
        success: response.success || false,
        message: response.message || 'OTP verified successfully',
        data: response.data || null
      };
    } catch (error) {
      return this.handleAPIError(error);
    }
  }

  /**
   * Login user with phone and OTP
   * @param {string} phoneNumber - User's phone number
   * @param {string} otp - 4-digit OTP
   * @returns {Promise<Object>} Response with success status and user data
   */
  static async login(phoneNumber, otp) {
    try {
      const formattedPhone = this.formatPhoneNumber(phoneNumber);
      
      const response = await authAPIClient.post(API_CONFIG.AUTH.ENDPOINTS.LOGIN, {
        phone: formattedPhone,
        otp: otp
      });

      if (response.success && response.data) {
        // Store user data if available
        if (response.data.user) {
          await AsyncStorageService.setUser(response.data.user);
        }
        
        // Store tokens if available
        if (response.data.token && response.data.refreshToken) {
          await AsyncStorageService.setTokens(response.data.token, response.data.refreshToken);
        } else if (response.data.token) {
          await AsyncStorageService.setToken(response.data.token);
        } else if (response.data.user) {
          // Fallback: generate mock token if no token provided
          const mockToken = this.generateMockToken(response.data.user);
          await AsyncStorageService.setToken(mockToken);
        }

        return {
          success: true,
          message: response.message || 'Login successful',
          data: response.data
        };
      }

      return {
        success: response.success || false,
        message: response.message || 'Login failed'
      };
    } catch (error) {
      return this.handleAPIError(error);
    }
  }

  /**
   * Register new user
   * @param {Object} userData - User registration data
   * @returns {Promise<Object>} Response with success status and user data
   */
  static async register(userData) {
    try {
      const { name, phoneNumber, otp, referredBy } = userData;
      const formattedPhone = this.formatPhoneNumber(phoneNumber);
      
      const requestData = {
        name: name.trim(),
        phone: formattedPhone,
        otp: otp
      };

      // Add referral code if provided
      if (referredBy && referredBy.trim()) {
        requestData.referredBy = referredBy.trim();
      }

      const response = await authAPIClient.post(API_CONFIG.AUTH.ENDPOINTS.REGISTER, requestData);

      if (response.success && response.data) {
        // Store user data if available
        if (response.data.user) {
          await AsyncStorageService.setUser(response.data.user);
        }
        
        // Store tokens if available
        if (response.data.token && response.data.refreshToken) {
          await AsyncStorageService.setTokens(response.data.token, response.data.refreshToken);
        } else if (response.data.token) {
          await AsyncStorageService.setToken(response.data.token);
        } else if (response.data.user) {
          // Fallback: generate mock token if no token provided
          const mockToken = this.generateMockToken(response.data.user);
          await AsyncStorageService.setToken(mockToken);
        }

        return {
          success: true,
          message: response.message || 'Registration successful',
          data: response.data
        };
      }

      return {
        success: response.success || false,
        message: response.message || 'Registration failed'
      };
    } catch (error) {
      return this.handleAPIError(error);
    }
  }

  /**
   * Check if user is authenticated (local check only)
   * @returns {Promise<boolean>} Authentication status
   */
  static async isAuthenticated() {
    try {
      const token = await AsyncStorageService.getToken();
      const user = await AsyncStorageService.getUser();
      
      return !!(token && user);
    } catch (error) {
      return false;
    }
  }

  /**
   * Validate token with server
   * @returns {Promise<boolean>} Token validity status
   */
  static async validateToken() {
    try {
      const token = await AsyncStorageService.getToken();
      
      if (!token) {
        return false;
      }

      // Try to fetch user profile to validate token
      const response = await authAPIClient.request(API_CONFIG.PROFILE.ENDPOINTS.GET_PROFILE, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      // If we get a successful response, token is valid
      if (response.success) {
        return true;
      }

      // If token is invalid, clear auth data
      await this.logout();
      return false;
    } catch (error) {
      // If we get a 401, token is invalid - clear auth data
      if (error.status === 401) {
        await this.logout();
        return false;
      }
      
      // For other errors (network, etc.), assume token might still be valid
      // Don't clear auth data for network issues
      return true;
    }
  }

  /**
   * Check if user is authenticated with server validation
   * @returns {Promise<boolean>} Authentication status
   */
  static async isAuthenticatedWithValidation() {
    try {
      // First check local storage
      const hasLocalAuth = await this.isAuthenticated();
      
      if (!hasLocalAuth) {
        return false;
      }

      // Then validate with server
      return await this.validateToken();
    } catch (error) {
      return false;
    }
  }

  /**
   * Get current user data
   * @returns {Promise<Object|null>} User data or null
   */
  static async getCurrentUser() {
    try {
      const user = await AsyncStorageService.getUser();
      return user || null;
    } catch (error) {
      return null;
    }
  }

  /**
   * Get current access token
   * @returns {Promise<string|null>} Access token or null
   */
  static async getAccessToken() {
    try {
      return await AsyncStorageService.getToken();
    } catch (error) {
      return null;
    }
  }

  /**
   * Get current refresh token
   * @returns {Promise<string|null>} Refresh token or null
   */
  static async getRefreshToken() {
    try {
      return await AsyncStorageService.getRefreshToken();
    } catch (error) {
      return null;
    }
  }

  /**
   * Logout user
   * @returns {Promise<Object>} Response object
   */
  static async logout() {
    try {
      // Clear all authentication data including both tokens
      await AsyncStorageService.clearAllAuthData();
      
      return {
        success: true,
        message: 'Logged out successfully'
      };
    } catch (error) {
      return {
        success: false,
        message: 'Error during logout'
      };
    }
  }

  // Helper methods
  static formatPhoneNumber(phoneNumber) {
    // Remove all non-digit characters
    const digitsOnly = phoneNumber.replace(/\D/g, '');
    
    // If it's a 10-digit number (Indian format), add +91
    if (digitsOnly.length === 10 && !phoneNumber.startsWith('+')) {
      return `+91${digitsOnly}`;
    }
    
    // If it already has country code, return as is with +
    if (phoneNumber.startsWith('+')) {
      return phoneNumber;
    }
    
    // Default to adding + if not present
    return `+${digitsOnly}`;
  }

  static generateMockToken(user) {
    // Generate a mock token for authentication state
    // In a real implementation, this would come from the API
    const payload = {
      userId: user.id,
      phone: user.phone,
      iat: Date.now(),
      exp: Date.now() + (7 * 24 * 60 * 60 * 1000) // 7 days
    };
    
    return `mock_token_${btoa(JSON.stringify(payload))}_${user.id}`;
  }

  static handleAPIError(error) {
    if (error instanceof AuthAPIError) {
      // The API client now provides user-friendly messages
      return {
        success: false,
        message: error.message,
        status: error.status,
        data: error.data
      };
    }

    // Handle network errors and other unexpected errors
    let userMessage = 'An unexpected error occurred';
    
    if (error.message) {
      if (error.message.includes('Network request failed') || error.message.includes('fetch')) {
        userMessage = 'Please check your internet connection and try again.';
      } else if (error.message.includes('timeout')) {
        userMessage = 'Request timed out. Please try again.';
      } else if (error.message.includes('AbortError')) {
        userMessage = 'Request was cancelled. Please try again.';
      } else {
        // For other errors, show a generic message
        userMessage = 'Something went wrong. Please try again.';
      }
    }

    return {
      success: false,
      message: userMessage
    };
  }

  /**
   * Refresh access token using refresh token
   * Note: This would typically call a refresh endpoint, but for now we'll use the stored refresh token
   * @returns {Promise<Object>} Response with new access token
   */
  static async refreshToken() {
    try {
      const refreshToken = await this.getRefreshToken();
      const user = await this.getCurrentUser();
      
      if (!refreshToken || !user) {
        throw new Error('No refresh token or user found');
      }

      // In a real implementation, you would call a refresh endpoint like:
      // const response = await authAPIClient.post('/user/auth/refresh', { refreshToken });
      // For now, we'll generate a new mock token since the API doesn't have a refresh endpoint yet
      
      const newToken = this.generateMockToken(user);
      await AsyncStorageService.setToken(newToken);

      return {
        success: true,
        data: {
          accessToken: newToken,
          refreshToken: refreshToken // Keep the same refresh token
        }
      };
    } catch (error) {
      await this.logout();
      return {
        success: false,
        message: 'Session expired. Please login again.'
      };
    }
  }
} 