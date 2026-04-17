/**
 * InterstitialAdManager - Singleton Manager for Interstitial Ads
 * Shows full-screen ads at natural break points
 * 
 * Features:
 * - Single ad instance (no duplicates)
 * - Automatic loading and reloading
 * - AppState handling (foreground/background)
 * - Reward callback support for rewarded interstitials
 */

import { InterstitialAd, AdEventType, RewardedInterstitialAd, RewardedAdEventType } from 'react-native-google-mobile-ads';
import { AppState } from 'react-native';
import adsService from '../services/AdsService';
import appConfigService from '../services/AppConfigService';

class InterstitialAdManager {
  static instance = null;

  static getInstance() {
    if (!InterstitialAdManager.instance) {
      InterstitialAdManager.instance = new InterstitialAdManager();
    }
    return InterstitialAdManager.instance;
  }

  constructor() {
    this.ad = null;
    this.rewardedAd = null;
    this.state = {
      loaded: false,
      loading: false,
      rewardedLoaded: false,
      rewardedLoading: false,
      error: null,
    };

    this.subscribers = new Set();
    this.rewardCallbacks = new Set();
    this.closeCallbacks = new Set();
    this.unsubscribers = [];

    // AppState listener for foreground/background handling
    this.appStateSubscription = AppState.addEventListener('change', this.handleAppState);
    
    // Load ads on initialization
    this.load();
    this.loadRewarded();
  }

  handleAppState = (nextAppState) => {
    if (nextAppState === 'active') {
      // Reload ads when app comes to foreground
      if (!this.state.loading && !this.state.loaded) {
        this.load();
      }
      if (!this.state.rewardedLoading && !this.state.rewardedLoaded) {
        this.loadRewarded();
      }
    }
  };

  subscribe(callback) {
    this.subscribers.add(callback);
    // Immediately call with current state
    callback(this.state);
    
    return () => {
      this.subscribers.delete(callback);
    };
  }

  notify() {
    this.subscribers.forEach(callback => {
      try {
        callback(this.state);
      } catch (error) {
        console.error('[InterstitialAdManager] Error in subscriber callback:', error);
      }
    });
  }

  onRewardEarned(callback) {
    this.rewardCallbacks.add(callback);
    
    return () => {
      this.rewardCallbacks.delete(callback);
    };
  }

  onAdClosed(callback) {
    if (callback) {
      this.closeCallbacks.add(callback);
      return () => {
        this.closeCallbacks.delete(callback);
      };
    } else {
      // Internal method to notify all close callbacks
      this.closeCallbacks.forEach(cb => {
        try {
          cb();
        } catch (error) {
          console.error('[InterstitialAdManager] Error in close callback:', error);
        }
      });
    }
  }

  /**
   * Load regular interstitial ad
   */
  async load() {
    // Check if ads are enabled
    const adsEnabled = await appConfigService.areAdsEnabled();
    if (!adsEnabled) {
      console.log('[InterstitialAdManager] Ads are disabled, skipping load');
      return;
    }

    if (this.state.loading || this.state.loaded) {
      return;
    }

    this.state.loading = true;
    this.state.error = null;
    this.notify();

    try {
      const useTestAds = await appConfigService.getUseTestAds();
      const unitId = await adsService.getInterstitialAdUnitId(useTestAds);

      console.log('[InterstitialAdManager] Loading interstitial ad:', unitId);

      this.ad = InterstitialAd.createForAdRequest(unitId, {
        requestNonPersonalizedAdsOnly: false,
      });

      // Store unsubscribe functions
      this.unsubscribers.push(
        this.ad.addAdEventListener(AdEventType.LOADED, () => {
          console.log('[InterstitialAdManager] ✅ Interstitial ad loaded');
          this.state.loaded = true;
          this.state.loading = false;
          this.state.error = null;
          this.notify();
        }),

        this.ad.addAdEventListener(AdEventType.CLOSED, () => {
          console.log('[InterstitialAdManager] Interstitial ad closed, reloading...');
          this.state.loaded = false;
          this.notify();
          // Notify all close callbacks
          this.onAdClosed();
          // Reload after a delay
          setTimeout(() => {
            if (!this.state.loading) {
              this.load();
            }
          }, 2000);
        }),

        this.ad.addAdEventListener(AdEventType.ERROR, (error) => {
          console.error('[InterstitialAdManager] ❌ Interstitial ad error:', error);
          this.state.loading = false;
          this.state.error = error.message || 'Failed to load interstitial ad';
          this.notify();
        })
      );

      // Start loading
      await this.ad.load();
    } catch (error) {
      console.error('[InterstitialAdManager] Error loading interstitial ad:', error);
      this.state.loading = false;
      this.state.error = error.message || 'Failed to load interstitial ad';
      this.notify();
    }
  }

