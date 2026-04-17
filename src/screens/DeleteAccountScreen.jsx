import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Dimensions,
  Image,
  Modal,
} from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/FontAwesome';
import { ValidationUtils } from '../utils/validation';
import { authAPIClient } from '../config/api';
import { OTPBottomSheet } from '../components/auth/OTPBottomSheet';
import { AuthService } from '../services/AuthService';
import { COLORS } from '../constants/theme';

const { width } = Dimensions.get('window');

const DeleteAccountScreen = ({ navigation }) => {
  const [formData, setFormData] = useState({
    phoneNumber: '',
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [showOTPSheet, setShowOTPSheet] = useState(false);
  const [apiError, setApiError] = useState('');
  const [showDeleteConfirmModal, setShowDeleteConfirmModal] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');

  useEffect(() => {
    loadUserPhone();
  }, []);

  const loadUserPhone = async () => {
    try {
      const user = await AuthService.getCurrentUser();
      if (user && user.phone) {
        // Remove country code if present for display
        const phoneWithoutCountryCode = user.phone.replace(/^\+91/, '');
        setFormData({ phoneNumber: phoneWithoutCountryCode });
      }
    } catch (error) {}
  };

  const handleInputChange = (field, value) => {
    if (field === 'phoneNumber') {
      // Remove all non-digits and limit to 10 digits
      const digits = value.replace(/\D/g, '').substring(0, 10);
      setFormData(prev => ({ ...prev, [field]: digits }));
    } else {
      setFormData(prev => ({ ...prev, [field]: value }));
    }
    
    // Clear field error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
    
    // Clear API error when user starts typing
    if (apiError) {
      setApiError('');
    }
  };

  const validatePhoneNumber = () => {
    const validation = ValidationUtils.validatePhone(formData.phoneNumber);
    
    if (!validation.isValid) {
      setErrors({ phoneNumber: validation.message });
      return false;
    }
    
    setErrors({});
    return true;
  };

  const handleSendOTP = async () => {
    if (!validatePhoneNumber()) {
      return;
    }

    // Show DELETE confirmation modal
    setShowDeleteConfirmModal(true);
  };

  const handleDeleteConfirm = () => {
    if (deleteConfirmText.toUpperCase() !== 'DELETE') {
      Alert.alert('Error', 'Please type "DELETE" to confirm account deletion');
      return;
    }
    
    setShowDeleteConfirmModal(false);
    setDeleteConfirmText('');
    sendDeleteOTP();
  };

  const sendDeleteOTP = async () => {
    setIsLoading(true);
    setApiError('');

    try {
      const formattedPhone = formData.phoneNumber.startsWith('+91') ? formData.phoneNumber : `+91${formData.phoneNumber}`;
      
      const response = await authAPIClient.post('/user/delete-account/send-otp', {
        phone: formattedPhone
      });

      if (response.success) {
        setShowOTPSheet(true);
      } else {
        setApiError(response.message || 'Failed to send verification code');
      }
    } catch (error) {
      setApiError(error.message || 'Network error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleOTPVerification = async (otp) => {
    setIsLoading(true);

    try {
      const formattedPhone = formData.phoneNumber.startsWith('+91') ? formData.phoneNumber : `+91${formData.phoneNumber}`;
      
      const response = await authAPIClient.post('/user/delete-account', {
        phone: formattedPhone,
        otp: otp
      });

      if (response.success) {
        setShowOTPSheet(false);
        
        Alert.alert(
          '✅ Account Deleted',
          'Your account has been permanently deleted. All your data has been removed from our servers.',
          [
            {
              text: 'Continue',
              onPress: async () => {
                // Clear all auth data and trigger immediate auth check
                await AuthService.logout();
                if (global.triggerAuthCheck) {
                  global.triggerAuthCheck(true); // Force server validation
                }
                // The app will automatically navigate to auth stack
              }
            }
          ],
          { cancelable: false }
        );
      } else {
        Alert.alert(
          'Delete Failed',
          response.message || 'Failed to delete account',
          [{ text: 'Try Again' }]
        );
        setIsLoading(false);
      }
    } catch (error) {
      Alert.alert(
        'Error',
        error.message || 'Network error occurred. Please try again.',
        [{ text: 'OK' }]
      );
      setIsLoading(false);
    }
  };

  const handleResendOTP = async () => {
    try {
      const formattedPhone = formData.phoneNumber.startsWith('+91') ? formData.phoneNumber : `+91${formData.phoneNumber}`;
      
      const response = await authAPIClient.post('/user/delete-account/send-otp', {
        phone: formattedPhone
      });
      
      if (!response.success) {
        Alert.alert(
          'Error',
          response.message || 'Failed to resend verification code',
          [{ text: 'Try Again' }]
        );
      }
    } catch (error) {
      Alert.alert(
        'Error',
        'Network error occurred. Please try again.',
        [{ text: 'OK' }]
      );
    }
  };

  return (
    <SafeAreaProvider>
      <KeyboardAvoidingView 
        style={styles.container} 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView 
          contentContainerStyle={styles.scrollContainer}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity 
              style={styles.backButton}
              onPress={() => navigation.goBack()}
            >
              <Icon name="arrow-left" size={20} color={COLORS.primary} />
            </TouchableOpacity>
            
            <Image 
              source={require('../../assets/images/padhaq-logo.png')}
              style={styles.logo}
              resizeMode="contain"
            />
            <Text style={styles.title}>Delete Account</Text>
            <Text style={styles.subtitle}>
              Enter your phone number to permanently delete your account
            </Text>
          </View>

          {/* Warning Section */}
          <View style={styles.warningSection}>
            <Icon name="warning" size={32} color={COLORS.warning} />
            <Text style={styles.warningTitle}>Permanent Deletion</Text>
            <Text style={styles.warningText}>
              This action will permanently delete all your data including quiz history, performance data, and wallet balance. This cannot be undone.
            </Text>
          </View>

          {/* Phone Number Input (Disabled) */}
          <View style={styles.inputContainer}>
            <View style={[styles.inputWrapper, styles.inputDisabled]}>
              <Icon name="phone" size={20} color="#999" style={styles.inputIcon} />
              <Text style={styles.countryCode}>+91</Text>
              <TextInput
                style={[styles.input, styles.inputDisabledText]}
                placeholder="Loading..."
                value={formData.phoneNumber}
                editable={false}
                placeholderTextColor="#999"
              />
              <Icon name="lock" size={16} color="#999" style={styles.lockIcon} />
            </View>
            
            <Text style={styles.disabledHint}>
              Phone number from your account (cannot be changed)
            </Text>
            
            {/* Show API error */}
            {apiError && (
              <Text style={styles.errorText}>{apiError}</Text>
            )}
          </View>

          {/* Delete Account Button */}
          <TouchableOpacity
            style={[styles.deleteButton, isLoading && styles.buttonDisabled]}
            onPress={handleSendOTP}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <Text style={styles.deleteButtonText}>Send Verification Code</Text>
                <Icon name="trash" size={16} color="#fff" style={styles.buttonIcon} />
              </>
            )}
          </TouchableOpacity>

          {/* Back to Login */}
          <View style={styles.backContainer}>
            <Text style={styles.backText}>Changed your mind? </Text>
            <TouchableOpacity onPress={() => navigation.goBack()}>
              <Text style={styles.backLink}>Go Back</Text>
            </TouchableOpacity>
          </View>

          {/* Banner */}
          <View style={styles.bannerContainer}>
            <Image source={require('../../assets/images/banner-transparent.png')} style={styles.bannerImage} />
          </View>

          {/* Supported by */}
          <View style={styles.poweredByContainer}>
            <Text style={styles.poweredByText}>Supported by </Text>
            <Icon name="heart" size={20} color="#FF6B6B" />
            <Text style={[styles.poweredByText, {fontSize: 12, fontWeight: 'bold'}]}> Wizzyweb Pvt. Ltd.</Text>
            {/* <Text style={[styles.poweredByText, {fontSize: 12, fontWeight: 'bold'}]}> EurekaMinds Techno Pvt. Ltd.</Text> */} 
          </View>
        </ScrollView>

        {/* OTP Bottom Sheet */}
        <OTPBottomSheet
          isVisible={showOTPSheet}
          onClose={() => setShowOTPSheet(false)}
          onVerify={handleOTPVerification}
          onResend={handleResendOTP}
          phoneNumber={`+91${formData.phoneNumber}`}
          isLoading={isLoading}
          title="Delete Account"
          subtitle={`Enter the 4-digit code sent to +91${formData.phoneNumber} to permanently delete your account`}
        />

        {/* DELETE Confirmation Modal */}
        <Modal
          visible={showDeleteConfirmModal}
          transparent={true}
          animationType="fade"
          onRequestClose={() => setShowDeleteConfirmModal(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContainer}>
              {/* Close Button */}
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => {
                  setShowDeleteConfirmModal(false);
                  setDeleteConfirmText('');
                }}
              >
                <Icon name="times" size={20} color="#666" />
              </TouchableOpacity>

              <View style={styles.modalHeader}>
                <Icon name="exclamation-triangle" size={48} color="#e74c3c" />
                <Text style={styles.modalTitle}>Confirm Account Deletion</Text>
                <Text style={styles.modalMessage}>
                  This will permanently delete your account and all data. This action cannot be undone.
                </Text>
                <Text style={styles.modalInstruction}>
                  Type "DELETE" below to confirm:
                </Text>
              </View>

              <View style={styles.confirmInputContainer}>
                <TextInput
                  style={styles.confirmInput}
                  placeholder="Type DELETE here"
                  value={deleteConfirmText}
                  onChangeText={setDeleteConfirmText}
                  autoCapitalize="characters"
                  placeholderTextColor="#999"
                />
              </View>
              
              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={[
                    styles.confirmButton, 
                    deleteConfirmText.toUpperCase() !== 'DELETE' && styles.confirmButtonDisabled
                  ]}
                  onPress={handleDeleteConfirm}
                  disabled={deleteConfirmText.toUpperCase() !== 'DELETE'}
                >
                  <Text style={[
                    styles.confirmButtonText,
                    deleteConfirmText.toUpperCase() !== 'DELETE' && styles.confirmButtonTextDisabled
                  ]}>
                    Send Verification Code
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </KeyboardAvoidingView>
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollContainer: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 40,
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  backButton: {
    position: 'absolute',
    top: 0,
    left: 0,
    padding: 10,
    zIndex: 1,
  },
  logo: {
    width: 120,
    height: 120,
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 22,
  },
  warningSection: {
    alignItems: 'center',
    backgroundColor: '#FFF3CD',
    borderRadius: 12,
    padding: 20,
    marginBottom: 30,
    borderWidth: 1,
    borderColor: '#FFEAA7',
  },
  warningTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#856404',
    marginTop: 10,
    marginBottom: 8,
  },
  warningText: {
    fontSize: 14,
    color: '#856404',
    textAlign: 'center',
    lineHeight: 20,
  },
  inputContainer: {
    marginBottom: 20,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 12,
    backgroundColor: '#f9f9f9',
  },
  inputIcon: {
    marginLeft: 16,
    marginRight: 12,
  },
  countryCode: {
    fontSize: 16,
    color: '#333',
    fontWeight: '600',
    marginRight: 8,
  },
  input: {
    flex: 1,
    paddingVertical: 16,
    paddingRight: 16,
    fontSize: 16,
    color: '#333',
  },
  inputDisabled: {
    backgroundColor: '#f0f0f0',
    borderColor: '#ccc',
  },
  inputDisabledText: {
    color: '#666',
  },
  lockIcon: {
    marginRight: 16,
  },
  disabledHint: {
    fontSize: 12,
    color: '#999',
    marginTop: 6,
    marginLeft: 4,
    fontStyle: 'italic',
  },
  inputError: {
    borderColor: '#ff6b6b',
    backgroundColor: '#fff5f5',
  },
  errorText: {
    color: '#ff6b6b',
    fontSize: 14,
    marginTop: 8,
    marginLeft: 4,
  },
  deleteButton: {
    backgroundColor: '#e74c3c',
    borderRadius: 12,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 48,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  buttonDisabled: {
    backgroundColor: '#ccc',
    elevation: 0,
    shadowOpacity: 0,
  },
  deleteButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  buttonIcon: {
    marginLeft: 8,
  },
  backContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  backText: {
    color: '#666',
    fontSize: 14,
  },
  backLink: {
    color: COLORS.primary,
    fontSize: 14,
    fontWeight: '600',
  },
  bannerContainer: {
    marginTop: 20,
    alignItems: 'center',
    width: '100%',
  },
  bannerImage: {
    width: '100%',
    resizeMode: 'contain',
    height: 200,
  },
  poweredByContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  poweredByText: {
    fontSize: 12,
    color: '#666666',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContainer: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    width: '100%',
    maxWidth: 340,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    position: 'relative',
  },
  closeButton: {
    position: 'absolute',
    top: 16,
    right: 16,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#f5f5f5',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,
  },
  modalHeader: {
    alignItems: 'center',
    marginBottom: 24,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 16,
    marginBottom: 12,
    textAlign: 'center',
  },
  modalMessage: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 16,
  },
  modalInstruction: {
    fontSize: 14,
    color: '#e74c3c',
    textAlign: 'center',
    fontWeight: '600',
  },
  confirmInputContainer: {
    marginBottom: 20,
  },
  confirmInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 16,
    fontSize: 16,
    color: '#333',
    textAlign: 'center',
    fontWeight: 'bold',
    letterSpacing: 2,
  },
  modalActions: {
    alignItems: 'center',
  },
  confirmButton: {
    backgroundColor: '#e74c3c',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 32,
    minWidth: 200,
    alignItems: 'center',
  },
  confirmButtonDisabled: {
    backgroundColor: '#ccc',
  },
  confirmButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  confirmButtonTextDisabled: {
    color: '#999',
  },
});

export default DeleteAccountScreen;