import { API_CONFIG } from '../config/api';
import { AuthService } from './AuthService';

/**
 * QuizLimitService - Handles wallet-based quiz generation limit checking
 * Uses JWT authentication (requires user to be logged in)
 * Now checks wallet credits instead of universal daily limits
 */
class QuizLimitService {
  static BASE_URL = API_CONFIG.CONFIG.BASE_URL; // https://padhaq.com/api

  /**
   * Get JWT token from AuthService
   * @returns {Promise<string|null>}
   */
  static async getAuthToken() {
    try {
      const token = await AuthService.getAccessToken();
      return token;
    } catch (error) {
      console.error('Error getting auth token:', error);
      return null;
    }
  }

  /**
   * Check if user can generate more quizzes based on wallet credits
   * @returns {Promise<Object>} { canGenerate, availableCredits, dailyUsage, resetsAt }
   */
  static async checkLimit() {
    try {
      const token = await this.getAuthToken();
      
      if (!token) {
        console.error('❌ No auth token available');
        // Return error state - user must be logged in
        return {
          canGenerate: false,
          availableCredits: 0,
          creditsRequired: 1,
          error: 'Authentication required',
          resetsAt: new Date().toISOString()
        };
      }

      const url = `${this.BASE_URL}/user/quiz/check-limit`;
      console.log('📡 Checking quiz limit:', url);

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });

      console.log('📥 Response status:', response.status);

      const result = await response.json();
      console.log('📥 Response data:', JSON.stringify(result, null, 2));

      if (result.success && result.data) {
        console.log('✅ Limit check result:', {
          canGenerate: result.data.canGenerate,
          availableCredits: result.data.availableCredits,
          creditsRequired: result.data.creditsRequired,
          dailyUsage: result.data.dailyUsage
        });
        return result.data;
      }

      console.warn('⚠️ API returned unsuccessful, using fallback');
      // Fallback if API fails - allow generation
      return {
        canGenerate: true,
        availableCredits: 1,
        creditsRequired: 1,
        dailyUsage: { today: 0 },
        resetsAt: new Date().toISOString()
      };

    } catch (error) {
      console.error('❌ Check limit error:', error);
      
      // Fail gracefully - allow generation if check fails
      return {
        canGenerate: true,
        availableCredits: 1,
        creditsRequired: 1,
        dailyUsage: { today: 0 },
        resetsAt: new Date().toISOString()
      };
    }
  }

  /**
   * Track quiz generation on server
   * @param {Object} quizData - { type, subject, topic, questionCount }
   * @returns {Promise<Object>}
   */
  static async trackGeneration(quizData = {}) {
    try {
      const token = await this.getAuthToken();
      
      if (!token) {
        console.error('❌ No auth token available for tracking');
        return {
          success: false,
          error: 'Authentication required'
        };
      }

      console.log('📊 Tracking quiz generation');
      console.log('📊 Quiz data:', quizData);

      const url = `${this.BASE_URL}/user/quiz/track-generation`;
      console.log('📡 API URL:', url);

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ quizData }),
      });

      console.log('📥 Track response status:', response.status);

      const result = await response.json();
      console.log('📥 Track response data:', JSON.stringify(result, null, 2));

      if (result.success) {
        console.log('✅ Quiz generation tracked successfully');
        return {
          success: true,
          data: result.data
        };
      }

      console.warn('⚠️ Track generation failed:', result.error || result.message);
      return {
        success: false,
        error: result.error || result.message || 'Failed to track generation'
      };

    } catch (error) {
      console.error('❌ Track generation error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Check and track in one call (convenience method)
   * Use this before quiz generation
   */
  static async checkAndPrepare() {
    const limitCheck = await this.checkLimit();
    return limitCheck;
  }

  /**
   * Complete workflow: check limit, then track if allowed
   * @param {Object} quizData - Quiz metadata
   * @returns {Promise<Object>} { allowed, message, limitInfo }
   */
  static async validateAndTrack(quizData = {}) {
    try {
      // First check if generation is allowed
      const limitCheck = await this.checkLimit();

      if (!limitCheck.canGenerate) {
        return {
          allowed: false,
          message: `No quiz credits available. You have ${limitCheck.availableCredits} credits remaining.`,
          limitInfo: limitCheck
        };
      }

      // Track the generation
      const trackResult = await this.trackGeneration(quizData);

      if (!trackResult.success) {
        // Tracking failed but limit was ok - allow generation anyway
        return {
          allowed: true,
          message: 'Quiz generation allowed',
          limitInfo: limitCheck,
          trackingError: trackResult.error
        };
      }

      return {
        allowed: true,
        message: 'Quiz generation allowed and tracked',
        limitInfo: trackResult.data
      };

    } catch (error) {
      // Fail gracefully - allow generation
      return {
        allowed: true,
        message: 'Quiz generation allowed (fallback)',
        limitInfo: {
          canGenerate: true,
          availableCredits: 1,
          creditsRequired: 1,
          dailyUsage: { today: 0 }
        },
        error: error.message
      };
    }
  }
}

export default QuizLimitService;
