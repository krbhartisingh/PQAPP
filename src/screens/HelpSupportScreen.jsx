import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import CustomAppBar from '../components/CustomAppBar';
import { COLORS, SIZES } from '../constants/theme';

const HelpSupportScreen = ({ navigation }) => {
  const supportInfo = {
    whatsapp: '+919942695978',
    email: 'support@padhaq.com'
  };

  const handleWhatsAppPress = () => {
    const message = encodeURIComponent('Hello, I need help with PadhaQ app.');
    const whatsappUrl = `whatsapp://send?phone=${supportInfo.whatsapp}&text=${message}`;
    
    Linking.canOpenURL(whatsappUrl)
      .then((supported) => {
        if (supported) {
          return Linking.openURL(whatsappUrl);
        } else {
          // Fallback to web WhatsApp
          const webWhatsappUrl = `https://wa.me/${supportInfo.whatsapp}?text=${message}`;
          return Linking.openURL(webWhatsappUrl);
        }
      })
      .catch(() => {
        Alert.alert(
          'Error',
          'Unable to open WhatsApp. Please make sure WhatsApp is installed or contact us via email.',
          [{ text: 'OK' }]
        );
      });
  };

  const handleEmailPress = () => {
    const subject = encodeURIComponent('PadhaQ App Support');
    const body = encodeURIComponent('Hello,\n\nI need help with:\n\n');
    const emailUrl = `mailto:${supportInfo.email}?subject=${subject}&body=${body}`;
    
    Linking.canOpenURL(emailUrl)
      .then((supported) => {
        if (supported) {
          return Linking.openURL(emailUrl);
        } else {
          Alert.alert(
            'No Email App',
            `Please send an email to: ${supportInfo.email}`,
            [
              {
                text: 'Copy Email',
                onPress: () => {
                  // Note: Clipboard.setString would require @react-native-clipboard/clipboard
                  Alert.alert('Email', supportInfo.email);
                }
              },
              { text: 'OK' }
            ]
          );
        }
      })
      .catch(() => {
        Alert.alert(
          'Email',
          `Please contact us at: ${supportInfo.email}`,
          [{ text: 'OK' }]
        );
      });
  };

  const ContactCard = ({ icon, title, subtitle, onPress, iconColor, backgroundColor }) => (
    <TouchableOpacity style={[styles.contactCard, { backgroundColor }]} onPress={onPress}>
      <View style={styles.contactIconContainer}>
        <Icon name={icon} size={32} color={iconColor} />
      </View>
      <View style={styles.contactInfo}>
        <Text style={styles.contactTitle}>{title}</Text>
        <Text style={styles.contactSubtitle}>{subtitle}</Text>
      </View>
      <Icon name="chevron-right" size={24} color={COLORS.textLight} />
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <CustomAppBar
        title="Help & Support"
        onBackPress={() => navigation.goBack()}
        showBackButton={true}
      />

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Welcome Section */}
        <View style={styles.welcomeSection}>
          <Icon name="support-agent" size={64} color={COLORS.primary} />
          <Text style={styles.welcomeTitle}>How can we help you?</Text>
          <Text style={styles.welcomeSubtitle}>
            We're here to help! Reach out to us through any of the channels below and we'll get back to you as soon as possible.
          </Text>
        </View>

        {/* Contact Options */}
        <View style={styles.contactSection}>
          <Text style={styles.sectionTitle}>Contact Us</Text>
          
          <ContactCard
            icon="chat"
            title="WhatsApp Support"
            subtitle="Chat with us on WhatsApp for quick help"
            onPress={handleWhatsAppPress}
            iconColor="#25D366"
            backgroundColor="#F0F9F0"
          />

          <ContactCard
            icon="email"
            title="Email Support"
            subtitle="Send us an email for detailed inquiries"
            onPress={handleEmailPress}
            iconColor={COLORS.primary}
            backgroundColor={COLORS.primaryLight + '20'}
          />
        </View>

        {/* Contact Info */}
        <View style={styles.infoSection}>
          <Text style={styles.sectionTitle}>Contact Information</Text>
          
          <View style={styles.infoCard}>
            <View style={styles.infoItem}>
              <Icon name="phone" size={20} color={COLORS.textSecondary} />
              <View style={styles.infoText}>
                <Text style={styles.infoLabel}>WhatsApp</Text>
                <Text style={styles.infoValue}>{supportInfo.whatsapp}</Text>
              </View>
            </View>
            
            <View style={styles.infoItem}>
              <Icon name="email" size={20} color={COLORS.textSecondary} />
              <View style={styles.infoText}>
                <Text style={styles.infoLabel}>Email</Text>
                <Text style={styles.infoValue}>{supportInfo.email}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Response Time */}
        <View style={styles.responseSection}>
          <View style={styles.responseCard}>
            <Icon name="schedule" size={24} color={COLORS.warning} />
            <View style={styles.responseText}>
              <Text style={styles.responseTitle}>Response Time</Text>
              <Text style={styles.responseSubtitle}>
                We typically respond within 24 hours during business days
              </Text>
            </View>
          </View>
        </View>

        {/* Account Management */}
        <View style={styles.accountSection}>
          <Text style={styles.sectionTitle}>Account Management</Text>
          
          <TouchableOpacity 
            style={styles.deleteAccountCard}
            onPress={() => navigation.navigate('DeleteAccount')}
          >
            <View style={styles.deleteIconContainer}>
              <Icon name="delete-forever" size={32} color={COLORS.error} />
            </View>
            <View style={styles.deleteInfo}>
              <Text style={styles.deleteTitle}>Delete Account</Text>
              <Text style={styles.deleteSubtitle}>Permanently delete your account and all data</Text>
            </View>
            <Icon name="chevron-right" size={24} color={COLORS.textLight} />
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    flex: 1,
    paddingHorizontal: SIZES.spacingLarge,
  },
  welcomeSection: {
    alignItems: 'center',
    paddingVertical: SIZES.spacingXLarge,
    paddingHorizontal: SIZES.spacingMedium,
  },
  welcomeTitle: {
    fontSize: SIZES.fontXLarge,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
    marginTop: SIZES.spacingLarge,
    marginBottom: SIZES.spacingMedium,
    textAlign: 'center',
  },
  welcomeSubtitle: {
    fontSize: SIZES.fontMedium,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
  contactSection: {
    marginBottom: SIZES.spacingXLarge,
  },
  sectionTitle: {
    fontSize: SIZES.fontLarge,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: SIZES.spacingLarge,
  },
  contactCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SIZES.spacingLarge,
    borderRadius: SIZES.radiusLarge,
    marginBottom: SIZES.spacingMedium,
    elevation: 1,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  contactIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SIZES.spacingMedium,
  },
  contactInfo: {
    flex: 1,
  },
  contactTitle: {
    fontSize: SIZES.fontLarge,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: SIZES.spacingTiny,
  },
  contactSubtitle: {
    fontSize: SIZES.fontMedium,
    color: COLORS.textSecondary,
  },
  infoSection: {
    marginBottom: SIZES.spacingXLarge,
  },
  infoCard: {
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radiusLarge,
    padding: SIZES.spacingLarge,
    elevation: 2,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SIZES.spacingMedium,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  infoText: {
    marginLeft: SIZES.spacingMedium,
    flex: 1,
  },
  infoLabel: {
    fontSize: SIZES.fontSmall,
    color: COLORS.textSecondary,
    marginBottom: SIZES.spacingTiny,
  },
  infoValue: {
    fontSize: SIZES.fontMedium,
    color: COLORS.textPrimary,
    fontWeight: '500',
  },
  responseSection: {
    marginBottom: SIZES.spacingXLarge,
  },
  responseCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radiusLarge,
    padding: SIZES.spacingLarge,
    elevation: 2,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  responseText: {
    marginLeft: SIZES.spacingMedium,
    flex: 1,
  },
  responseTitle: {
    fontSize: SIZES.fontLarge,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: SIZES.spacingTiny,
  },
  responseSubtitle: {
    fontSize: SIZES.fontMedium,
    color: COLORS.textSecondary,
  },
  accountSection: {
    marginBottom: SIZES.spacingXLarge,
  },
  deleteAccountCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radiusLarge,
    padding: SIZES.spacingLarge,
    elevation: 2,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    borderWidth: 1,
    borderColor: COLORS.error + '20',
  },
  deleteIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.error + '10',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SIZES.spacingMedium,
  },
  deleteInfo: {
    flex: 1,
  },
  deleteTitle: {
    fontSize: SIZES.fontLarge,
    fontWeight: '600',
    color: COLORS.error,
    marginBottom: SIZES.spacingTiny,
  },
  deleteSubtitle: {
    fontSize: SIZES.fontMedium,
    color: COLORS.textSecondary,
  },
});

export default HelpSupportScreen;
