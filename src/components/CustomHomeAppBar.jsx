import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  Platform,
  StatusBar,
  Alert,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { ProfileService } from '../services/ProfileService';
import { AuthService } from '../services/AuthService';
import NotificationService from '../services/NotificationService';
import NotificationBadge from './NotificationBadge';
import InterstitialAdManager from '../ads/InterstitialAdManager';
import { COLORS } from '../constants/theme';

const CustomHomeAppBar = ({ 
  onSettingsPress, 
  onNotificationPress, 
  onProfilePress,
  navigation
}) => {
  const { t } = useTranslation();
  const [userProfile, setUserProfile] = useState(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [coins, setCoins] = useState(0);
  const [interstitialAdReady, setInterstitialAdReady] = useState(false);
  const insets = useSafeAreaInsets();

  // Initialize interstitial ad manager
  useEffect(() => {
    const interstitialManager = InterstitialAdManager.getInstance();
    
    // Subscribe to ad state changes
    const unsubscribe = interstitialManager.subscribe((state) => {
      setInterstitialAdReady(state.loaded || false);
    });

    return () => {
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    loadUserProfile();
    loadUnreadCount();
    loadWalletBalance();
  }, []);

  const handleAuthError = () => {
    Alert.alert(
      'Session Expired',
      'Your session has expired. Please login again to continue.',
      [
        { 
          text: 'Login Again', 
          onPress: async () => {
            try {
              // Clear all auth data and trigger immediate auth check
              await AuthService.logout();
              if (global.triggerAuthCheck) {
                global.triggerAuthCheck(true); // Force server validation
              }
            } catch (error) {}
          }
        }
      ],
      { cancelable: false }
    );
  };

  const loadUserProfile = async () => {
    try {
      const response = await ProfileService.getProfile();
      if (response.success) {
        setUserProfile(response.data);
      } else {
        // Check if it's an authentication error
        if (response.status === 401) {
          handleAuthError();
          return;
        }}
    } catch (error) {
      // Check if it's an authentication error
      if (error.status === 401) {
        handleAuthError();
        return;
      }}
  };

  const loadUnreadCount = async () => {
    try {
      const count = await NotificationService.getUnreadCount();
      setUnreadCount(count);
    } catch (error) {}
  };

  const loadWalletBalance = async () => {
    try {
      // Use QuizLimitService which already fetches wallet balance and works
      const { default: QuizLimitService } = require('../services/QuizLimitService');
      const limitCheck = await QuizLimitService.checkLimit();
      
      console.log('📊 Full limit check response:', JSON.stringify(limitCheck, null, 2));
      console.log('📊 walletBalance property:', limitCheck.walletBalance);
      
      if (limitCheck && limitCheck.walletBalance) {
        const coinsValue = limitCheck.walletBalance.coins || 0;
        console.log('💰 Setting coins to:', coinsValue);
        setCoins(coinsValue);
      } else {
        console.log('⚠️ No wallet balance in limit check');
        console.log('⚠️ Available keys:', Object.keys(limitCheck || {}));
      }
    } catch (error) {
      console.log('❌ Error loading wallet balance:', error);
    }
  };

  const formatCoins = (amount) => {
    if (amount >= 1000000) {
      return `${(amount / 1000000).toFixed(1)}M`;
    } else if (amount >= 1000) {
      return `${(amount / 1000).toFixed(1)}K`;
    }
    return amount.toString();
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return t('common.goodMorning');
    if (hour < 17) return t('common.goodAfternoon');
    return t('common.goodEvening');
  };

  const getFirstName = (fullName) => {
    return fullName ? fullName.split(' ')[0] : 'User';
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} />
      
      <View style={styles.content}>
        {/* Left side - Profile and Greeting */}
        <TouchableOpacity 
          style={styles.profileSection}
          onPress={onProfilePress}
          activeOpacity={0.7}
        >
          <View style={styles.profileImageContainer}>
            {userProfile?.profileImage ? (
              <Image 
                source={{ uri: userProfile.profileImage }} 
                style={styles.profileImage}
              />
            ) : (
              <View style={styles.defaultProfileImage}>
                <Icon name="person" size={24} color={COLORS.primary} />
              </View>
            )}
          </View>
          
          <View style={styles.greetingContainer}>
            <Text style={styles.greeting}>{getGreeting()}</Text>
            <Text style={styles.userName}>
              {getFirstName(userProfile?.name)}
            </Text>
          </View>
        </TouchableOpacity>

        {/* Right side - Actions */}
        <View style={styles.actionsContainer}>
          {/* Wallet Chip */}
          <TouchableOpacity
            style={styles.walletChip}
            onPress={async () => {
              // Show interstitial ad first, then navigate to wallet
              const interstitialManager = InterstitialAdManager.getInstance();
              
              if (interstitialManager.isReady()) {
                // Register callback for when ad closes
                const unsubscribeClose = interstitialManager.onAdClosed(() => {
                  // Navigate to wallet after ad closes
                  navigation.navigate('Wallet');
                  unsubscribeClose();
                });
                
                // Show interstitial ad
                interstitialManager.show().catch((error) => {
                  console.error('Error showing interstitial ad:', error);
                  // If error, navigate directly
                  unsubscribeClose();
                  navigation.navigate('Wallet');
                });
              } else {
                // If ad is not ready, navigate directly
                navigation.navigate('Wallet');
              }
            }}
            activeOpacity={0.7}
          >
            <Icon name="account-balance-wallet" size={20} color="#FFD700" />
            <View style={styles.walletTextContainer}>
              <Text style={styles.walletAmount}>{formatCoins(coins)}</Text>
              <Text style={styles.walletLabel}>Coins</Text>
            </View>
          </TouchableOpacity>

          {/* Premium/Subscription Crown Icon */}
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => {
              if (navigation) {
                navigation.navigate('Subscription');
              }
            }}
            activeOpacity={0.7}
          >
            <Text style={styles.crownIcon}>👑</Text>
          </TouchableOpacity>

          {/* Notification bell */}
          <TouchableOpacity
            style={styles.actionButton}
            onPress={onNotificationPress}
            activeOpacity={0.7}
          >
            <Icon name="notifications" size={24} color="#fff" />
            <NotificationBadge count={unreadCount} />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.primary,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    minHeight: 64,
  },
  profileSection: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  profileImageContainer: {
    marginRight: 12,
  },
  profileImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#fff',
  },
  defaultProfileImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  greetingContainer: {
    flex: 1,
  },
  greeting: {
    fontSize: 14,
    color: '#E3F2FD',
    fontWeight: '400',
  },
  userName: {
    fontSize: 18,
    color: '#fff',
    fontWeight: 'bold',
    marginTop: 2,
  },
  actionsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  walletChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 24,
    marginRight: 12,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.35)',
  },
  walletTextContainer: {
    marginLeft: 8,
    alignItems: 'flex-start',
  },
  walletAmount: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    lineHeight: 18,
  },
  walletLabel: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 10,
    fontWeight: '600',
    lineHeight: 12,
    marginTop: 1,
  },
  actionButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
    position: 'relative',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.35)',
  },
  crownIcon: {
    fontSize: 24,
  },
});

export default CustomHomeAppBar; 