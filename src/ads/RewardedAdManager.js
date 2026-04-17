/**
 * RewardedAdManager - Singleton Manager for Rewarded Ads
 * Production-grade architecture following Duolingo/FinTech patterns
 * 
 * Features:
 * - Single ad instance (no duplicates)
 * - AppState handling (foreground/background)
 * - Cooldown protection (anti-spam)
 * - 5-minute alert for persistent failures
 * - Subscriber pattern for UI updates
 */

import { RewardedAd, RewardedAdEventType, AdEventType } from 'react-native-google-mobile-ads';
import { AppState } from 'react-native';
import adsService from '../services/AdsService';
import appConfigService from '../services/AppConfigService';
import WalletService from '../services/WalletService';

class RewardedAdManager {
  static instance = null;

  static getInstance() {
    if (!RewardedAdManager.instance) {
      RewardedAdManager.instance = new RewardedAdManager();
    }
    return RewardedAdManager.instance;
  }

  constructor() {
    this.ad = null;
    this.state = {
      loaded: false,
      loading: false,
      lastRewardAt: 0,
      lastLoadAt: 0,
      error: null,
    };

    this.subscribers = new Set();
    this.rewardCallbacks = new Set(); // Store reward callbacks
    this.unsubscribers = [];

    // AppState listener for foreground/background handling
    this.appStateSubscription = AppState.addEventListener('change', this.handleAppState);
    
    // Load lastRewardAt from backend on initialization
    this.loadLastRewardAt();
  }

  /**
   * Load last reward timestamp from backend
   */
  async loadLastRewardAt() {
    try {
      const walletResponse = await WalletService.getWallet();
      if (walletResponse.success && walletResponse.data?.lastRewardAt) {
        const lastRewardAt = walletResponse.data.lastRewardAt;
        if (lastRewardAt > 0) {
          this.state.lastRewardAt = lastRewardAt;
          console.log('[RewardedAdManager] Loaded lastRewardAt from backend:', new Date(lastRewardAt).toISOString());
          this.notify();
        }
      }
    } catch (error) {
      console.warn('[RewardedAdManager] Failed to load lastRewardAt from backend:', error);
      // Continue with default (0) if fetch fails
    }
  }

  /**
   * Update lastRewardAt from external source (e.g., wallet data)
   * @param {number} timestamp - Timestamp in milliseconds
   */
  setLastRewardAt(timestamp) {
    if (timestamp && timestamp > 0) {
      this.state.lastRewardAt = timestamp;
      this.notify();
    }
  }

  handleAppState = (nextAppState) => {
    // When app comes to foreground, reload ad if needed
    if (nextAppState === 'active' && !this.state.loaded && !this.state.loading) {
      console.log('[RewardedAdManager] App foregrounded, reloading ad...');
      this.load();
    }
  };

  /**
   * Notify all subscribers of state changes
   */
  notify() {
    this.subscribers.forEach(fn => {
      try {
        fn(this.state);
      } catch (error) {
        console.warn('[RewardedAdManager] Error notifying subscriber:', error);
      }
    });
  }

  /**
   * Subscribe to state changes
   * @param {Function} fn - Callback function
   * @returns {Function} Unsubscribe function
   */
  subscribe(fn) {
    this.subscribers.add(fn);
    // Immediately notify with current state
    fn(this.state);
    return () => this.subscribers.delete(fn);
  }

  /**
   * Register a callback for when reward is earned
   * @param {Function} callback - Callback function that receives coinsEarned
   * @returns {Function} Unregister function
   */
  onRewardEarned(callback) {
    this.rewardCallbacks.add(callback);
    return () => this.rewardCallbacks.delete(callback);
  }

  /**
   * Check if ad can be loaded (prevent parallel loads)
   */
  canLoad() {
    return !this.state.loading;
  }

  /**
   * Check if user can show reward (cooldown protection)
   * @param {number} cooldownMs - Cooldown in milliseconds (default: 30 minutes)
   */
  canShowReward(cooldownMs = 30 * 60 * 1000) {
    if (!this.state.loaded) {
      return false;
    }
    // If lastRewardAt is 0, user has never earned a reward - allow showing
    if (this.state.lastRewardAt === 0) {
      return true;
    }
    const now = Date.now();
    const timeSinceLastReward = now - this.state.lastRewardAt;
    return timeSinceLastReward >= cooldownMs;
  }

