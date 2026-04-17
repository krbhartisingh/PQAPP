import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  StyleSheet,
  SafeAreaView,
  Dimensions,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import Icon from 'react-native-vector-icons/MaterialIcons';
import CustomAppBar from '../components/CustomAppBar';
import EarnCoinsModal from '../components/EarnCoinsModal';
import ConvertModal from '../components/ConvertModal';
import CustomAlert from '../components/ui/CustomAlert';
import { useRewardedAd } from '../components/admanagement';
import WalletService from '../services/WalletService';
import adRewardService from '../services/AdRewardService';
import alertService from '../services/AlertService';
import appConfigService from '../services/AppConfigService';
import RewardedAdManager from '../ads/RewardedAdManager';
import InterstitialAdManager from '../ads/InterstitialAdManager';
import { COLORS } from '../constants/theme';

const { width } = Dimensions.get('window');

const WalletScreen = ({ navigation }) => {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [earnCoinsModalVisible, setEarnCoinsModalVisible] = useState(false);
  const [convertModalVisible, setConvertModalVisible] = useState(false);
  const [walletData, setWalletData] = useState({
    coins: 0,
    quizCredits: 0,
    totalEarned: 0,
    totalSpent: 0,
    subscription: null,
  });
  const [transactions, setTransactions] = useState([]);
  const [stats, setStats] = useState({
    last7Days: { earned: 0, spent: 0 },
    last30Days: { earned: 0, spent: 0 },
  });
  const [isRewarding, setIsRewarding] = useState(false);
  const [rewardedAdCooldownMs, setRewardedAdCooldownMs] = useState(30 * 60 * 1000); // Default 30 minutes
  const [rewardedAdCoins, setRewardedAdCoins] = useState(10); // Default 10 coins
  const [showComingSoonAlert, setShowComingSoonAlert] = useState(false);
  const [comingSoonMessage, setComingSoonMessage] = useState('');
  const [interstitialAdReady, setInterstitialAdReady] = useState(false);

  // Load app config on mount
  useEffect(() => {
    const loadAppConfig = async () => {
      try {
        const cooldownMs = await appConfigService.getRewardedAdCooldownMs();
        const coins = await appConfigService.getRewardedAdCoins();
        setRewardedAdCooldownMs(cooldownMs);
        setRewardedAdCoins(coins);
      } catch (error) {
        console.warn('Failed to load app config, using defaults:', error);
      }
    };
    loadAppConfig();
  }, []);

  // Initialize interstitial ad manager
  useEffect(() => {
    const interstitialManager = InterstitialAdManager.getInstance();
    
    // Subscribe to ad state changes
    const unsubscribe = interstitialManager.subscribe((state) => {
      setInterstitialAdReady(state.rewardedLoaded || false);
    });

    // Register reward callback for rewarded interstitial
    // Note: Rewarded interstitial rewards are handled automatically by AdMob
    // We don't need to credit coins separately - it's just a bonus for the user
    const unsubscribeReward = interstitialManager.onRewardEarned(async (coins) => {
      // Optional: You can log or track the reward here
      console.log('[WalletScreen] Rewarded interstitial reward earned:', coins);
    });

    return () => {
      unsubscribe();
      unsubscribeReward();
    };
  }, []);

  // Load wallet data
  const loadWalletData = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      // Fetch wallet data
      const walletResponse = await WalletService.getWallet();
      
      if (walletResponse.success) {
        const wallet = walletResponse.data;
        setWalletData({
          coins: wallet.coins || 0,
          quizCredits: wallet.quizGenerationCredits || 0,
          totalEarned: wallet.lifetime?.totalEarned?.coins || 0,
          totalSpent: wallet.lifetime?.totalSpent?.coins || 0,
          subscription: wallet.subscription || { type: 'free', isActive: false },
        });

        // Update RewardedAdManager with lastRewardAt from backend
        if (wallet.lastRewardAt !== undefined) {
          const manager = RewardedAdManager.getInstance();
          manager.setLastRewardAt(wallet.lastRewardAt);
        }

        // Set recent transactions from wallet response
        if (wallet.recentTransactions && wallet.recentTransactions.length > 0) {
          const formattedTransactions = wallet.recentTransactions.map(tx => 
            WalletService.formatTransaction(tx)
          );
          setTransactions(formattedTransactions);
        }

        // Set stats
        if (wallet.stats) {
          setStats({
            last7Days: {
              earned: wallet.stats.totalEarned || 0,
              spent: wallet.stats.totalSpent || 0,
            },
            last30Days: {
              earned: wallet.stats.totalEarned || 0,
              spent: wallet.stats.totalSpent || 0,
            },
          });
        }
      }
      
    } catch (error) {
      console.error('Error loading wallet data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // Define ad reward handlers
  const handleAdRewardEarned = useCallback(async (coinsEarned) => {
    try {
      setIsRewarding(true);
      
      // Use configured coins amount (the callback now passes the configured amount)
      // But also ensure we have the latest config value
      const coinsToReward = rewardedAdCoins || coinsEarned || 10;
      
      console.log('[WalletScreen] Processing reward:', {
        coinsEarned,
        rewardedAdCoins,
        coinsToReward
      });
      
      // Call API to reward coins (backend validates fraud prevention)
      // Backend will use configured amount as source of truth, but we send it for logging
      const rewardResult = await adRewardService.rewardCoinsForAd(coinsToReward, {
        adType: 'rewarded_video',
        rewardAmount: coinsToReward,
        clientTime: Date.now(), // For fraud prevention
      });

      if (rewardResult.success) {
        // Reload wallet data to show updated balance
        loadWalletData();
        
        alertService.success(
          t('wallet.rewardEarned'),
          t('wallet.youEarnedCoins', { coins: coinsToReward })
        );
      } else {
        // Handle different error cases
        if (rewardResult.error === 'ENDPOINT_NOT_FOUND') {
          alertService.info(
            t('wallet.adWatched'),
            t('wallet.adWatchedMessage', { coins: coinsToReward })
          );
        } else if (rewardResult.error === 'COOLDOWN_ACTIVE') {
          alertService.warning(
            t('wallet.cooldownActive'),
            rewardResult.message || t('wallet.waitBeforeWatchingAd')
          );
        } else {
          alertService.info(
            t('wallet.notice'),
            rewardResult.message || t('wallet.rewardProcessing')
          );
        }
      }
    } catch (error) {
      console.error('Error processing ad reward:', error);
      alertService.error(
        t('common.error'),
        t('wallet.failedToProcessReward')
      );
    } finally {
      setIsRewarding(false);
    }
  }, [loadWalletData, rewardedAdCoins]);

  const handleAdError = useCallback((error) => {
    console.error('Ad error:', error);
    // No alert - just log the error for debugging
  }, []);

  // Initialize rewarded ad with dynamic cooldown from config
  const { 
    showAd, 
    isReady, 
    isLoading: isAdLoading, 
    error: adError,
    canShowReward,
  } = useRewardedAd({
    cooldownMs: rewardedAdCooldownMs, // Dynamic from admin config
    onRewardEarned: handleAdRewardEarned,
    onError: handleAdError,
  });

  useFocusEffect(
    useCallback(() => {
      loadWalletData();
    }, [loadWalletData])
  );

  const onRefresh = useCallback(() => {
    loadWalletData(true);
  }, [loadWalletData]);

  const handleEarnCoinsPress = async () => {
    // Check if ads are disabled in config (global setting)
    // If disabled in config, don't show modal
    // If enabled in config but user has adFreeExperience, still show modal (ads just won't work)
    try {
      const adsEnabledInConfig = await appConfigService.areAdsEnabledInConfig();
      if (!adsEnabledInConfig) {
        alertService.info(
          t('wallet.earnCoins'),
          t('wallet.notAvailableNow')
        );
        return;
      }
    } catch (error) {
      console.warn('Failed to check ads config status:', error);
      // Continue if check fails (assume enabled)
    }
    
    // Open modal - users can earn through multiple methods
    // If user has adFreeExperience, ads won't load but other options (Spin Wheel, Refer Friends) are available
    setEarnCoinsModalVisible(true);
  };

  const handleEarnOptionSelect = async (option) => {
    // Handle different earn options
    switch (option.id) {
      case 'watch_ad':
        await handleWatchAd();
        break;
      case 'spin_wheel':
        setComingSoonMessage('Spin Wheel feature coming soon!');
        setShowComingSoonAlert(true);
        break;
      case 'referral':
        setComingSoonMessage('Refer Friends feature coming soon!');
        setShowComingSoonAlert(true);
        break;
      default:
        break;
    }
  };

  const handleWatchAd = async () => {
    // Check cooldown in real-time from backend
    try {
      const cooldownCheck = await WalletService.checkCooldown();
      console.log('[WalletScreen] Cooldown check:', cooldownCheck);
      
      if (cooldownCheck.success && !cooldownCheck.data.canWatch) {
        const { minutesRemaining, timeRemaining, cooldownMinutes } = cooldownCheck.data;
        
        // Calculate seconds remaining
        const secondsRemaining = Math.ceil((timeRemaining % (60 * 1000)) / 1000);
        
        // Format time display
        let timeDisplay = '';
        if (minutesRemaining >= 1) {
          timeDisplay = `${minutesRemaining} minute${minutesRemaining > 1 ? 's' : ''}`;
          if (secondsRemaining > 0 && minutesRemaining < 2) {
            timeDisplay += ` ${secondsRemaining} second${secondsRemaining > 1 ? 's' : ''}`;
          }
        } else {
          timeDisplay = `${secondsRemaining} second${secondsRemaining > 1 ? 's' : ''}`;
        }
        
        alertService.warning(
          t('wallet.cooldownActive'),
          t('wallet.waitTimeBeforeAd', { time: timeDisplay, minutes: cooldownMinutes })
        );
        
        // Update RewardedAdManager with latest lastRewardAt from backend
        if (cooldownCheck.data.lastRewardAt > 0) {
          const manager = RewardedAdManager.getInstance();
          manager.setLastRewardAt(cooldownCheck.data.lastRewardAt);
        }
        
        return;
      }
      
      // If can watch, update RewardedAdManager with latest data
      if (cooldownCheck.success && cooldownCheck.data.lastRewardAt >= 0) {
        const manager = RewardedAdManager.getInstance();
        manager.setLastRewardAt(cooldownCheck.data.lastRewardAt);
      }
    } catch (error) {
      console.error('Error checking cooldown:', error);
      // Fallback to frontend check if API fails
      if (!canShowReward) {
        const manager = RewardedAdManager.getInstance();
        const lastRewardAt = manager.state.lastRewardAt;
        
        if (lastRewardAt > 0) {
          const now = Date.now();
          const timeSinceLastReward = now - lastRewardAt;
          const timeRemaining = rewardedAdCooldownMs - timeSinceLastReward;
          
          if (timeRemaining > 0) {
            const minutesRemaining = Math.max(1, Math.ceil(timeRemaining / (60 * 1000)));
            const secondsRemaining = Math.ceil((timeRemaining % (60 * 1000)) / 1000);
            
            let timeDisplay = '';
            if (minutesRemaining >= 1) {
              timeDisplay = `${minutesRemaining} minute${minutesRemaining > 1 ? 's' : ''}`;
              if (secondsRemaining > 0 && minutesRemaining < 2) {
                timeDisplay += ` ${secondsRemaining} second${secondsRemaining > 1 ? 's' : ''}`;
              }
            } else {
              timeDisplay = `${secondsRemaining} second${secondsRemaining > 1 ? 's' : ''}`;
            }
            
            const cooldownMinutes = Math.ceil(rewardedAdCooldownMs / (60 * 1000));
            alertService.warning(
              t('wallet.cooldownActive'),
              t('wallet.waitTimeBeforeAd', { time: timeDisplay, minutes: cooldownMinutes })
            );
          }
        }
        return;
      }
    }

    if (!isReady) {
      // No alert - just silently return if ad is not ready
      return;
    }

    if (isRewarding) {
      alertService.info(t('wallet.processing'), t('wallet.rewardStillProcessing'));
      return;
    }

    try {
      const shown = await showAd();
      // No alert - just log if ad failed to show
      if (!shown) {
        console.warn('Ad failed to show');
      }
    } catch (error) {
      console.error('Error showing ad:', error);
      // No alert - just log the error
    }
  };

  const handleConvertToQuizCredits = () => {
    // Show rewarded interstitial ad first
    const interstitialManager = InterstitialAdManager.getInstance();
    
    if (interstitialManager.isRewardedReady()) {
      // Register callback for when ad closes
      const unsubscribeClose = interstitialManager.onAdClosed(() => {
        // Show convert modal after ad closes
        setConvertModalVisible(true);
        unsubscribeClose();
      });
      
      // Show rewarded interstitial ad
      interstitialManager.showRewarded().catch((error) => {
        console.error('Error showing rewarded interstitial ad:', error);
        // If error, open modal directly
        unsubscribeClose();
        setConvertModalVisible(true);
      });
    } else {
      // If rewarded interstitial is not ready, open modal directly
      setConvertModalVisible(true);
    }
  };

  const handleConvertSuccess = (data) => {
    alertService.success(
      t('wallet.conversionSuccessful'),
      t('wallet.convertedCoinsToCredits', { coins: data.coinsSpent, credits: data.quizCreditsReceived }),
      () => {
        // Reload wallet data
        loadWalletData();
      }
    );
  };

  const formatNumber = (num) => {
    return num.toLocaleString('en-US');
  };

  // Render balance card
  const renderBalanceCard = () => (
    <View style={styles.balanceCard}>
      <View style={styles.balanceHeader}>
        <View style={styles.balanceLeft}>
          <Text style={styles.balanceTitle}>{t('wallet.totalBalance')}</Text>
          <View style={styles.balanceAmountContainer}>
            <Icon name="account-balance-wallet" size={28} color="#FFD700" style={{ marginRight: 8 }} />
            <View>
              <Text style={styles.balanceAmount}>
                {walletData.coins.toLocaleString()}
              </Text>
              <Text style={styles.coinsLabel}>{t('wallet.coins')}</Text>
            </View>
          </View>
        </View>
        
        <View style={styles.balanceRight}>
          <Text style={styles.balanceTitle}>{t('wallet.quizCredits')}</Text>
          <View style={styles.quizCreditsContainer}>
            <Icon name="quiz" size={28} color="#4CAF50" style={{ marginRight: 8 }} />
            <Text style={styles.quizCreditsAmount}>{walletData.quizCredits}</Text>
          </View>
        </View>
      </View>

      <View style={styles.actionsRow}>
        <TouchableOpacity 
          style={styles.actionButton}
          onPress={() => {
            alertService.info(
              t('wallet.recharge'),
              t('wallet.comingSoon')
            );
          }}
        >
          <Icon name="add-circle" size={20} color={COLORS.primary} style={styles.actionIcon} />
          <Text style={styles.actionText}>{t('wallet.recharge')}</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.actionButton, styles.primaryActionButton]}
          onPress={() => {
            alertService.info(
              t('wallet.withdrawal'),
              t('wallet.comingSoon')
            );
          }}
        >
          <Icon name="account-balance-wallet" size={20} color="#fff" style={styles.actionIcon} />
          <Text style={[styles.actionText, styles.primaryActionText]}>{t('wallet.withdrawal')}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  // Render action buttons below balance card
  const renderActionButtons = () => (
    <View style={styles.actionButtonsContainer}>
      <TouchableOpacity style={styles.earnButton} onPress={handleEarnCoinsPress}>
        <Icon name="stars" size={20} color="#fff" style={styles.buttonIcon} />
        <Text style={styles.earnButtonText}>{t('wallet.earnCoins')}</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.convertButton} onPress={handleConvertToQuizCredits}>
        <Icon name="swap-horiz" size={20} color={COLORS.primary} style={styles.buttonIcon} />
        <Text style={styles.convertButtonText}>{t('wallet.convertCoins')}</Text>
      </TouchableOpacity>
    </View>
  );

  // Render subscription card
  const renderSubscriptionCard = () => {
    const subscription = walletData.subscription || { type: 'free', isActive: false };
    const isPremium = subscription.isActive && subscription.type !== 'free';
    
    const planNames = {
      free: t('wallet.freePlan'),
      basic: t('wallet.basicPlan'),
      premium: t('wallet.premiumPlan'),
      pro: t('wallet.proPlan')
    };

    const planColors = {
      free: '#9E9E9E',
      basic: '#2196F3',
      premium: '#FFD700',
      pro: '#9C27B0'
    };

    const planIcons = {
      free: 'card-giftcard',
      basic: 'workspace-premium',
      premium: 'diamond',
      pro: 'verified'
    };

    return (
      <TouchableOpacity 
        style={[
          styles.subscriptionCard,
          isPremium && styles.premiumSubscriptionCard
        ]}
        onPress={() => navigation.navigate('Subscription')}
        activeOpacity={0.7}
      >
        <View style={styles.subscriptionContent}>
          <View style={[
            styles.subscriptionIconContainer,
            { backgroundColor: `${planColors[subscription.type] || '#9E9E9E'}20` }
          ]}>
            <Icon 
              name={planIcons[subscription.type] || 'card-giftcard'} 
              size={32} 
              color={planColors[subscription.type] || '#9E9E9E'} 
            />
          </View>
          
          <View style={styles.subscriptionInfo}>
            <Text style={styles.subscriptionTitle}>
              {planNames[subscription.type] || 'Free Plan'}
            </Text>
            {isPremium && subscription.endDate ? (
              <Text style={styles.subscriptionExpiry}>
                {t('wallet.validUntil')} {new Date(subscription.endDate).toLocaleDateString('en-US', { 
                  month: 'short', 
                  day: 'numeric', 
                  year: 'numeric' 
                })}
              </Text>
            ) : (
              <Text style={styles.subscriptionUpgrade}>{t('wallet.tapToViewPlans')}</Text>
            )}
          </View>

          <Icon name="chevron-right" size={24} color="#666" />
        </View>

        {isPremium && (
          <View style={styles.premiumBadge}>
            <Icon name="verified" size={14} color="#FFD700" />
            <Text style={styles.premiumBadgeText}>{t('wallet.active')}</Text>
          </View>
        )}

        {/* Ad-Free Experience Indicator */}
        {isPremium && subscription.adFreeExperience && (
          <View style={styles.adFreeBadge}>
            <Icon name="block" size={14} color="#4CAF50" />
            <Text style={styles.adFreeBadgeText}>{t('wallet.adFreeExperience')}</Text>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  // Render daily expense stats
  const renderDailyExpense = () => {
    const dailyStats = [
      { 
        category: t('wallet.totalEarned'), 
        amount: walletData.totalEarned, 
        icon: 'trending-up', 
        color: '#4CAF50' 
      },
      { 
        category: t('wallet.totalSpent'), 
        amount: walletData.totalSpent, 
        icon: 'trending-down', 
        color: '#FF6B6B' 
      },
      { 
        category: t('wallet.netBalance'), 
        amount: walletData.totalEarned - walletData.totalSpent, 
        icon: 'account-balance', 
        color: '#4ECDC4' 
      },
    ];

    return (
      <View style={styles.sectionContainer}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>{t('wallet.lifetimeStats')}</Text>
        </View>

        <View style={styles.statsRow}>
          {dailyStats.map((stat, index) => (
            <View key={index} style={styles.statCard}>
              <View style={[styles.statIcon, { backgroundColor: `${stat.color}20` }]}>
                <Icon name={stat.icon} size={16} color={stat.color} />
              </View>
              <Text style={styles.statCategory}>{stat.category}</Text>
              <Text style={styles.statAmount}>{formatNumber(stat.amount)}</Text>
            </View>
          ))}
        </View>
      </View>
    );
  };

  // Render recent transactions
  const renderTransactions = () => {
    if (transactions.length === 0) {
      return (
        <View style={styles.emptyContainer}>
          <View style={styles.emptyIconContainer}>
            <Icon name="receipt-long" size={60} color="#E0E0E0" />
          </View>
          <Text style={styles.emptyTitle}>{t('wallet.noTransactionsYet')}</Text>
          <Text style={styles.emptySubtitle}>
            {t('wallet.transactionHistoryWillAppear')}
          </Text>
        </View>
      );
    }

    return (
      <View style={styles.sectionContainer}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>{t('wallet.recentTransactions')}</Text>
          <TouchableOpacity>
            <Text style={styles.seeAllText}>{t('wallet.seeAll')}</Text>
          </TouchableOpacity>
        </View>

        {transactions.map((transaction) => (
          <TouchableOpacity key={transaction.id} style={styles.transactionCard}>
            <View style={styles.transactionLeft}>
              <View style={[styles.transactionIcon, { backgroundColor: `${transaction.color}20` }]}>
                <Icon name={transaction.icon} size={24} color={transaction.color} />
              </View>
              <View style={styles.transactionInfo}>
                <Text style={styles.transactionCompany}>{transaction.title}</Text>
                <Text style={styles.transactionDate}>
                  {WalletService.getRelativeTime(transaction.date)}
                </Text>
              </View>
            </View>
            <View>
              {transaction.amount.coins > 0 && (
                <Text style={[
                  styles.transactionAmount,
                  transaction.isCredit ? styles.creditAmount : styles.debitAmount
                ]}>
                  {transaction.isCredit ? '+' : '-'}
                  {transaction.amount.coins}
                </Text>
              )}
              {transaction.amount.quizCredits > 0 && (
                <Text style={[
                  styles.transactionCredits,
                  transaction.type === 'subscription_purchase' || transaction.type === 'coin_to_quiz_credit' 
                    ? styles.creditAmount 
                    : (transaction.isCredit ? styles.creditAmount : styles.debitAmount)
                ]}>
                  +{transaction.amount.quizCredits} {t('wallet.credits')}
                </Text>
              )}
            </View>
          </TouchableOpacity>
        ))}
      </View>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <CustomAppBar
          title={t('wallet.myWallet')}
          onBackPress={() => navigation.goBack()}
          showBackButton={true}
        />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>{t('wallet.loading')}</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <CustomAppBar
        title={t('wallet.myWallet')}
        onBackPress={() => navigation.goBack()}
        showBackButton={true}
      />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[COLORS.primary]}
            tintColor={COLORS.primary}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {renderBalanceCard()}
        {renderActionButtons()}
        {renderSubscriptionCard()}
        {renderDailyExpense()}
        {renderTransactions()}
      </ScrollView>

          <EarnCoinsModal
            visible={earnCoinsModalVisible}
            onClose={() => setEarnCoinsModalVisible(false)}
            onOptionSelect={handleEarnOptionSelect}
            adLoading={isAdLoading}
            adReady={isReady}
            canShowReward={canShowReward}
          />

      <ConvertModal
        visible={convertModalVisible}
        onClose={() => setConvertModalVisible(false)}
        onConvertSuccess={handleConvertSuccess}
        currentCoins={walletData.coins}
      />

      <CustomAlert
        visible={showComingSoonAlert}
        title={t('wallet.comingSoonTitle')}
        message={comingSoonMessage}
        type="info"
        buttons={[
          {
            text: t('common.ok'),
            onPress: () => {},
          },
        ]}
        onDismiss={() => setShowComingSoonAlert(false)}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F7FA',
  },
  loadingText: {
    fontSize: 14,
    color: '#666',
    marginTop: 12,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 32,
  },
  balanceCard: {
    backgroundColor: COLORS.primary,
    borderRadius: 24,
    padding: 24,
    marginBottom: 24,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  balanceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 32,
  },
  balanceLeft: {
    flex: 1,
  },
  balanceRight: {
    alignItems: 'flex-end',
  },
  balanceTitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.9)',
    marginBottom: 8,
  },
  balanceAmountContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  coinIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFD700',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.5,
    shadowRadius: 4,
    elevation: 4,
  },
  coinSymbol: {
    fontSize: 22,
    fontWeight: '700',
    color: '#fff',
  },
  balanceCurrency: {
    fontSize: 28,
    color: '#fff',
    fontWeight: '700',
    marginRight: 4,
  },
  balanceAmount: {
    fontSize: 40,
    fontWeight: '700',
    color: '#fff',
    lineHeight: 42,
  },
  coinsLabel: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.7)',
    fontWeight: '500',
    marginTop: -4,
  },
  balanceDecimal: {
    fontSize: 24,
    opacity: 0.8,
  },
  quizCreditsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  quizCreditsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  quizCreditsAmount: {
    fontSize: 32,
    fontWeight: '700',
    color: '#fff',
  },
  quizCreditsText: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
    fontWeight: '500',
  },
  monthlyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.25)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  monthlyText: {
    fontSize: 12,
    color: '#fff',
    marginRight: 4,
    fontWeight: '500',
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  primaryActionButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.35)',
  },
  actionIcon: {
    marginRight: 8,
  },
  actionIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  primaryAction: {
    backgroundColor: COLORS.primary,
    opacity: 0.9,
  },
  actionText: {
    fontSize: 14,
    color: COLORS.primary,
    fontWeight: '600',
  },
  primaryActionText: {
    color: '#fff',
  },
  actionButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    marginHorizontal: 0,
    marginBottom: 24,
  },
  earnButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#4CAF50',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  earnButtonText: {
    fontSize: 14,
    color: '#fff',
    fontWeight: '600',
    marginLeft: 8,
  },
  convertButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  convertButtonText: {
    fontSize: 14,
    color: COLORS.primary,
    fontWeight: '600',
    marginLeft: 8,
  },
  buttonIcon: {
    marginRight: 0,
  },
  subscriptionCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginHorizontal: 16,
    marginBottom: 24,
    borderWidth: 2,
    borderColor: '#e8e8e8',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  premiumSubscriptionCard: {
    borderColor: '#FFD700',
    backgroundColor: '#FFFEF8',
  },
  subscriptionContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  subscriptionIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  subscriptionInfo: {
    flex: 1,
  },
  subscriptionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 4,
  },
  subscriptionExpiry: {
    fontSize: 13,
    color: '#666',
  },
  subscriptionUpgrade: {
    fontSize: 13,
    color: COLORS.primary,
    fontWeight: '500',
  },
  premiumBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: '#FFF9E6',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 4,
  },
  premiumBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#D4AF37',
  },
  adFreeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 6,
  },
  adFreeBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#4CAF50',
  },
  sectionContainer: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1a1a1a',
  },
  seeAllText: {
    fontSize: 14,
    color: COLORS.primary,
    fontWeight: '600',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  statIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  statCategory: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
    fontWeight: '500',
  },
  statAmount: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 4,
  },
  statTime: {
    fontSize: 10,
    color: '#999',
    fontWeight: '500',
  },
  transactionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  transactionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  transactionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  transactionInfo: {
    flex: 1,
  },
  transactionCompany: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 4,
  },
  transactionDate: {
    fontSize: 12,
    color: '#666',
  },
  transactionAmount: {
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'right',
  },
  transactionCredits: {
    fontSize: 11,
    color: '#999',
    textAlign: 'right',
    marginTop: 2,
  },
  debitAmount: {
    color: '#FF6B6B',
  },
  creditAmount: {
    color: '#4CAF50',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 40,
    marginTop: 20,
  },
  emptyIconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
});

export default WalletScreen;
