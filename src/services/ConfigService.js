import AsyncStorage from '@react-native-async-storage/async-storage';
import { authAPIClient, API_CONFIG, AuthAPIError } from '../config/api';
import { AsyncStorageService } from './AsyncStorageService';

/**
 * Config Service - Manages API keys (Vision, OpenAI, Gemini)
 * Fetches keys from server and caches them
 */
class ConfigService {
  static STORAGE_KEY = '@PadhaQ_apiKeys';
  static CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours in milliseconds

  /**
   * Get API keys from cache or fetch from server
   * @returns {Promise<Object>} API keys configuration
   */
  static async getApiKeys(forceRefresh = false) {
    try {
      // First, try to get from cache if not forcing refresh
      if (!forceRefresh) {
        const cachedKeys = await this.getCachedKeys();
        if (cachedKeys && this.isCacheValid(cachedKeys)) {
          return {
            success: true,
            data: cachedKeys,
            fromCache: true
          };
        }
      }

      // Cache expired or force refresh - fetch from server
      const token = await AsyncStorageService.getToken();
      
      if (!token) {
        throw new Error('Authentication required. Please login first.');
      }

      const response = await authAPIClient.request('/user/config/aiapikeys', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.success && response.data) {
        // Cache the keys with timestamp
        const keysWithTimestamp = {
          ...response.data,
          cached_at: response.data.cached_at || new Date().toISOString(),
          fetched_at: new Date().toISOString()
        };

        await this.cacheKeys(keysWithTimestamp);

        return {
          success: true,
          data: keysWithTimestamp,
          fromCache: false
        };
      }

      throw new Error(response.message || 'Failed to fetch API keys');

    } catch (error) {
      // Try to use cached keys as fallback even if expired
      const cachedKeys = await this.getCachedKeys();
      if (cachedKeys) {
        return {
          success: true,
          data: cachedKeys,
          fromCache: true,
          expired: true,
          error: error.message
        };
      }

      // No cache available - return error
      return {
        success: false,
        error: error.message || 'Failed to fetch API keys',
        data: null
      };
    }
  }

  /**
   * Get cached API keys from AsyncStorage
   * @returns {Promise<Object|null>} Cached keys or null
   */
  static async getCachedKeys() {
    try {
      const cachedData = await AsyncStorage.getItem(this.STORAGE_KEY);
      if (cachedData) {
        return JSON.parse(cachedData);
      }
      return null;
    } catch (error) {
      return null;
    }
  }

  /**
   * Cache API keys in AsyncStorage
   * @param {Object} keys - API keys to cache
   */
  static async cacheKeys(keys) {
    try {
      await AsyncStorage.setItem(this.STORAGE_KEY, JSON.stringify(keys));
    } catch (error) {
      // Silent fail
    }
  }

  /**
   * Check if cached keys are still valid
   * @param {Object} cachedKeys - Cached keys object
   * @returns {boolean} True if cache is valid
   */
  static isCacheValid(cachedKeys) {
    if (!cachedKeys.fetched_at) {
      return false;
    }

    const fetchedAt = new Date(cachedKeys.fetched_at);
    const now = new Date();
    const age = now.getTime() - fetchedAt.getTime();

    return age < this.CACHE_DURATION;
  }

  /**
   * Clear cached API keys
   */
  static async clearCache() {
    try {
      await AsyncStorage.removeItem(this.STORAGE_KEY);
    } catch (error) {
      // Silent fail
    }
  }

  /**
   * Get Vision API configuration
   * @returns {Promise<Object>} Vision API config (api_key, base_url)
   */
  static async getVisionConfig() {
    const result = await this.getApiKeys();
    
    if (!result.success || !result.data || !result.data.vision) {
      throw new Error('Vision API configuration not available');
    }

    return result.data.vision;
  }

  /**
   * Get AI API configuration (default provider)
   * @returns {Promise<Object>} AI API config (provider, api_key, base_url, model)
   */
  static async getAIConfig() {
    const result = await this.getApiKeys();
    
    if (!result.success || !result.data || !result.data.ai) {
      throw new Error('AI API configuration not available');
    }

    return result.data.ai;
  }

  /**
   * Ensure API keys are available (fetch if not cached)
   * Called when user first takes photo to generate quiz
   * @returns {Promise<Object>} API keys configuration
   */
  static async ensureApiKeysAvailable() {
    try {
      // Check if we have cached keys first
      const cachedKeys = await this.getCachedKeys();
      
      if (cachedKeys && this.isCacheValid(cachedKeys)) {
        return {
          success: true,
          data: cachedKeys,
          fromCache: true
        };
      }

      // No valid cache - fetch from server
      return await this.getApiKeys(true); // Force fetch

    } catch (error) {
      return {
        success: false,
        error: error.message,
        data: null
      };
    }
  }
}

export default ConfigService;

