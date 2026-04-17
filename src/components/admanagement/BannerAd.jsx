/**
 * BannerAd Component
 * Displays a banner ad using Google Mobile Ads
 * 
 * Features:
 * - Adaptive banner sizing
 * - Error handling
 * - Loading states
 * - Configurable positioning
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  Platform,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { BannerAd as GoogleBannerAd, BannerAdSize, TestIds } from 'react-native-google-mobile-ads';
import adsService from '../../services/AdsService';
import appConfigService from '../../services/AppConfigService';

const { width } = Dimensions.get('window');

/**
 * BannerAd Component
 * @param {Object} props
 * @param {string} props.position - Position of banner: 'top' or 'bottom' (default: 'top')
 * @param {boolean} props.enabled - Whether to show the ad (default: true)
 * @param {string} props.adUnitId - Custom ad unit ID (optional, uses service default if not provided)
 * @param {boolean} props.useTestAds - Whether to use test ads (null = from admin config)
 * @param {Object} props.style - Additional styles for the container
 */
const BannerAdComponent = ({
  position = 'top',
  enabled = true,
  adUnitId = null,
  useTestAds = null,
  style = {},
}) => {
  const [adUnitIdState, setAdUnitIdState] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [adsEnabled, setAdsEnabled] = useState(true);

  useEffect(() => {
    // Check if ads are enabled in config
    const checkAdsEnabled = async () => {
      const enabled = await appConfigService.areAdsEnabled();
      setAdsEnabled(enabled);
      
      if (!enabled) {
        setIsLoading(false);
        return;
      }

      // Get ad unit ID from service or use provided one
      const unitId = adUnitId || await adsService.getBannerAdUnitId(useTestAds);
      setAdUnitIdState(unitId);
      setIsLoading(false);
    };

    checkAdsEnabled();
  }, [enabled, adUnitId, useTestAds]);

  // Don't render if ads are disabled
  if (!enabled || !adsEnabled) {
    return null;
  }

  // Don't render if ad unit ID is not available
  if (!adUnitIdState) {
    return null;
  }

  const handleAdLoaded = () => {
    setIsLoading(false);
    setHasError(false);
  };

  const handleAdFailedToLoad = (error) => {
    console.warn('[BannerAd] Failed to load ad:', error);
    setIsLoading(false);
    setHasError(true);
  };

  return (
    <View
      style={[
        styles.container,
        position === 'top' ? styles.topContainer : styles.bottomContainer,
        style,
      ]}
    >
      {isLoading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="small" color="#999" />
        </View>
      )}

      {!hasError && (
        <GoogleBannerAd
          unitId={adUnitIdState}
          size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
          requestOptions={{
            requestNonPersonalizedAdsOnly: false,
          }}
          onAdLoaded={handleAdLoaded}
          onAdFailedToLoad={handleAdFailedToLoad}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    backgroundColor: '#f5f5f5',
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  topContainer: {
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  bottomContainer: {
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  loadingContainer: {
    height: 50,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f5f5f5',
  },
});

export default BannerAdComponent;

