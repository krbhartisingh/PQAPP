/**
 * AdRewardService - Handles rewarding users for watching ads
 * Manages API calls to credit coins after ad completion
 */

import { authAPIClient, API_CONFIG, AuthAPIError } from '../config/api';
import { AuthService } from './AuthService';

class AdRewardService {
  /**
   * Reward user with coins after watching a rewarded ad
   * @param {number} coins - Amount of coins to reward (default: 10)
   * @param {Object} metadata - Additional metadata about the ad
   * @returns {Promise<Object>} Result of the reward operation
   */
  async rewardCoinsForAd(coins = 10, metadata = {}) {
    try {
      const token = await AuthService.getAccessToken();
      
      if (!token) {
        throw new AuthAPIError('Authentication required', 401);
      }

      // Call API to create transaction and update wallet
      const response = await authAPIClient.request(
        API_CONFIG.WALLET.ENDPOINTS.EARN_FROM_AD,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            coins,
            type: 'video_watch',
            clientTime: Date.now(), // For fraud prevention (timestamp validation)
            metadata: {
              ...metadata,
              source: 'rewarded_ad',
              timestamp: new Date().toISOString(),
            },
          }),
        }
      );

      if (response.success) {
        return {
          success: true,
          data: response.data,
          message: response.message || `You earned ${coins} coins!`,
        };
      }

      // Check for specific error types
      const errorMessage = response.message || 'Failed to reward coins';
      let errorType = 'GENERIC';
      
      if (errorMessage.includes('wait') && errorMessage.includes('minute')) {
        errorType = 'COOLDOWN_ACTIVE';
      } else if (errorMessage.includes('Duplicate')) {
        errorType = 'DUPLICATE_REQUEST';
      }

      return {
        success: false,
        message: errorMessage,
        error: errorType,
      };
    } catch (error) {
      console.error('[AdRewardService] Error rewarding coins:', error);
      
      // Check if the endpoint doesn't exist (404) or server is unavailable
      const status = error.status;
      const errorMessage = error.message || '';
      
      // Check for 404 or endpoint not found scenarios
      // The API client returns "Server is temporarily unavailable" for 404s that return HTML
      if (
        status === 404 || 
        (status >= 500 && status < 600) || // Server errors might also indicate endpoint doesn't exist
        errorMessage.includes('not found') ||
        errorMessage.includes('Service not found') ||
        errorMessage.includes('temporarily unavailable') ||
        errorMessage.includes('No response from server')
      ) {
        console.warn('[AdRewardService] Earn from ad endpoint not found or unavailable. Status:', status);
        // Return a user-friendly message
        return {
          success: false,
          message: 'Reward feature is being set up. Your coins will be credited shortly.',
          error: 'ENDPOINT_NOT_FOUND',
          status: status || 404,
        };
      }

      // Check for cooldown errors in the error message
      if (errorMessage.includes('wait') && errorMessage.includes('minute')) {
        return {
          success: false,
          message: errorMessage,
          error: 'COOLDOWN_ACTIVE',
          status: status || 429,
        };
      }

      // Handle other errors (network, auth, etc.)
      return {
        success: false,
        message: errorMessage || 'Failed to reward coins. Please try again later.',
        error: 'GENERIC',
        status: status,
      };
    }
  }

  /**
   * Alternative: Create transaction directly via admin API (if available)
   * This is a fallback method
   */
  async createVideoWatchTransaction(coins = 10) {
    try {
      const token = await AuthService.getAccessToken();
      
      if (!token) {
        throw new AuthAPIError('Authentication required', 401);
      }

      // This would require an admin endpoint or user endpoint
      // For now, we'll use the earn-from-ad endpoint
      return await this.rewardCoinsForAd(coins);
    } catch (error) {
      console.error('[AdRewardService] Error creating transaction:', error);
      return {
        success: false,
        message: error.message || 'Failed to create transaction',
      };
    }
  }
}

// Export singleton instance
const adRewardService = new AdRewardService();
export default adRewardService;

