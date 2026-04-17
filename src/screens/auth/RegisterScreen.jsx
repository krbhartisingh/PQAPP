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
} from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/FontAwesome';
import { ValidationUtils } from '../../utils/validation';
import { AuthService } from '../../services/AuthService';
import { OTPBottomSheet } from '../../components/auth/OTPBottomSheet';
import { COLORS } from '../../constants/theme';

const { width } = Dimensions.get('window');

export const RegisterScreen = ({ navigation, route }) => {
  const [formData, setFormData] = useState({
    name: '',
    phoneNumber: route?.params?.phoneNumber || '',
    referralCode: '',
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [showOTPSheet, setShowOTPSheet] = useState(false);
  const [apiError, setApiError] = useState(''); // For showing API error messages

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
    
    // Clear API error when user starts typing in phone field
    if (field === 'phoneNumber' && apiError) {
      setApiError('');
    }
  };

  const validateForm = () => {
    const newErrors = {};

    // Validate name
    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    } else if (formData.name.trim().length < 2) {
      newErrors.name = 'Name must be at least 2 characters';
    }

    // Validate phone number
    const phoneValidation = ValidationUtils.validatePhone(formData.phoneNumber);
    if (!phoneValidation.isValid) {
      newErrors.phoneNumber = phoneValidation.message;
    }

    // Check terms acceptance
    if (!acceptedTerms) {
      newErrors.terms = 'Please accept the terms and conditions';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSendOTP = async () => {
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    setApiError(''); // Clear any previous API errors

    try {
      const response = await AuthService.sendOTP(formData.phoneNumber, 'register');

      if (response.success) {
        setShowOTPSheet(true);
      } else {
        // Show the API error message below the phone input field
        setApiError(response.message);
      }
    } catch (error) {
      setApiError('Network error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleOTPVerification = async (otp) => {
    setIsLoading(true);

    try {
      const registerData = {
        name: formData.name,
        phoneNumber: formData.phoneNumber,
        otp: otp,
        referredBy: formData.referralCode.trim() || undefined,
      };

      const registerResponse = await AuthService.register(registerData);

      if (registerResponse.success) {
        setShowOTPSheet(false);
        
        // Trigger immediate auth state check by emitting a custom event
        // This will make the app check auth status immediately instead of waiting for the interval
        if (global.triggerAuthCheck) {
          global.triggerAuthCheck();
        }
        
        // Keep loading indicator showing until app transitions to main screen
      } else {
        Alert.alert(
          'Registration Failed',
          registerResponse.message || 'Failed to create account',
          [{ text: 'Try Again' }]
        );
      }
    } catch (error) {
      Alert.alert(
        'Error',
        'Network error occurred. Please try again.',
        [{ text: 'OK' }]
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOTP = async () => {
    try {
      const response = await AuthService.resendOTP(formData.phoneNumber, 'register');
      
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
            <Text style={styles.title}>Create Account</Text>
            <Text style={styles.subtitle}>
              {route?.params?.phoneNumber 
                ? 'Complete your registration with the phone number you entered'
                : 'Join PadhaQ and start learning with AI-powered quizzes'
              }
            </Text>
          </View>

          {/* Name Input */}
          <View style={styles.inputContainer}>
            <View style={styles.inputWrapper}>
              <Icon name="user" size={20} color="#666" style={styles.inputIcon} />
              <TextInput
                style={[styles.input, errors.name && styles.inputError]}
                placeholder="Full Name"
                value={formData.name}
                onChangeText={(value) => handleInputChange('name', value)}
                autoCapitalize="words"
                placeholderTextColor="#999"
              />
            </View>
            {errors.name && (
              <Text style={styles.errorText}>{errors.name}</Text>
            )}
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

          {/* Referral Code Input */}
          <View style={styles.inputContainer}>
            <View style={styles.inputWrapper}>
              <Icon name="gift" size={20} color="#666" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Referral Code (Optional)"
                value={formData.referralCode}
                onChangeText={(value) => handleInputChange('referralCode', value)}
                autoCapitalize="characters"
                placeholderTextColor="#999"
              />
            </View>
          </View>

          {/* Terms and Conditions */}
          <View style={styles.termsContainer}>
            <TouchableOpacity
              style={styles.checkbox}
              onPress={() => setAcceptedTerms(!acceptedTerms)}
            >
              <Icon
                name={acceptedTerms ? "check-square" : "square-o"}
                size={20}
                color={acceptedTerms ? COLORS.primary : "#666"}
              />
            </TouchableOpacity>
            <View style={styles.termsTextContainer}>
              <Text style={styles.termsText}>
                I agree to the{' '}
                <Text style={styles.linkText}>Terms of Service</Text>
                {' '}and{' '}
                <Text style={styles.linkText}>Privacy Policy</Text>
              </Text>
            </View>
          </View>
          {errors.terms && (
            <Text style={styles.errorText}>{errors.terms}</Text>
          )}

          {/* Register Button */}
          <TouchableOpacity
            style={[styles.registerButton, isLoading && styles.buttonDisabled]}
            onPress={handleSendOTP}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <Text style={styles.registerButtonText}>Create Account</Text>
                <Icon name="arrow-right" size={16} color="#fff" style={styles.buttonIcon} />
              </>
            )}
          </TouchableOpacity>

          {/* Login Link */}
          <View style={styles.loginContainer}>
            <Text style={styles.loginText}>Already have an account? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
              <Text style={styles.loginLink}>Sign In</Text>
            </TouchableOpacity>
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
  termsContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 24,
  },
  checkbox: {
    marginRight: 12,
    marginTop: 2,
  },
  termsTextContainer: {
    flex: 1,
  },
  termsText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  linkText: {
    color: COLORS.primary,
    fontWeight: '600',
  },
  registerButton: {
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
  registerButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  buttonIcon: {
    marginLeft: 8,
  },
  loginContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loginText: {
    color: '#666',
    fontSize: 14,
  },
  loginLink: {
    color: COLORS.primary,
    fontSize: 14,
    fontWeight: '600',
  },
}); 