import { API_CONFIG, authAPIClient, AuthAPIError } from '../config/api';
import { AuthService } from './AuthService';

class SubscriptionService {
  /**
   * Get all available subscription plans
   */
  async getPlans() {
    try {
      const response = await authAPIClient.request(
        API_CONFIG.SUBSCRIPTION.ENDPOINTS.GET_PLANS,
        {
          method: 'GET'
        }
      );

      if (response.success) {
        return {
          success: true,
          data: response.data
        };
      } else {
        throw new Error(response.message || 'Failed to fetch plans');
      }
    } catch (error) {
      console.error('SubscriptionService - Get plans error:', error);
      return {
        success: false,
        error: error.message || 'Failed to fetch subscription plans'
      };
    }
  }

  /**
   * Get current user subscription
   */
  async getCurrentSubscription() {
    try {
      const accessToken = await AuthService.getAccessToken();
      
      if (!accessToken) {
        throw new AuthAPIError('Authentication required', 401);
      }

      const response = await authAPIClient.request(
        API_CONFIG.SUBSCRIPTION.ENDPOINTS.GET_SUBSCRIPTION,
        {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${accessToken}`
          }
        }
      );

      if (response.success) {
        return {
          success: true,
          data: response.data
        };
      } else {
        throw new Error(response.message || 'Failed to fetch subscription');
      }
    } catch (error) {
      console.error('SubscriptionService - Get subscription error:', error);
      return {
        success: false,
        error: error.message || 'Failed to fetch subscription'
      };
    }
  }

  /**
   * Create Razorpay order for subscription purchase
   * @param {string} planId - Subscription plan ID
   */
  async createOrder(planId) {
    try {
      const accessToken = await AuthService.getAccessToken();
      
      if (!accessToken) {
        throw new AuthAPIError('Authentication required', 401);
      }

      const response = await authAPIClient.request(
        API_CONFIG.SUBSCRIPTION.ENDPOINTS.CREATE_ORDER,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ planId })
        }
      );

      if (response.success) {
        return {
          success: true,
          data: response.data
        };
      } else {
        throw new Error(response.message || 'Failed to create order');
      }
    } catch (error) {
      console.error('SubscriptionService - Create order error:', error);
      return {
        success: false,
        error: error.message || 'Failed to create subscription order'
      };
    }
  }

  /**
   * Verify payment and activate subscription
   * @param {object} paymentData - { orderId, paymentId, signature, planId }
   */
  async verifyPayment(paymentData) {
    try {
      const accessToken = await AuthService.getAccessToken();
      
      if (!accessToken) {
        throw new AuthAPIError('Authentication required', 401);
      }

      const response = await authAPIClient.request(
        API_CONFIG.SUBSCRIPTION.ENDPOINTS.VERIFY_PAYMENT,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(paymentData)
        }
      );

      if (response.success) {
        return {
          success: true,
          data: response.data,
          message: response.message
        };
      } else {
        throw new Error(response.message || 'Failed to verify payment');
      }
    } catch (error) {
      console.error('SubscriptionService - Verify payment error:', error);
      return {
        success: false,
        error: error.message || 'Failed to verify payment'
      };
    }
  }

  /**
   * Cancel current subscription
   */
  async cancelSubscription() {
    try {
      const accessToken = await AuthService.getAccessToken();
      
      if (!accessToken) {
        throw new AuthAPIError('Authentication required', 401);
      }

      const response = await authAPIClient.request(
        API_CONFIG.SUBSCRIPTION.ENDPOINTS.CANCEL_SUBSCRIPTION,
        {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${accessToken}`
          }
        }
      );

      if (response.success) {
        return {
          success: true,
          data: response.data,
          message: response.message
        };
      } else {
        throw new Error(response.message || 'Failed to cancel subscription');
      }
    } catch (error) {
      console.error('SubscriptionService - Cancel subscription error:', error);
      return {
        success: false,
        error: error.message || 'Failed to cancel subscription'
      };
    }
  }

  /**
   * Check if user has active subscription
   */
  async hasActiveSubscription() {
    try {
      const result = await this.getCurrentSubscription();
      if (result.success && result.data.subscription) {
        return result.data.subscription.isActive && result.data.subscription.type !== 'free';
      }
      return false;
    } catch (error) {
      console.error('SubscriptionService - Check active subscription error:', error);
      return false;
    }
  }

  /**
   * Format subscription data for display
   */
  formatSubscriptionData(subscription) {
    if (!subscription) {
      return {
        displayName: 'Free',
        isActive: false,
        isPremium: false
      };
    }

    const planNames = {
      free: 'Free',
      basic: 'Basic',
      premium: 'Premium',
      pro: 'Pro'
    };

    return {
      type: subscription.type,
      displayName: planNames[subscription.type] || subscription.type,
      isActive: subscription.isActive,
      isPremium: subscription.type !== 'free' && subscription.isActive,
      startDate: subscription.startDate,
      endDate: subscription.endDate,
      autoRenew: subscription.autoRenew
    };
  }
}

export default new SubscriptionService();

