import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, Linking } from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome';

const SupportedBySection = () => {
  const handleWizzyWebPress = () => {
    Linking.openURL('https://www.wizzyweb.com/').catch(err => {
      console.error('Failed to open URL:', err);
    });
  };

  return (
    <View style={styles.supportedByContainer}>
      <TouchableOpacity 
        style={styles.supportedByHeader}
        onPress={handleWizzyWebPress}
        activeOpacity={0.7}
      >
        <Text style={styles.supportedByLabel}>Supported by </Text>
        <Icon name="heart" size={18} color="#FF6B6B" />
        <View style={styles.logoContainer}>
          <Image 
            source={require('../../../assets/images/wizzyweb-logo.png')}
            style={styles.logoImage}
            resizeMode="contain"
            onError={(error) => {
              console.log('Logo image not found, using fallback');
            }}
          />
        </View>
        <Text style={styles.supportedByCompany}> Wizzy Web</Text>
        <Icon name="external-link" size={14} color="#666666" style={styles.linkIcon} />
      </TouchableOpacity>
      <View style={styles.thankYouContainer}>
        <Text style={styles.thankYouText}>
          🙏 A Heartfelt Thank You
        </Text>
        <Text style={styles.thankYouMessage}>
          In the initial stages of our startup, Wizzy Web came forward to support us when we needed it most. While we built PadhaQ from scratch, without your invaluable help, we couldn't have brought this vision to life in the real world.
        </Text>
        <View style={styles.supportList}>
          <Text style={styles.supportItem}>• Backend Development</Text>
          <Text style={styles.supportItem}>• DevOps & Server Configuration</Text>
          <Text style={styles.supportItem}>• WhatsApp API Integration</Text>
          <Text style={styles.supportItem}>• Technical Development Support</Text>
        </View>
        <Text style={styles.thankYouFooter}>
          Your expertise, dedication, and belief in our mission made this app possible. We are forever grateful! 💙
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  supportedByContainer: {
    marginTop: 20,
    marginBottom: 10,
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E8E8E8',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  supportedByHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: '#FAFAFA',
  },
  logoContainer: {
    marginHorizontal: 8,
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoImage: {
    width: 32,
    height: 32,
    borderRadius: 16,
  },
  linkIcon: {
    marginLeft: 6,
  },
  supportedByLabel: {
    fontSize: 13,
    color: '#666666',
    fontWeight: '500',
  },
  supportedByCompany: {
    fontSize: 14,
    color: '#333333',
    fontWeight: '700',
  },
  thankYouContainer: {
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  thankYouText: {
    fontSize: 16,
    color: '#333333',
    fontWeight: '700',
    marginBottom: 12,
    textAlign: 'center',
  },
  thankYouMessage: {
    fontSize: 13,
    color: '#555555',
    lineHeight: 20,
    marginBottom: 16,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  supportList: {
    marginLeft: 8,
    marginBottom: 10,
  },
  supportItem: {
    fontSize: 12,
    color: '#666666',
    lineHeight: 20,
    marginBottom: 4,
  },
  thankYouFooter: {
    fontSize: 12,
    color: '#666666',
    fontStyle: 'italic',
    textAlign: 'center',
    marginTop: 8,
  },
});

export default SupportedBySection;

