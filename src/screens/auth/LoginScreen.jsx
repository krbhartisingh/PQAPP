import React, { useState } from 'react';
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
import { ValidationUtils } from '../../utils/validation';
import { AuthService } from '../../services/AuthService';
import { OTPBottomSheet } from '../../components/auth/OTPBottomSheet';
import { COLORS } from '../../constants/theme';

const { width } = Dimensions.get('window');

export const LoginScreen = ({ navigation }) => {
  const [formData, setFormData] = useState({
    phoneNumber: '',
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [showOTPSheet, setShowOTPSheet] = useState(false);
  const [apiError, setApiError] = useState(''); // For showing API error messages
  const [showUserNotFoundModal, setShowUserNotFoundModal] = useState(false);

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

    setIsLoading(true);
    setApiError(''); // Clear any previous API errors

    try {
      const response = await AuthService.sendOTP(formData.phoneNumber, 'login');

      if (response.success) {
        setShowOTPSheet(true);
      } else {
        // Check if user doesn't exist and should register
        if (response.message && response.message.toLowerCase().includes('user not found')) {
          setShowUserNotFoundModal(true);
        } else {
          // Show the API error message below the input field
          // Filter out technical error messages and show user-friendly ones
          let errorMessage = response.message;
          
          if (errorMessage.includes('JSON') || errorMessage.includes('DOCTYPE') || errorMessage.includes('Unexpected token')) {
            errorMessage = 'Server is temporarily unavailable. Please try again later.';
          } else if (errorMessage.includes('Failed to send OTP via WhatsApp')) {
            errorMessage = 'Unable to send OTP. Please try again later.';
          } else if (errorMessage.includes('Server error')) {
            errorMessage = 'Server error. Please try again later.';
          }
          
          setApiError(errorMessage);
        }
      }
    } catch (error) {// Handle different types of errors
      let errorMessage = 'Something went wrong. Please try again.';
      
      if (error.message) {
        if (error.message.includes('Network request failed') || error.message.includes('fetch')) {
          errorMessage = 'Please check your internet connection and try again.';
        } else if (error.message.includes('timeout')) {
          errorMessage = 'Request timed out. Please try again.';
        } else if (error.message.includes('Server is temporarily unavailable')) {
          errorMessage = 'Server is temporarily unavailable. Please try again later.';
        } else if (error.message.includes('Server error')) {
          errorMessage = 'Server error. Please try again later.';
        } else if (error.message.includes('Invalid request')) {
          errorMessage = 'Invalid request. Please check your input.';
        } else if (error.message.includes('Authentication failed')) {
          errorMessage = 'Authentication failed. Please check your credentials.';
        } else if (error.message.includes('Service not found')) {
          errorMessage = 'Service not found. Please contact support.';
        } else if (error.message.includes('Access denied')) {
          errorMessage = 'Access denied. Please contact support.';
        } else if (error.message.includes('JSON') || error.message.includes('DOCTYPE') || error.message.includes('Unexpected token')) {
          errorMessage = 'Server is temporarily unavailable. Please try again later.';
        } else {
          // For other errors, show a generic message
          errorMessage = 'Something went wrong. Please try again.';
        }
      }
      
      setApiError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleOTPVerification = async (otp) => {
    setIsLoading(true);

    try {
      const response = await AuthService.login(formData.phoneNumber, otp);

      if (response.success) {
        setShowOTPSheet(false);
        
        // Trigger immediate auth state check by emitting a custom event
        // This will make the app check auth status immediately instead of waiting for the interval
        if (global.triggerAuthCheck) {
          global.triggerAuthCheck();
        }
        
        // Keep loading indicator showing until app transitions to main screen
        // Don't set isLoading to false here - let the app transition handle it
      } else {
        // Check if user doesn't exist and should register
        if (response.message && response.message.toLowerCase().includes('user not found')) {
          setShowOTPSheet(false);
          setIsLoading(false);
          setShowUserNotFoundModal(true);
        } else {
          Alert.alert(
            'Login Failed',
            response.message || 'Invalid OTP',
            [{ text: 'Try Again' }]
          );
          setIsLoading(false);
        }
      }
    } catch (error) {
      Alert.alert(
        'Error',
        'Network error occurred. Please try again.',
        [{ text: 'OK' }]
      );
      setIsLoading(false);
    }
  };

  const handleResendOTP = async () => {
    try {
      const response = await AuthService.resendOTP(formData.phoneNumber, 'login');
      
      if (!response.success) {
        Alert.alert(
          'Error',
          response.message || 'Failed to resend OTP',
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
            <Image 
              source={require('../../../assets/images/padhaq-logo.png')}
              style={styles.logo}
              resizeMode="contain"
            />
            <Text style={styles.title}>Welcome Back</Text>
            <Text style={styles.subtitle}>
              Enter your phone number to login
            </Text>
          </View>

          {/* Phone Number Input */}
          <View style={styles.inputContainer}>
            <View style={styles.inputWrapper}>
              <Icon name="phone" size={20} color="#666" style={styles.inputIcon} />
              <Text style={styles.countryCode}>+91</Text>
              <TextInput
                style={[
                  styles.input, 
                  (errors.phoneNumber || apiError) && styles.inputError
                ]}
                placeholder="1234567890"
                value={formData.phoneNumber}
                onChangeText={(value) => handleInputChange('phoneNumber', value)}
                keyboardType="phone-pad"
                autoCapitalize="none"
                placeholderTextColor="#999"
                maxLength={10}
              />
            </View>
            
            {/* Show validation error */}
            {errors.phoneNumber && (
              <Text style={styles.errorText}>{errors.phoneNumber}</Text>
            )}
            
            {/* Show API error */}
            {apiError && (
              <Text style={styles.errorText}>{apiError}</Text>
            )}
          </View>

          {/* Send OTP Button */}
          <TouchableOpacity
            style={[styles.loginButton, isLoading && styles.buttonDisabled]}
            onPress={handleSendOTP}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <Text style={styles.loginButtonText}>Send OTP</Text>
                <Icon name="arrow-right" size={16} color="#fff" style={styles.buttonIcon} />
              </>
            )}
          </TouchableOpacity>

          {/* Register Link */}
          <View style={styles.registerContainer}>
            <Text style={styles.registerText}>Don't have an account? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Register')}>
              <Text style={styles.registerLink}>Sign Up</Text>
            </TouchableOpacity>
          </View>

          {/* Banner */}
          <View style={styles.bannerContainer}>
            <Image source={require('../../../assets/images/banner-transparent.png')} style={styles.bannerImage} />
          </View>

          {/* Powered by */}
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
          title="Verify Your Phone"
                     subtitle={
            <Text>
              Check your <Text style={{ color: COLORS.primary, fontWeight: 'bold' }}>WhatsApp</Text> for OTP sent by <Text style={{ color: COLORS.primary, fontWeight: 'bold' }}>wizzyweb</Text> to +91{formData.phoneNumber}
            </Text>
          }
        />

        {/* Loading Overlay for successful login transition */}
        {isLoading && !showOTPSheet && (
          <View style={styles.loadingOverlay}>
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={COLORS.primary} />
              <Text style={styles.loadingText}>Logging you in...</Text>
            </View>
          </View>
        )}

        {/* User Not Found Modal */}
        <Modal
          visible={showUserNotFoundModal}
          transparent={true}
          animationType="fade"
          onRequestClose={() => setShowUserNotFoundModal(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContainer}>
              {/* Close Button */}
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => setShowUserNotFoundModal(false)}
              >
                <Icon name="times" size={20} color="#666" />
              </TouchableOpacity>

              <View style={styles.modalHeader}>
                <Icon name="user-times" size={48} color={COLORS.warning} />
                <Text style={styles.modalTitle}>Account Not Found</Text>
                <Text style={styles.modalMessage}>
                  No account found with this phone number. Would you like to create a new account?
                </Text>
              </View>
              
              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={[styles.modalButton, styles.registerButton]}
                  onPress={() => {
                    setShowUserNotFoundModal(false);
                    navigation.navigate('Register', { 
                      phoneNumber: formData.phoneNumber 
                    });
                  }}
                >
                  <Text style={styles.registerButtonText}>Create Account</Text>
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
  logo: {
    width: 150,
    height: 150,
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
  loginButton: {
    backgroundColor: COLORS.primary,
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
  loginButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  buttonIcon: {
    marginLeft: 8,
  },
  registerContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  registerText: {
    color: '#666',
    fontSize: 14,
  },
  registerLink: {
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
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  loadingContainer: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 24,
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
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
  },
  modalActions: {
    alignItems: 'center',
    marginTop: 8,
  },
  modalButton: {
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 12,
    alignItems: 'center',
    minWidth: 200,
  },
  registerButton: {
    backgroundColor: COLORS.primary,
  },
  registerButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
}); 