import { authAPIClient, API_CONFIG, AuthAPIError } from '../config/api';
import { AuthService } from './AuthService';

class WalletService {
  /**
   * Get user's wallet information with recent transactions
   */
  async getWallet() {
    try {
      const token = await AuthService.getAccessToken();
      
      if (!token) {
        throw new AuthAPIError('Authentication required', 401);
      }

      const response = await authAPIClient.request(API_CONFIG.WALLET.ENDPOINTS.GET_WALLET, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      
      if (response.success) {
        return {
          success: true,
          data: response.data.wallet
        };
      }
      
      return {
        success: false,
        message: response.message || 'Failed to fetch wallet'
      };
    } catch (error) {
      console.error('Get wallet error:', error);
      return {
        success: false,
        message: error.message || 'Failed to fetch wallet information',
        error
      };
    }
  }

  /**
   * Get user's transaction history with pagination and filters
   */
  async getTransactions(params = {}) {
    try {
      const token = await AuthService.getAccessToken();
      
      if (!token) {
        throw new AuthAPIError('Authentication required', 401);
      }

      const {
        page = 1,
        limit = 20,
        type = 'all',
        direction = 'all',
        status = 'all',
        dateRange = '30d',
        sortBy = 'createdAt',
        sortOrder = 'desc'
      } = params;

      const queryParams = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        type,
        direction,
        status,
        dateRange,
        sortBy,
        sortOrder
      });

      const response = await authAPIClient.request(
        `${API_CONFIG.WALLET.ENDPOINTS.GET_TRANSACTIONS}?${queryParams}`,
        {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        }
      );
      
      if (response.success) {
        return {
          success: true,
          data: response.data
        };
      }
      
      return {
        success: false,
        message: response.message || 'Failed to fetch transactions'
      };
    } catch (error) {
      console.error('Get transactions error:', error);
      return {
        success: false,
        message: error.message || 'Failed to fetch transaction history',
        error
      };
    }
  }

  /**
   * Get wallet balance summary
   */
  async getBalance() {
    try {
      const walletResponse = await this.getWallet();
      
      if (walletResponse.success) {
        const wallet = walletResponse.data;
        return {
          success: true,
          data: {
            coins: wallet.coins || 0,
            quizCredits: wallet.quizGenerationCredits || 0,
            total: (wallet.coins || 0) + (wallet.quizGenerationCredits || 0)
          }
        };
      }
      
      return walletResponse;
    } catch (error) {
      console.error('Get balance error:', error);
      return {
        success: false,
        message: 'Failed to fetch balance',
        error
      };
    }
  }

  /**
   * Format transaction for display
   */
  formatTransaction(transaction) {
    const typeLabels = {
      quiz_reward: 'Quiz Reward',
      video_watch: 'Video Watched',
      referral_bonus: 'Referral Bonus',
      daily_bonus: 'Daily Bonus',
      spin_wheel: 'Spin Wheel',
      social_share: 'Social Share',
      quiz_generation: 'Quiz Generated',
      coin_to_quiz_credit: 'Coins Converted',
      withdrawal: 'Withdrawal',
      purchase: 'Purchase',
      subscription_purchase: 'Subscription Purchase',
      subscription_cancelled: 'Subscription Cancelled',
      subscription_renewal: 'Subscription Renewed',
      admin_adjustment: 'Admin Adjustment',
      refund: 'Refund'
    };

    const typeIcons = {
      quiz_reward: 'emoji-events',
      video_watch: 'play-circle',
      referral_bonus: 'people',
      daily_bonus: 'card-giftcard',
      spin_wheel: 'casino',
      social_share: 'share',
      quiz_generation: 'quiz',
      coin_to_quiz_credit: 'swap-horiz',
      withdrawal: 'account-balance-wallet',
      purchase: 'shopping-cart',
      subscription_purchase: 'workspace-premium',
      subscription_cancelled: 'cancel',
      subscription_renewal: 'autorenew',
      admin_adjustment: 'admin-panel-settings',
      refund: 'replay'
    };

    const typeColors = {
      quiz_reward: '#4CAF50',
      video_watch: '#FF9800',
      referral_bonus: '#2196F3',
      daily_bonus: '#9C27B0',
      spin_wheel: '#E91E63',
      social_share: '#00BCD4',
      quiz_generation: '#FFE66D',
      coin_to_quiz_credit: '#3F51B5',
      withdrawal: '#FF6B6B',
      purchase: '#F44336',
      admin_adjustment: '#607D8B',
      refund: '#4ECDC4'
    };

    return {
      id: transaction.id,
      title: typeLabels[transaction.type] || transaction.type,
      description: transaction.description,
      amount: transaction.amount,
      direction: transaction.direction,
      icon: typeIcons[transaction.type] || 'receipt',
      color: typeColors[transaction.type] || '#666',
      date: transaction.createdAt,
      status: transaction.status,
      isCredit: transaction.direction === 'credit'
    };
  }

  /**
   * Get relative time string
   */
  getRelativeTime(date) {
    const now = new Date();
    const transactionDate = new Date(date);
    const diffMs = now - transactionDate;
    const diffSecs = Math.floor(diffMs / 1000);
    const diffMins = Math.floor(diffSecs / 60);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffSecs < 60) return 'Just now';
    if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    if (diffDays < 30) {
      const weeks = Math.floor(diffDays / 7);
      return `${weeks} week${weeks > 1 ? 's' : ''} ago`;
    }
    if (diffDays < 365) {
      const months = Math.floor(diffDays / 30);
      return `${months} month${months > 1 ? 's' : ''} ago`;
    }
    const years = Math.floor(diffDays / 365);
    return `${years} year${years > 1 ? 's' : ''} ago`;
  }

  /**
   * Check cooldown status for watching ads
   * @returns {Promise<Object>} Cooldown status information
   */
  async checkCooldown() {
    try {
      const token = await AuthService.getAccessToken();
      
      if (!token) {
        throw new AuthAPIError('Authentication required', 401);
      }

      const response = await authAPIClient.request(
        API_CONFIG.WALLET.ENDPOINTS.CHECK_COOLDOWN,
        {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        }
      );
      
      if (response.success) {
        return {
          success: true,
          data: response.data
        };
      }
      
      return {
        success: false,
        message: response.message || 'Failed to check cooldown status'
      };
    } catch (error) {
      console.error('Check cooldown error:', error);
      return {
        success: false,
        message: error.message || 'Failed to check cooldown status',
        error
      };
    }
  }

  /**
   * Get conversion rate info
   */
  async getConversionInfo() {
    try {
      const accessToken = await AuthService.getAccessToken();
      
      if (!accessToken) {
        throw new AuthAPIError('Authentication required', 401);
      }
      
      const response = await authAPIClient.request(
        API_CONFIG.WALLET.ENDPOINTS.CONVERT,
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
        throw new Error(response.message || 'Failed to get conversion info');
      }
    } catch (error) {
      console.error('WalletService - Get conversion info error:', error);
      return {
        success: false,
        error: error.message || 'Failed to get conversion info'
      };
    }
  }

  /**
   * Convert coins to quiz credits
   * @param {number} coins - Amount of coins to convert
   */
  async convertCoinsToQuizCredits(coins) {
    try {
      const accessToken = await AuthService.getAccessToken();
      
      if (!accessToken) {
        throw new AuthAPIError('Authentication required', 401);
      }
      
      const response = await authAPIClient.request(
        API_CONFIG.WALLET.ENDPOINTS.CONVERT,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ coins })
        }
      );

      if (response.success) {
        return {
          success: true,
          data: response.data,
          message: response.message
        };
      } else {
        throw new Error(response.message || 'Failed to convert coins');
      }
    } catch (error) {
      console.error('WalletService - Convert coins error:', error);
      return {
        success: false,
        error: error.response?.data?.message || error.message || 'Failed to convert coins'
      };
    }
  }
}

export default new WalletService();

