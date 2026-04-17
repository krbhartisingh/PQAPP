import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Animated,
  Dimensions,
  ScrollView,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { COLORS } from '../constants/theme';
import appConfigService from '../services/AppConfigService';
import alertService from '../services/AlertService';

const { width, height } = Dimensions.get('window');

/**
 * DailyLimitAlert - Alert for insufficient quiz credits
 * Shows credit info with option to purchase more credits
 */
const DailyLimitAlert = ({ visible, onClose, availableCredits = 0, navigation }) => {
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 50,
          friction: 7,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(scaleAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible]);

  const [showEarnCoinsModal, setShowEarnCoinsModal] = useState(false);

  const showEarnCoinsAlert = async () => {
    // Check if ads are enabled
    try {
      const adsEnabled = await appConfigService.areAdsEnabled();
      if (!adsEnabled) {
        alertService.info(
          'Earn Coins',
          'Not available right now. When available, we will inform you ASAP!'
        );
        return;
      }
    } catch (error) {
      console.warn('Failed to check ads status:', error);
      // Continue if check fails (assume enabled)
    }
    
    setShowEarnCoinsModal(true);
  };

  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
    >
      <Animated.View style={[styles.overlay, { opacity: fadeAnim }]}>
        <TouchableOpacity 
          style={styles.backdrop} 
          activeOpacity={1} 
          onPress={onClose}
        />
        
        <Animated.View 
          style={[
            styles.alertContainer,
            {
              transform: [{ scale: scaleAnim }],
            }
          ]}
        >
          {/* Icon */}
          <View style={styles.iconContainer}>
            <View style={styles.iconCircle}>
              <Icon name="wallet-outline" size={40} color="#FF6B6B" />
            </View>
          </View>

          {/* Title */}
          <Text style={styles.title}>Insufficient Quiz Credits!</Text>

          {/* Message */}
          <View style={styles.messageContainer}>
            <Text style={styles.message}>
              You have{' '}
              <Text style={styles.highlight}>{availableCredits}</Text>{' '}
              quiz {availableCredits === 1 ? 'credit' : 'credits'} remaining.
              {'\n\n'}
              You need at least <Text style={styles.highlight}>1 credit</Text> to generate a quiz from{' '}
              <Text style={styles.highlight}>Scan Notes</Text>.
            </Text>
          </View>

          {/* Divider */}
          <View style={styles.divider} />

          {/* Unlimited Badge */}
          <View style={styles.unlimitedSection}>
            <View style={styles.sparkleContainer}>
              <Icon name="sparkles" size={24} color="#FFD700" />
            </View>
            <View style={styles.unlimitedTextContainer}>
              <Text style={styles.unlimitedTitle}>Try Quiz By Topic!</Text>
              <Text style={styles.unlimitedSubtitle}>
                Generate unlimited quizzes anytime
              </Text>
            </View>
            <Icon name="infinite" size={32} color={COLORS.primary} />
          </View>

          {/* Buttons */}
          <View style={styles.buttonContainer}>
            <TouchableOpacity 
              style={styles.buttonEarn}
              onPress={() => {
                showEarnCoinsAlert();
                // Don't close the main modal immediately, let user see the earn coins modal
                // The earn coins modal will handle closing when needed
              }}
              activeOpacity={0.8}
            >
              <Icon name="star" size={20} color="#FFF" style={styles.buttonIcon} />
              <Text style={styles.buttonEarnText}>Earn Coins</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.buttonPremium}
              onPress={() => {
                onClose();
                if (navigation) {
                  navigation.navigate('Subscription');
                }
              }}
              activeOpacity={0.8}
            >
              <Icon name="diamond" size={20} color="#FFF" style={styles.buttonIcon} />
              <Text style={styles.buttonPremiumText}>Buy Premium</Text>
            </TouchableOpacity>
          </View>
          
          <TouchableOpacity 
            style={styles.buttonClose}
            onPress={onClose}
            activeOpacity={0.8}
          >
            <Text style={styles.buttonCloseText}>Close</Text>
          </TouchableOpacity>

          {/* Info */}
          <View style={styles.resetInfo}>
            <Icon name="information-circle-outline" size={16} color="#999" />
            <Text style={styles.resetText}>
              Contact support or check your wallet to add more credits
            </Text>
          </View>
        </Animated.View>
      </Animated.View>

      {/* Earn Coins Instructions Modal */}
      <Modal
        visible={showEarnCoinsModal}
        transparent
        animationType="fade"
        onRequestClose={() => {
          setShowEarnCoinsModal(false);
          onClose(); // Close the main alert when earn coins modal is closed
        }}
      >
        <View style={styles.earnCoinsOverlay}>
          <TouchableOpacity 
            style={styles.earnCoinsBackdrop}
            activeOpacity={1}
            onPress={() => {
              setShowEarnCoinsModal(false);
              onClose(); // Close the main alert too
            }}
          />
          <Animated.View 
            style={[
              styles.earnCoinsContainer,
              {
                transform: [{ scale: scaleAnim }],
              }
            ]}
          >
            <View style={styles.earnCoinsHeader}>
              <Icon name="star" size={32} color="#FFD700" />
              <Text style={styles.earnCoinsTitle}>💰 How to Earn Coins</Text>
              <TouchableOpacity
                onPress={() => {
                  setShowEarnCoinsModal(false);
                  onClose(); // Close the main alert too
                }}
                style={styles.earnCoinsCloseButton}
              >
                <Icon name="close" size={24} color="#666" />
              </TouchableOpacity>
            </View>

            <ScrollView 
              style={styles.earnCoinsScrollView}
              contentContainerStyle={styles.earnCoinsScrollContent}
              showsVerticalScrollIndicator={true}
              nestedScrollEnabled={true}
            >
              <Text style={styles.earnCoinsSubtitle}>Step-by-Step Instructions:</Text>
              
              <View style={styles.stepContainer}>
                <View style={styles.stepNumber}>
                  <Text style={styles.stepNumberText}>1</Text>
                </View>
                <View style={styles.stepContent}>
                  <Text style={styles.stepTitle}>Go to Wallet</Text>
                  <Text style={styles.stepDescription}>
                    Tap "Go to Wallet" button below or navigate to Wallet from the bottom tab
                  </Text>
                </View>
              </View>

              <View style={styles.stepContainer}>
                <View style={styles.stepNumber}>
                  <Text style={styles.stepNumberText}>2</Text>
                </View>
                <View style={styles.stepContent}>
                  <Text style={styles.stepTitle}>Tap "Earn Coins"</Text>
                  <Text style={styles.stepDescription}>
                    In the Wallet screen, tap the "Earn Coins" button to see all available options
                  </Text>
                </View>
              </View>

              <View style={styles.stepContainer}>
                <View style={styles.stepNumber}>
                  <Text style={styles.stepNumberText}>3</Text>
                </View>
                <View style={styles.stepContent}>
                  <Text style={styles.stepTitle}>Choose an Option</Text>
                  <Text style={styles.stepDescription}>
                    Select from options like: Watch Ad, Complete Tasks, Refer Friends, etc.
                  </Text>
                </View>
              </View>

              <View style={styles.stepContainer}>
                <View style={styles.stepNumber}>
                  <Text style={styles.stepNumberText}>4</Text>
                </View>
                <View style={styles.stepContent}>
                  <Text style={styles.stepTitle}>Convert to Quiz Credits</Text>
                  <Text style={styles.stepDescription}>
                    Once you have coins, go back to Wallet and tap "Convert to Quiz Credits" to exchange coins for quiz credits
                  </Text>
                </View>
              </View>

              <View style={styles.noteContainer}>
                <Icon name="information-circle" size={18} color={COLORS.primary} />
                <Text style={styles.noteText}>
                  Tip: Premium plans include unlimited quiz credits!
                </Text>
              </View>
            </ScrollView>

            <View style={styles.earnCoinsButtonContainer}>
              <TouchableOpacity
                style={styles.earnCoinsGoToWalletButton}
                onPress={() => {
                  setShowEarnCoinsModal(false);
                  if (navigation) {
                    navigation.navigate('Wallet');
                  }
                }}
                activeOpacity={0.8}
              >
                <Icon name="wallet" size={20} color="#FFF" style={styles.buttonIcon} />
                <Text style={styles.earnCoinsGoToWalletText}>Go to Wallet</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </View>
      </Modal>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  alertContainer: {
    width: width - 60,
    maxWidth: 400,
    backgroundColor: '#FFF',
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  iconContainer: {
    marginBottom: 16,
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#FFF5F5',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#FFE3E3',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FF6B6B',
    marginBottom: 12,
    textAlign: 'center',
  },
  messageContainer: {
    marginBottom: 20,
  },
  message: {
    fontSize: 16,
    color: '#555',
    textAlign: 'center',
    lineHeight: 24,
  },
  highlight: {
    fontWeight: '700',
    color: '#FF6B6B',
  },
  divider: {
    width: '100%',
    height: 1,
    backgroundColor: '#F0F0F0',
    marginBottom: 20,
  },
  unlimitedSection: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: `${COLORS.primary}08`,
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    borderWidth: 2,
    borderColor: `${COLORS.primary}20`,
  },
  sparkleContainer: {
    marginRight: 12,
  },
  unlimitedTextContainer: {
    flex: 1,
  },
  unlimitedTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.primary,
    marginBottom: 2,
  },
  unlimitedSubtitle: {
    fontSize: 13,
    color: COLORS.primary,
    opacity: 0.8,
  },
  buttonContainer: {
    width: '100%',
    flexDirection: 'row',
    marginBottom: 12,
  },
  buttonPrimary: {
    flexDirection: 'row',
    backgroundColor: COLORS.primary,
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  buttonPrimaryText: {
    fontSize: 17,
    fontWeight: '600',
    color: '#FFF',
    marginRight: 8,
  },
  buttonIcon: {
    marginLeft: 4,
  },
  resetInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  resetText: {
    fontSize: 13,
    color: '#999',
    marginLeft: 6,
  },
  buttonEarn: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: '#FFD700',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  buttonEarnText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#FFF',
    marginLeft: 6,
  },
  buttonPremium: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  buttonPremiumText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#FFF',
    marginLeft: 6,
  },
  buttonClose: {
    marginTop: 8,
    paddingVertical: 10,
  },
  buttonCloseText: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
  earnCoinsOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  earnCoinsBackdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  earnCoinsContainer: {
    width: width - 40,
    maxWidth: 450,
    maxHeight: height * 0.85,
    backgroundColor: '#FFF',
    borderRadius: 24,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
    flexDirection: 'column',
  },
  earnCoinsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
    backgroundColor: '#FFFBF0',
  },
  earnCoinsTitle: {
    flex: 1,
    fontSize: 20,
    fontWeight: '700',
    color: '#333',
    marginLeft: 12,
  },
  earnCoinsCloseButton: {
    padding: 4,
  },
  earnCoinsScrollView: {
    maxHeight: height * 0.5,
    flexGrow: 0,
  },
  earnCoinsScrollContent: {
    padding: 20,
    paddingBottom: 10,
  },
  earnCoinsSubtitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
  },
  stepContainer: {
    flexDirection: 'row',
    marginBottom: 20,
    alignItems: 'flex-start',
  },
  stepNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  stepNumberText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFF',
  },
  stepContent: {
    flex: 1,
  },
  stepTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  stepDescription: {
    fontSize: 13,
    color: '#666',
    lineHeight: 20,
  },
  noteContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: `${COLORS.primary}10`,
    padding: 12,
    borderRadius: 12,
    marginTop: 8,
  },
  noteText: {
    flex: 1,
    fontSize: 13,
    color: COLORS.primary,
    marginLeft: 8,
    fontWeight: '500',
  },
  earnCoinsButtonContainer: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    backgroundColor: '#FAFAFA',
  },
  earnCoinsGoToWalletButton: {
    flexDirection: 'row',
    backgroundColor: COLORS.primary,
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  earnCoinsGoToWalletText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFF',
    marginLeft: 8,
  },
});

export default DailyLimitAlert;

