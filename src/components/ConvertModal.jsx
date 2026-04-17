import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  StyleSheet,
  TextInput,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { COLORS } from '../constants/theme';
import WalletService from '../services/WalletService';

const { width } = Dimensions.get('window');

const ConvertModal = ({ visible, onClose, onConvertSuccess, currentCoins }) => {
  const [coinsToConvert, setCoinsToConvert] = useState('');
  const [conversionInfo, setConversionInfo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [converting, setConverting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (visible) {
      loadConversionInfo();
    }
  }, [visible]);

  const loadConversionInfo = async () => {
    setLoading(true);
    try {
      const result = await WalletService.getConversionInfo();
      if (result.success) {
        setConversionInfo(result.data);
      }
    } catch (err) {
      console.error('Error loading conversion info:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleConvert = async () => {
    setError('');
    const coins = parseInt(coinsToConvert);

    if (!coins || isNaN(coins)) {
      setError('Please enter a valid amount');
      return;
    }

    if (!conversionInfo) {
      setError('Conversion info not loaded');
      return;
    }

    if (coins < conversionInfo.conversionRate) {
      setError(`Minimum ${conversionInfo.conversionRate} coins required`);
      return;
    }

    if (coins % conversionInfo.conversionRate !== 0) {
      setError(`Amount must be a multiple of ${conversionInfo.conversionRate}`);
      return;
    }

    if (coins > currentCoins) {
      setError('Insufficient coins');
      return;
    }

    setConverting(true);
    try {
      const result = await WalletService.convertCoinsToQuizCredits(coins);
      if (result.success) {
        onConvertSuccess(result.data);
        setCoinsToConvert('');
        onClose();
      } else {
        setError(result.error || 'Conversion failed');
      }
    } catch (err) {
      setError('Conversion failed. Please try again.');
    } finally {
      setConverting(false);
    }
  };

  const handleQuickAmount = (amount) => {
    setCoinsToConvert(amount.toString());
    setError('');
  };

  const calculateQuizCredits = (coins) => {
    if (!coins || !conversionInfo) return 0;
    return Math.floor(parseInt(coins) / conversionInfo.conversionRate);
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
          <TouchableOpacity activeOpacity={1}>
            <View style={styles.modalContent}>
              {/* Header */}
              <View style={styles.header}>
                <View style={styles.headerLeft}>
                  <View style={styles.iconContainer}>
                    <Icon name="swap-horiz" size={24} color={COLORS.primary} />
                  </View>
                  <Text style={styles.headerTitle}>Convert to Quiz Credits</Text>
                </View>
                <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                  <Icon name="close" size={24} color="#666" />
                </TouchableOpacity>
              </View>

              {loading ? (
                <View style={styles.loadingContainer}>
                  <ActivityIndicator size="large" color={COLORS.primary} />
                  <Text style={styles.loadingText}>Loading...</Text>
                </View>
              ) : (
                <>
                  {/* Conversion Rate Info */}
                  {conversionInfo && (
                    <View style={styles.infoCard}>
                      <Icon name="info-outline" size={20} color={COLORS.primary} />
                      <Text style={styles.infoText}>
                        {conversionInfo.description}
                      </Text>
                    </View>
                  )}

                  {/* Current Balance */}
                  <View style={styles.balanceContainer}>
                    <Text style={styles.balanceLabel}>Available Coins</Text>
                    <Text style={styles.balanceAmount}>{currentCoins.toLocaleString()}</Text>
                  </View>

                  {/* Input Section */}
                  <View style={styles.inputContainer}>
                    <Text style={styles.inputLabel}>Coins to Convert</Text>
                    <View style={styles.inputWrapper}>
                      <Icon name="monetization-on" size={20} color="#FFD700" />
                      <TextInput
                        style={styles.input}
                        value={coinsToConvert}
                        onChangeText={(text) => {
                          setCoinsToConvert(text.replace(/[^0-9]/g, ''));
                          setError('');
                        }}
                        placeholder="Enter amount"
                        keyboardType="number-pad"
                        placeholderTextColor="#999"
                        editable={!converting}
                      />
                    </View>
                    {error ? (
                      <Text style={styles.errorText}>{error}</Text>
                    ) : null}
                  </View>

                  {/* Quick Amount Buttons */}
                  {conversionInfo && (
                    <View style={styles.quickAmountsContainer}>
                      <Text style={styles.quickAmountsLabel}>Quick Select</Text>
                      <View style={styles.quickAmountsRow}>
                        {conversionInfo.examples.map((example, index) => {
                          const isDisabled = example.coins > currentCoins;
                          return (
                            <TouchableOpacity
                              key={index}
                              style={styles.quickAmountButton}
                              onPress={() => handleQuickAmount(example.coins)}
                              disabled={isDisabled}
                            >
                              <Text style={[
                                styles.quickAmountText,
                                isDisabled && styles.quickAmountTextDisabled
                              ]}>
                                {example.coins}
                              </Text>
                            </TouchableOpacity>
                          );
                        })}
                      </View>
                    </View>
                  )}

                  {/* Conversion Preview */}
                  {coinsToConvert && !error && (
                    <View style={styles.previewCard}>
                      <View style={styles.previewRow}>
                        <View style={styles.previewItem}>
                          <Text style={styles.previewLabel}>You Pay</Text>
                          <View style={styles.previewValueRow}>
                            <Icon name="monetization-on" size={16} color="#FFD700" />
                            <Text style={styles.previewValue}>{coinsToConvert}</Text>
                          </View>
                        </View>
                        <Icon name="arrow-forward" size={20} color="#999" />
                        <View style={styles.previewItem}>
                          <Text style={styles.previewLabel}>You Get</Text>
                          <View style={styles.previewValueRow}>
                            <Icon name="quiz" size={16} color="#4CAF50" />
                            <Text style={styles.previewValue}>{calculateQuizCredits(coinsToConvert)}</Text>
                          </View>
                        </View>
                      </View>
                    </View>
                  )}

                  {/* Action Buttons */}
                  <View style={styles.actionButtons}>
                    <TouchableOpacity
                      style={styles.cancelButton}
                      onPress={onClose}
                      disabled={Boolean(converting)}
                    >
                      <Text style={styles.cancelButtonText}>Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[
                        styles.convertButton,
                        (converting || !coinsToConvert || error) && styles.convertButtonDisabled
                      ]}
                      onPress={handleConvert}
                      disabled={Boolean(converting || !coinsToConvert || error)}
                    >
                      {converting ? (
                        <ActivityIndicator size="small" color="#fff" />
                      ) : (
                        <Text style={styles.convertButtonText}>Convert</Text>
                      )}
                    </TouchableOpacity>
                  </View>
                </>
              )}
            </View>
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
    maxWidth: 450,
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
    flex: 1,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: `${COLORS.primary}15`,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1a1a1a',
    flex: 1,
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#f5f5f5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingContainer: {
    padding: 40,
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#666',
  },
  infoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: `${COLORS.primary}10`,
    padding: 12,
    margin: 20,
    marginBottom: 16,
    borderRadius: 12,
    gap: 8,
  },
  infoText: {
    flex: 1,
    fontSize: 13,
    color: COLORS.primary,
    fontWeight: '500',
  },
  balanceContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    padding: 16,
    marginHorizontal: 20,
    borderRadius: 12,
    marginBottom: 20,
  },
  balanceLabel: {
    fontSize: 14,
    color: '#666',
  },
  balanceAmount: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1a1a1a',
  },
  inputContainer: {
    marginHorizontal: 20,
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 8,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#e8e8e8',
    paddingHorizontal: 16,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: '#1a1a1a',
    paddingVertical: 14,
    marginLeft: 8,
  },
  errorText: {
    fontSize: 12,
    color: '#FF6B6B',
    marginTop: 6,
  },
  quickAmountsContainer: {
    marginHorizontal: 20,
    marginBottom: 20,
  },
  quickAmountsLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 10,
  },
  quickAmountsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  quickAmountButton: {
    flex: 1,
    backgroundColor: '#f8f9fa',
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e8e8e8',
    alignItems: 'center',
  },
  quickAmountText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.primary,
  },
  quickAmountTextDisabled: {
    color: '#ccc',
  },
  previewCard: {
    backgroundColor: '#f8f9fa',
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e8e8e8',
  },
  previewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  previewItem: {
    flex: 1,
  },
  previewLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 6,
  },
  previewValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  previewValue: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1a1a1a',
  },
  actionButtons: {
    flexDirection: 'row',
    padding: 20,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: '#f5f5f5',
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
  convertButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
  },
  convertButtonDisabled: {
    backgroundColor: '#ccc',
  },
  convertButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
});

export default ConvertModal;

