/**
 * AdsService - Manages Google Mobile Ads integration
 * Handles ad initialization, configuration, and ad unit management
 */

import mobileAds from 'react-native-google-mobile-ads';
import appConfigService from './AppConfigService';

class AdsService {
  constructor() {
    this.isInitialized = false;
    this.adUnitIds = null; // Will be loaded from backend
    this.adUnitIdsLoaded = false;
  }

  /**
   * Load ad unit IDs from backend config
   */
  async loadAdUnitIds() {
    if (this.adUnitIdsLoaded && this.adUnitIds) {
      return this.adUnitIds;
    }

    try {
      const adUnitIds = await appConfigService.getAdUnitIds();
      this.adUnitIds = adUnitIds;
      this.adUnitIdsLoaded = true;
      console.log('[AdsService] Ad unit IDs loaded from backend:', adUnitIds);
      return adUnitIds;
    } catch (error) {
      console.warn('[AdsService] Failed to load ad unit IDs, using defaults:', error);
      // Fallback to default test IDs
      this.adUnitIds = {
        banner: {
          test: 'ca-app-pub-3940256099942544/6300978111',
          android: '',
          ios: '',
        },
        interstitial: {
          test: 'ca-app-pub-3940256099942544/1033173712',
          android: '',
          ios: '',
        },
        rewarded: {
          test: 'ca-app-pub-3940256099942544/5224354917',
          android: '',
          ios: '',
        },
        rewarded_interstitial: {
          // Note: Rewarded interstitial needs its own ad unit type in AdMob
          // No fallback test ID - must be configured in admin panel
          test: '',
          android: '',
          ios: '',
        },
      };
      this.adUnitIdsLoaded = true;
      return this.adUnitIds;
    }
  }

  /**
   * Initialize Google Mobile Ads SDK
   * Should be called once at app startup
   * Only initializes if ads are enabled in config
   */
  async initialize() {
    if (this.isInitialized) {
      return { success: true, message: 'Ads already initialized' };
    }

    // Check if ads are enabled before initializing
    const adsEnabled = await appConfigService.areAdsEnabled();
    if (!adsEnabled) {
      console.log('[AdsService] Ads are disabled in config, skipping initialization');
      return { success: false, error: 'Ads are disabled', adsEnabled: false };
    }

    // Load ad unit IDs from backend before initializing
    await this.loadAdUnitIds();

    try {
      await mobileAds().initialize();
      this.isInitialized = true;
      console.log('[AdsService] Google Mobile Ads initialized successfully');
      return { success: true, message: 'Ads initialized successfully' };
    } catch (error) {
      console.error('[AdsService] Failed to initialize ads:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Get the appropriate ad unit ID based on platform and environment
   * @param {string} adType - Type of ad (banner, interstitial, rewarded)
   * @param {boolean} useTestAds - Whether to use test ads (null = from admin config)
   * @returns {Promise<string>} Ad unit ID
   */
  async getAdUnitId(adType = 'banner', useTestAds = null) {
    // Ensure ad unit IDs are loaded
    if (!this.adUnitIdsLoaded || !this.adUnitIds) {
      await this.loadAdUnitIds();
    }

    // If useTestAds not specified, get from admin config
    if (useTestAds === null) {
      try {
        useTestAds = await appConfigService.getUseTestAds();
      } catch (error) {
        console.warn('[AdsService] Failed to get use_test_ads config, defaulting to false (production):', error);
        useTestAds = false; // Default to production ads if config fails
      }
    }

    if (useTestAds) {
      return this.adUnitIds[adType]?.test || this.adUnitIds.banner.test;
    }

    const platform = require('react-native').Platform.OS;
    const platformId = platform === 'ios' ? 'ios' : 'android';
    const adUnitId = this.adUnitIds[adType]?.[platformId];

    if (!adUnitId) {
      console.warn(
        `[AdsService] No ${adType} ad unit ID configured for ${platform}, using test ad`
      );
      return this.adUnitIds[adType]?.test || this.adUnitIds.banner.test;
    }

    return adUnitId;
  }

  /**
   * Set custom ad unit IDs (for backward compatibility)
   * @param {Object} adUnitIds - Object containing ad unit IDs
   * @deprecated Use backend config instead. This method is kept for backward compatibility.
   */
  setAdUnitIds(adUnitIds) {
    if (!this.adUnitIds) {
      this.adUnitIds = {};
    }
    this.adUnitIds = {
      ...this.adUnitIds,
      ...adUnitIds,
    };
    this.adUnitIdsLoaded = true;
  }

  /**
   * Check if ads are enabled (can be used for feature flags)
   * @returns {Promise<boolean>}
   */
  async areAdsEnabled() {
    return await appConfigService.areAdsEnabled();
  }

  /**
   * Get initialization status
   * @returns {boolean}
   */
  get initializationStatus() {
    return this.isInitialized;
  }

  /**
   * Get banner ad unit ID
   * @param {boolean} useTestAds - Whether to use test ads (null = from config)
   * @returns {Promise<string>}
   */
  async getBannerAdUnitId(useTestAds = null) {
    return await this.getAdUnitId('banner', useTestAds);
  }

  /**
   * Get interstitial ad unit ID
   * @param {boolean} useTestAds - Whether to use test ads (null = from config)
   * @returns {Promise<string>}
   */
  async getInterstitialAdUnitId(useTestAds = null) {
    return await this.getAdUnitId('interstitial', useTestAds);
  }

  /**
   * Get rewarded ad unit ID
   * @param {boolean} useTestAds - Whether to use test ads (null = from config)
   * @returns {Promise<string>}
   */
  async getRewardedAdUnitId(useTestAds = null) {
    return await this.getAdUnitId('rewarded', useTestAds);
  }

  /**
   * Get rewarded interstitial ad unit ID
   * @param {boolean} useTestAds - Whether to use test ads (null = from config)
   * @returns {Promise<string>}
   */
  async getRewardedInterstitialAdUnitId(useTestAds = null) {
    return await this.getAdUnitId('rewarded_interstitial', useTestAds);
  }

  /**
   * Refresh ad unit IDs from backend (useful when config changes)
   */
  async refreshAdUnitIds() {
    this.adUnitIdsLoaded = false;
    return await this.loadAdUnitIds();
  }
}

// Export singleton instance
const adsService = new AdsService();
export default adsService;

