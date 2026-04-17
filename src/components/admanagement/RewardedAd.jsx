/**
 * useRewardedAd Hook - UI-safe wrapper for RewardedAdManager
 * Production-grade hook following Duolingo/FinTech patterns
 * 
 * Features:
 * - Subscribes to manager state
 * - Provides clean UI interface
 * - Handles cooldown checks
 * - Auto-initializes on mount
 */

import { useEffect, useState, useCallback } from 'react';
import RewardedAdManager from '../../ads/RewardedAdManager';
import alertService from '../../services/AlertService';

/**
 * Hook to use RewardedAd
 * @param {Object} options
 * @param {number} options.cooldownMs - Cooldown in milliseconds (default: 30 minutes)
 * @param {Function} options.onRewardEarned - Callback when reward is earned (coins)
 * @param {Function} options.onError - Callback on error
 */
export const useRewardedAd = ({
  cooldownMs = 30 * 60 * 1000, // 30 minutes default
  onRewardEarned,
  onError,
} = {}) => {
  const manager = RewardedAdManager.getInstance();
  const [state, setState] = useState({
    isReady: false,
    isLoading: false,
    error: null,
    canShowReward: false,
  });

  useEffect(() => {
    // Subscribe to manager state changes
    const unsubscribe = manager.subscribe((managerState) => {
      setState({
        isReady: managerState.loaded || false,
        isLoading: managerState.loading || false,
        error: managerState.error || null,
        canShowReward: manager.canShowReward(cooldownMs),
      });
    });

    // Register reward callback if provided
    let unsubscribeReward = null;
    if (onRewardEarned) {
      unsubscribeReward = manager.onRewardEarned(onRewardEarned);
    }

    // Load ad on mount if not already loading/loaded
    if (!manager.state.loaded && !manager.state.loading) {
      manager.load();
    }

    return () => {
      unsubscribe();
      if (unsubscribeReward) {
        unsubscribeReward();
      }
    };
  }, [cooldownMs, onRewardEarned]);

  const showAd = useCallback(async () => {
    // Check cooldown - show alert if user tries during cooldown
    if (!manager.canShowReward(cooldownMs)) {
      // Only show cooldown alert if user has actually earned a reward before
      if (manager.state.lastRewardAt > 0) {
        const timeRemaining = cooldownMs - (Date.now() - manager.state.lastRewardAt);
        const minutesRemaining = Math.max(1, Math.ceil(timeRemaining / (60 * 1000)));
        const cooldownMinutes = Math.ceil(cooldownMs / (60 * 1000));
        
        alertService.warning(
          '⏰ Cooldown Active',
          `Please wait ${minutesRemaining} minute${minutesRemaining > 1 ? 's' : ''} before watching another ad. You can earn rewards once every ${cooldownMinutes} minute${cooldownMinutes > 1 ? 's' : ''}.`
        );
        
        if (onError) {
          onError(new Error(`Please wait ${minutesRemaining} minute${minutesRemaining > 1 ? 's' : ''} before watching another ad.`));
        }
      }
      return false;
    }

    // Check if ad is ready - no alert, just return false
    if (!state.isReady) {
      return false;
    }

    // Show ad - the EARNED_REWARD event will be handled by the manager
    // and the callback will be triggered from WalletScreen
    const shown = await manager.show();
    return shown;
  }, [state.isReady, cooldownMs, onError]);

  const reload = useCallback(() => {
    manager.load();
  }, []);

  return {
    showAd,
    isReady: state.isReady,
    isLoading: state.isLoading,
    error: state.error,
    canShowReward: state.canShowReward,
    reload,
  };
};

// Export default for backwards compatibility
export default useRewardedAd;
