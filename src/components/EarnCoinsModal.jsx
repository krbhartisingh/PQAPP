import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  StyleSheet,
  Animated,
  Dimensions,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { COLORS } from '../constants/theme';
import appConfigService from '../services/AppConfigService';

const { width } = Dimensions.get('window');

const EarnCoinsModal = ({ visible, onClose, onOptionSelect, adLoading = false, adReady = false, canShowReward = true }) => {
  const [rewardedAdCoins, setRewardedAdCoins] = useState(10); // Default

  useEffect(() => {
    const loadCoins = async () => {
      try {
        const coins = await appConfigService.getRewardedAdCoins();
        setRewardedAdCoins(coins);
      } catch (error) {
        console.warn('Failed to load rewarded ad coins config:', error);
      }
    };
    if (visible) {
      loadCoins();
    }
  }, [visible]);

  const earnOptions = [
    {
      id: 'watch_ad',
      title: 'Watch Ad',
      subtitle: `Earn ${rewardedAdCoins} coins per ad`,
      icon: 'play-circle',
      color: '#FF6B6B',
      coins: rewardedAdCoins,
    },
    {
      id: 'spin_wheel',
      title: 'Spin Wheel',
      subtitle: 'Win up to 100 coins',
      icon: 'casino',
      color: '#4ECDC4',
      coins: '5-100',
    },
    {
      id: 'referral',
      title: 'Refer Friends',
      subtitle: 'Earn 50 coins per referral',
      icon: 'people',
      color: '#FFD93D',
      coins: 50,
    },
  ];

  const handleOptionPress = (option) => {
    onOptionSelect(option);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableOpacity
        style={styles.overlay}
        activeOpacity={1}
        onPress={onClose}
      >
        <View style={styles.modalContainer}>
          <TouchableOpacity activeOpacity={1} onPress={(e) => e.stopPropagation()}>
            <ScrollView 
              style={styles.modalContent}
              contentContainerStyle={styles.modalContentContainer}
              showsVerticalScrollIndicator={true}
              bounces={false}
            >
              {/* Header */}
              <View style={styles.header}>
                <View style={styles.headerLeft}>
                  <View style={styles.coinIconContainer}>
                    <Icon name="stars" size={24} color="#FFD700" />
                  </View>
                  <Text style={styles.headerTitle}>Earn Coins</Text>
                </View>
                <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                  <Icon name="close" size={24} color="#666" />
                </TouchableOpacity>
              </View>

              {/* Options */}
              <View style={styles.optionsContainer}>
                {earnOptions.map((option) => {
                  const isWatchAd = option.id === 'watch_ad';
                  // Only disable if ad is not ready AND not loading AND not in cooldown
                  // During cooldown, button should be enabled so user can tap and see cooldown alert
                  const isAdNotReady = isWatchAd && !adReady && !adLoading && canShowReward;
                  const isAdLoading = isWatchAd && adLoading;
                  
                  return (
                    <TouchableOpacity
                      key={option.id}
                      style={[
                        styles.optionCard,
                        isAdNotReady && styles.optionCardDisabled,
                      ]}
                      onPress={() => handleOptionPress(option)}
                      activeOpacity={0.7}
                      disabled={isAdNotReady}
                    >
                      <View style={styles.optionLeft}>
                        <View
                          style={[
                            styles.optionIconContainer,
                            { backgroundColor: `${option.color}20` },
                          ]}
                        >
                          <Icon name={option.icon} size={28} color={option.color} />
                        </View>
                        <View style={styles.optionTextContainer}>
                          <Text style={styles.optionTitle}>{option.title}</Text>
                          <Text style={styles.optionSubtitle}>
                            {isAdLoading ? 'Loading ad...' : option.subtitle}
                          </Text>
                        </View>
                      </View>
                      <View style={styles.optionRight}>
                        <View style={styles.coinBadge}>
                          <Icon name="monetization-on" size={14} color="#FFD700" />
                          <Text style={styles.coinAmount}>{option.coins}</Text>
                        </View>
                        {isAdLoading ? (
                          <ActivityIndicator size="small" color={option.color} />
                        ) : (
                          <Icon name="chevron-right" size={20} color="#ccc" />
                        )}
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {/* Footer */}
              <View style={styles.footer}>
                <Icon name="info-outline" size={16} color="#999" />
                <Text style={styles.footerText}>
                  Complete tasks to earn coins instantly
                </Text>
              </View>
            </ScrollView>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    width: width - 40,
    maxWidth: 400,
    maxHeight: '90%',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 24,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  modalContentContainer: {
    flexGrow: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  coinIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFF9E6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1a1a1a',
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#f5f5f5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  optionsContainer: {
    padding: 20,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#f8f9fa',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e8e8e8',
  },
  optionCardDisabled: {
    opacity: 0.6,
  },
  optionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  optionIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  optionTextContainer: {
    flex: 1,
  },
  optionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 4,
  },
  optionSubtitle: {
    fontSize: 13,
    color: '#666',
  },
  optionRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  coinBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF9E6',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    gap: 4,
  },
  coinAmount: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1a1a1a',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f8f9fa',
    padding: 16,
    gap: 8,
  },
  footerText: {
    fontSize: 12,
    color: '#999',
  },
});

export default EarnCoinsModal;

