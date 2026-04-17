/**
 * AppConfigService - Fetches app configuration from backend
 * Handles rewarded ad settings (cooldown, coins) and other app settings
 */

import { authAPIClient, API_CONFIG } from '../config/api';

class AppConfigService {
  constructor() {
    this.config = null;
    this.lastFetchTime = 0;
    this.cacheDuration = 0; // No cache - always fetch fresh data
  }

  /**
   * Fetch app configuration from backend
   */
  async fetchConfig(forceRefresh = false) {
    const now = Date.now();
    
    // Return cached config if still valid
    if (!forceRefresh && this.config && (now - this.lastFetchTime) < this.cacheDuration) {
      return this.config;
    }

    try {
      const baseURL = API_CONFIG.APP_CONFIG.BASE_URL;
      const endpoint = API_CONFIG.APP_CONFIG.ENDPOINTS.GET_APP_STATUS;
      const url = `${baseURL}${endpoint}`;

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();

      if (data.success && data.data) {
        this.config = data.data;
        this.lastFetchTime = now;
        return this.config;
      }

      // Return defaults if fetch fails
      return this.getDefaultConfig();
    } catch (error) {
      console.warn('[AppConfigService] Failed to fetch config, using defaults:', error);
      return this.getDefaultConfig();
    }
  }

  /**
   * Get default configuration
   */
  getDefaultConfig() {
    return {
      ads_enabled: true,
      rewarded_ad_cooldown_minutes: 30,
      rewarded_ad_coins: 10,
      daily_quiz_limit: 1,
      use_test_ads: false,
      banner_ad_id_test: 'ca-app-pub-3940256099942544/6300978111',
      banner_ad_id_android: '',
      banner_ad_id_ios: '',
      rewarded_ad_id_test: 'ca-app-pub-3940256099942544/5224354917',
      rewarded_ad_id_android: '',
      rewarded_ad_id_ios: '',
    };
  }

  /**
   * Check if ads are enabled in config only (ignores subscription)
   * Use this to check if ads feature is globally enabled/disabled
   */
  async areAdsEnabledInConfig() {
    const config = await this.fetchConfig();
    return config.ads_enabled !== false; // Default to true if not set
  }

  /**
   * Check if ads are enabled
   * Also checks if user has active subscription with adFreeExperience
   */
  async areAdsEnabled() {
    const config = await this.fetchConfig();
    const adsEnabledInConfig = config.ads_enabled !== false; // Default to true if not set
    
    if (!adsEnabledInConfig) {
      return false;
    }

    // Check if user has active subscription with adFreeExperience
    try {
      const subscriptionService = (await import('./SubscriptionService.js')).default;
      const subscriptionResult = await subscriptionService.getCurrentSubscription();
      
      if (subscriptionResult.success && subscriptionResult.data?.subscription) {
        const subscription = subscriptionResult.data.subscription;
        
        // If user has active subscription with adFreeExperience, disable ads
        if (subscription.isActive && subscription.adFreeExperience === true) {
          console.log('[AppConfigService] Ads disabled: User has active subscription with ad-free experience');
          return false;
        }
      }
    } catch (error) {
      // If subscription check fails, continue with config setting
      console.warn('[AppConfigService] Failed to check subscription for ad-free experience:', error);
    }

    return adsEnabledInConfig;
  }

  /**
   * Get rewarded ad cooldown in milliseconds
   */
  async getRewardedAdCooldownMs() {
    const config = await this.fetchConfig();
    const minutes = config.rewarded_ad_cooldown_minutes || 30;
    return minutes * 60 * 1000;
  }

  /**
   * Get rewarded ad coins amount
   */
  async getRewardedAdCoins() {
    const config = await this.fetchConfig();
    return config.rewarded_ad_coins || 10;
  }

  /**
   * Get daily quiz limit
   */
  async getDailyQuizLimit() {
    const config = await this.fetchConfig();
    return config.daily_quiz_limit || 1;
  }

  /**
   * Get whether to use test ads
   */
  async getUseTestAds() {
    const config = await this.fetchConfig();
    return config.use_test_ads || false;
  }

  /**
   * Get ad unit IDs from config
   */
  async getAdUnitIds() {
    const config = await this.fetchConfig();
    return {
      banner: {
        test: config.banner_ad_id_test || 'ca-app-pub-3940256099942544/6300978111',
        android: config.banner_ad_id_android || '',
        ios: config.banner_ad_id_ios || '',
      },
      rewarded: {
        test: config.rewarded_ad_id_test || 'ca-app-pub-3940256099942544/5224354917',
        android: config.rewarded_ad_id_android || '',
        ios: config.rewarded_ad_id_ios || '',
      },
      interstitial: {
        test: config.interstitial_ad_id_test || 'ca-app-pub-3940256099942544/1033173712',
        android: config.interstitial_ad_id_android || '',
        ios: config.interstitial_ad_id_ios || '',
      },
      rewarded_interstitial: {
        // Note: Rewarded interstitial needs its own ad unit type in AdMob
        // For testing, we can use rewarded ad test ID, but production needs separate ad unit
        // Note: Rewarded interstitial requires its own ad unit type in AdMob
        // No standard test ID - must create a test "Rewarded Interstitial" ad unit in AdMob
        test: 'ca-app-pub-3940256099942544/5354046379',
        android: config.rewarded_interstitial_ad_id_android || config.rewarded_ad_id_android || '',
        ios: config.rewarded_interstitial_ad_id_ios || config.rewarded_ad_id_ios || '',
      },
    };
  }

  /**
   * Clear cache (force refresh on next fetch)
   */
  clearCache() {
    this.config = null;
    this.lastFetchTime = 0;
  }
}

// Export singleton instance
const appConfigService = new AppConfigService();
export default appConfigService;

