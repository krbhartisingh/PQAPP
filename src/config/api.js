// API Configuration
// Note: API keys for Vision, OpenAI, and Gemini are now managed dynamically via ConfigService
// These are fetched from the backend and cached in AsyncStorage
export const API_CONFIG = {
  // PadhaQ Auth API
  AUTH: {
    BASE_URL: 'https://padhaq.wizzyweb.com/api',
    ENDPOINTS: {
      SEND_OTP: '/user/auth/send-otp',
      RESEND_OTP: '/user/auth/resend-otp',
      VERIFY_OTP: '/user/auth/verify-otp',
      LOGIN: '/user/auth/login',
      REGISTER: '/user/auth/register',
    },
    TIMEOUT: 30000, // 30 seconds
  },

  // PadhaQ Profile API
  PROFILE: {
    BASE_URL: 'https://padhaq.wizzyweb.com/api',
    ENDPOINTS: {
      GET_PROFILE: '/user/profile',
      UPDATE_PROFILE: '/user/profile',
      GET_WALLET: '/user/wallet',
    },
    TIMEOUT: 30000, // 30 seconds
  },

  // PadhaQ Wallet API
  WALLET: {
    BASE_URL: 'https://padhaq.wizzyweb.com/api',
    ENDPOINTS: {
      GET_WALLET: '/user/wallet',
      GET_TRANSACTIONS: '/user/transactions',
      CONVERT: '/user/wallet/convert',
      EARN_FROM_AD: '/user/wallet/earn-from-ad',
      CHECK_COOLDOWN: '/user/wallet/check-cooldown',
    },
    TIMEOUT: 30000, // 30 seconds
  },

  // PadhaQ Subscription API
  SUBSCRIPTION: {
    BASE_URL: 'https://padhaq.wizzyweb.com/api',
    ENDPOINTS: {
      GET_PLANS: '/user/subscription/plans',
      GET_SUBSCRIPTION: '/user/subscription',
      CREATE_ORDER: '/user/subscription/create-order',
      VERIFY_PAYMENT: '/user/subscription/verify-payment',
      CANCEL_SUBSCRIPTION: '/user/subscription',
    },
    TIMEOUT: 30000, // 30 seconds
  },

  // PadhaQ Config API
  CONFIG: {
    BASE_URL: 'https://padhaq.wizzyweb.com/api',
    ENDPOINTS: {
      GET_AI_API_KEYS: '/user/config/aiapikeys',
      GET_APP_STATUS: '/config/app-status',
    },
    TIMEOUT: 15000, // 15 seconds (lighter endpoint)
  },

  // App Config API (alias for CONFIG)
  APP_CONFIG: {
    BASE_URL: 'https://padhaq.wizzyweb.com/api',
    ENDPOINTS: {
      GET_APP_STATUS: '/config/app-status',
    },
    TIMEOUT: 15000,
  },
};

// Note: API endpoints for Vision, OpenAI, and Gemini are now built dynamically
// using keys fetched from ConfigService. These constants are deprecated.
// Use ConfigService.getVisionConfig(), ConfigService.getAIConfig() instead.

// HTTP Client for Auth API
class AuthAPIClient {
  constructor() {
    this.baseURL = API_CONFIG.AUTH.BASE_URL;
    this.timeout = API_CONFIG.AUTH.TIMEOUT;
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    
    // Get auth token from storage if available
    let authToken = null;
    try {
      const AsyncStorage = require('@react-native-async-storage/async-storage').default;
      authToken = await AsyncStorage.getItem('@PadhaQ_token');
    } catch (error) {
      // If we can't get the token, continue without it
    }
    
    // Ensure proper headers
    const headers = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'User-Agent': 'PadhaQ-Mobile-App/1.0',
      ...options.headers,
    };
    
    // Add auth token if available
    if (authToken) {
      headers.Authorization = `Bearer ${authToken}`;
    }