  /**
   * Load rewarded ad
   */
  async load() {
    // Check if ads are enabled before loading
    const adsEnabled = await appConfigService.areAdsEnabled();
    // if (!adsEnabled || adsEnabled) {
    //   console.log('[RewardedAdManager] Ads are disabled, skipping load');
    //   this.state.loaded = false;
    //   this.state.loading = false;
    //   this.state.error = 'Ads are disabled';
    //   this.notify();
    //   return;
    // }

    if (!this.canLoad()) {
      console.log('[RewardedAdManager] Already loading, skipping...');
      return;
    }

    const now = Date.now();
    this.state.loading = true;
    this.state.loaded = false;
    this.state.error = null;
    this.state.lastLoadAt = now;
    this.notify();

    // Clean up previous ad instance
    this.cleanup();

    const unitId = await adsService.getRewardedAdUnitId();
    console.log('[RewardedAdManager] Loading ad with unit ID:', unitId);
    
    const ad = RewardedAd.createForAdRequest(unitId, {
      requestNonPersonalizedAdsOnly: false,
    });

    // Store unsubscribe functions - NEVER use removeAllListeners()
    this.unsubscribers.push(
      ad.addAdEventListener(RewardedAdEventType.LOADED, () => {
        console.log('[RewardedAdManager] ✅ Ad loaded successfully');
        this.state.loaded = true;
        this.state.loading = false;
        this.state.error = null;
        
        
        this.notify();
      }),

      ad.addAdEventListener(RewardedAdEventType.EARNED_REWARD, async (reward) => {
        console.log('[RewardedAdManager] 🎉 Reward earned:', reward);
        this.state.lastRewardAt = Date.now();
        
        // Get configured coins amount from app config (not from SDK reward amount)
        // The SDK reward.amount is just for AdMob's internal tracking, we use our configured amount
        let configuredCoins = 1; // Default fallback
        try {
          configuredCoins = await appConfigService.getRewardedAdCoins();
          console.log('[RewardedAdManager] Using configured coins amount:', configuredCoins);
        } catch (error) {
          console.warn('[RewardedAdManager] Failed to get configured coins, using default:', error);
        }
        
        // Trigger all reward callbacks with configured amount
        this.rewardCallbacks.forEach(callback => {
          try {
            callback(configuredCoins);
          } catch (error) {
            console.error('[RewardedAdManager] Error in reward callback:', error);
          }
        });
        
        this.notify();
      }),

      ad.addAdEventListener(AdEventType.CLOSED, () => {
        console.log('[RewardedAdManager] Ad closed, reloading...');
        this.state.loaded = false;
        this.notify();
        // Reload after a delay
        setTimeout(() => {
          if (!this.state.loading) {
            this.load();
          }
        }, 2000);
      }),

      ad.addAdEventListener(AdEventType.ERROR, (error) => {
        console.error('[RewardedAdManager] ❌ Ad error:', error);
        this.state.loading = false;
        this.state.error = error.message || 'Failed to load ad';
        this.notify();
        
        // No auto-retry - just log the error
        console.warn('[RewardedAdManager] Ad failed to load. No auto-retry.');
      })
    );

    this.ad = ad;
    // load() is NOT a promise - don't await it
    ad.load();
  }

  /**
   * Show rewarded ad
   * @returns {Promise<boolean>} Success status
   */
  async show() {
    // Check if ads are enabled before showing
    const adsEnabled = await appConfigService.areAdsEnabled();
    if (!adsEnabled) {
      console.log('[RewardedAdManager] Ads are disabled, cannot show ad');
      return false;
    }

    if (!this.ad || !this.state.loaded) {
      console.warn('[RewardedAdManager] Ad not ready to show');
      return false;
    }

    try {
      await this.ad.show();
      return true;
    } catch (error) {
      console.error('[RewardedAdManager] Failed to show ad:', error);
      return false;
    }
  }


  /**
   * Clean up ad instance and listeners
   */
  cleanup() {
    // Unsubscribe all listeners
    this.unsubscribers.forEach(unsubscribe => {
      try {
        unsubscribe();
      } catch (error) {
        console.warn('[RewardedAdManager] Error unsubscribing:', error);
      }
    });
    this.unsubscribers = [];
    this.ad = null;
  }

  /**
   * Destroy manager instance (for testing/cleanup)
   */
  destroy() {
    this.cleanup();
    this.appStateSubscription?.remove();
    this.subscribers.clear();
    this.rewardCallbacks.clear();
    RewardedAdManager.instance = null;
  }
}

export default RewardedAdManager;