  /**
   * Load rewarded interstitial ad
   */
  async loadRewarded() {
    // Check if ads are enabled
    const adsEnabled = await appConfigService.areAdsEnabled();
    if (!adsEnabled) {
      console.log('[InterstitialAdManager] Ads are disabled, skipping rewarded interstitial load');
      return;
    }

    if (this.state.rewardedLoading || this.state.rewardedLoaded) {
      return;
    }

    this.state.rewardedLoading = true;
    this.state.error = null;
    this.notify();

    try {
      const useTestAds = await appConfigService.getUseTestAds();
      const unitId = await adsService.getRewardedInterstitialAdUnitId(useTestAds);

      // Skip loading if no ad unit ID is configured (empty string)
      // Rewarded interstitial requires its own ad unit type in AdMob - no fallback test ID
      if (!unitId || unitId.trim() === '') {
        console.log('[InterstitialAdManager] No rewarded interstitial ad unit ID configured. Please create a Rewarded Interstitial ad unit in AdMob and configure it in Admin → Configs → Ads.');
        this.state.rewardedLoading = false;
        this.notify();
        return;
      }

      console.log('[InterstitialAdManager] Loading rewarded interstitial ad:', unitId);

      this.rewardedAd = RewardedInterstitialAd.createForAdRequest(unitId, {
        requestNonPersonalizedAdsOnly: false,
      });

      // Store unsubscribe functions
      // Note: RewardedInterstitialAd uses RewardedAdEventType, not AdEventType
      this.unsubscribers.push(
        this.rewardedAd.addAdEventListener(RewardedAdEventType.LOADED, () => {
          console.log('[InterstitialAdManager] ✅ Rewarded interstitial ad loaded');
          this.state.rewardedLoaded = true;
          this.state.rewardedLoading = false;
          this.state.error = null;
          this.notify();
        }),

        this.rewardedAd.addAdEventListener(RewardedAdEventType.EARNED_REWARD, async (reward) => {
          console.log('[InterstitialAdManager] 🎉 Reward earned from interstitial:', reward);
          
          // Get configured coins amount from app config
          let configuredCoins = 1;
          try {
            configuredCoins = await appConfigService.getRewardedAdCoins();
            console.log('[InterstitialAdManager] Using configured coins amount:', configuredCoins);
          } catch (error) {
            console.warn('[InterstitialAdManager] Failed to get configured coins, using default:', error);
          }
          
          // Trigger all reward callbacks
          this.rewardCallbacks.forEach(callback => {
            try {
              callback(configuredCoins);
            } catch (error) {
              console.error('[InterstitialAdManager] Error in reward callback:', error);
            }
          });
        }),

        this.rewardedAd.addAdEventListener(AdEventType.CLOSED, () => {
          console.log('[InterstitialAdManager] Rewarded interstitial ad closed, reloading...');
          this.state.rewardedLoaded = false;
          this.notify();
          // Emit a close event so components can react to it
          this.onAdClosed();
          // Reload after a delay
          setTimeout(() => {
            if (!this.state.rewardedLoading) {
              this.loadRewarded();
            }
          }, 2000);
        }),

        this.rewardedAd.addAdEventListener(AdEventType.ERROR, (error) => {
          console.error('[InterstitialAdManager] ❌ Rewarded interstitial ad error:', error);
          this.state.rewardedLoading = false;
          this.state.error = error.message || 'Failed to load rewarded interstitial ad';
          this.notify();
        })
      );

      // Start loading
      await this.rewardedAd.load();
    } catch (error) {
      console.error('[InterstitialAdManager] Error loading rewarded interstitial ad:', error);
      this.state.rewardedLoading = false;
      this.state.error = error.message || 'Failed to load rewarded interstitial ad';
      this.notify();
    }
  }

  /**
   * Show regular interstitial ad
   * @returns {Promise<boolean>} Success status
   */
  async show() {
    if (!this.state.loaded || !this.ad) {
      console.log('[InterstitialAdManager] Interstitial ad not ready');
      return false;
    }

    try {
      await this.ad.show();
      return true;
    } catch (error) {
      console.error('[InterstitialAdManager] Error showing interstitial ad:', error);
      return false;
    }
  }

  /**
   * Show rewarded interstitial ad
   * @returns {Promise<boolean>} Success status
   */
  async showRewarded() {
    if (!this.state.rewardedLoaded || !this.rewardedAd) {
      console.log('[InterstitialAdManager] Rewarded interstitial ad not ready');
      return false;
    }

    try {
      await this.rewardedAd.show();
      return true;
    } catch (error) {
      console.error('[InterstitialAdManager] Error showing rewarded interstitial ad:', error);
      return false;
    }
  }

  /**
   * Check if regular interstitial ad is ready
   */
  isReady() {
    return this.state.loaded;
  }

  /**
   * Check if rewarded interstitial ad is ready
   */
  isRewardedReady() {
    return this.state.rewardedLoaded;
  }

  /**
   * Cleanup
   */
  destroy() {
    if (this.appStateSubscription) {
      this.appStateSubscription.remove();
    }
    this.unsubscribers.forEach(unsub => unsub());
    this.unsubscribers = [];
    this.subscribers.clear();
    this.rewardCallbacks.clear();
    this.closeCallbacks.clear();
  }
}

export default InterstitialAdManager;