    const config = {
      method: 'GET',
      headers,
      ...options,
    };

    // Add timeout using AbortController for better compatibility
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeout);
    config.signal = controller.signal;

    try {
      const response = await fetch(url, config);
      clearTimeout(timeoutId);
      
      let data;
      const responseText = await response.text();
      
      try {
        data = JSON.parse(responseText);
      } catch (parseError) {
        // Check if response is HTML (server error page)
        if (responseText.includes('<!DOCTYPE') || responseText.includes('<html')) {
          throw new AuthAPIError('Server is temporarily unavailable. Please try again later.', response.status);
        }
        
        // Check if response is empty
        if (!responseText.trim()) {
          throw new AuthAPIError('No response from server. Please check your internet connection.', response.status);
        }
        
        // Generic parse error
        throw new AuthAPIError('Server returned invalid data. Please try again.', response.status);
      }

      if (!response.ok) {
        // Handle different error scenarios
        let errorMessage;
        
        if (data && data.message) {
          // Server returned a proper error message
          errorMessage = data.message;
        } else if (response.status === 500) {
          errorMessage = 'Server error. Please try again later.';
        } else if (response.status === 404) {
          errorMessage = 'Service not found. Please contact support.';
        } else if (response.status === 401) {
          errorMessage = 'Authentication failed. Please check your credentials.';
        } else if (response.status === 403) {
          errorMessage = 'Access denied. Please contact support.';
        } else if (response.status >= 400 && response.status < 500) {
          errorMessage = 'Invalid request. Please check your input.';
        } else if (response.status >= 500) {
          errorMessage = 'Server is temporarily unavailable. Please try again later.';
        } else {
          errorMessage = `Request failed (${response.status}). Please try again.`;
        }
        
        throw new AuthAPIError(errorMessage, response.status, data);
      }

      return data;
    } catch (error) {
      clearTimeout(timeoutId);
      
      if (error instanceof AuthAPIError) {
        throw error;
      }
      
      // Handle abort/timeout errors
      if (error.name === 'AbortError') {
        throw new AuthAPIError('Request timeout. The server is taking too long to respond.', 0);
      }
      
      // Handle network errors
      if (error.name === 'TypeError' && error.message === 'Network request failed') {
        throw new AuthAPIError('Network error. Please check your internet connection.', 0);
      }
      
      // Handle other fetch errors
      if (error.message.includes('fetch')) {
        throw new AuthAPIError('Network error occurred. Please try again.', 0);
      }
      
      // Handle JSON parsing errors
      if (error.message.includes('JSON')) {
        throw new AuthAPIError('Invalid response from server. Please try again.', 0);
      }
      
      throw new AuthAPIError('An unexpected error occurred. Please try again.', 0);
    }
  }

  async get(endpoint, params = {}) {
    let url = endpoint;
    if (Object.keys(params).length > 0) {
      const searchParams = new URLSearchParams(params);
      url = `${endpoint}?${searchParams}`;
    }
    return this.request(url, {
      method: 'GET',
    });
  }

  async post(endpoint, data = {}) {
    return this.request(endpoint, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // Method to test connectivity
  async testConnection() {
    try {
      const response = await fetch(this.baseURL, {
        method: 'HEAD',
        headers: {
          'User-Agent': 'PadhaQ-Mobile-App/1.0'
        }
      });
      return true;
    } catch (error) {
      return false;
    }
  }
}

// Custom Auth API Error class
export class AuthAPIError extends Error {
  constructor(message, status, data = null) {
    super(message);
    this.name = 'AuthAPIError';
    this.status = status;
    this.data = data;
  }

  // Helper method to check if it's a specific type of error
  isNetworkError() {
    return this.status === 0;
  }

  isServerError() {
    return this.status >= 500;
  }

  isClientError() {
    return this.status >= 400 && this.status < 500;
  }
}

// Export singleton instance for auth API
export const authAPIClient = new AuthAPIClient(); 