import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Linking,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import DeviceInfo from 'react-native-device-info';
import CustomAppBar from '../components/CustomAppBar';
import { COLORS, SIZES } from '../constants/theme';
import SupportedBySection from '../components/camerascreen/SupportedBySection';
import TeamSection from '../components/camerascreen/TeamSection';

const AboutScreen = ({ navigation }) => {
  const [appVersion, setAppVersion] = useState('1.0.0');
  const [buildNumber, setBuildNumber] = useState('100');

  useEffect(() => {
    const getAppInfo = async () => {
      try {
        const version = await DeviceInfo.getVersion();
        const build = await DeviceInfo.getBuildNumber();
        setAppVersion(version);
        setBuildNumber(build);
      } catch (error) {
        console.error('Error getting app info:', error);
      }
    };
    getAppInfo();
  }, []);

  const appInfo = {
    name: 'PadhaQ',
    version: appVersion,
    buildNumber: buildNumber,
    description: 'AI-powered quiz generation app that helps you learn through interactive quizzes created from your study materials.',
    developer: 'Wizzyweb Pvt. Ltd.', // 'EurekaMinds Techno Pvt. Ltd.',
    website: 'https://padhaq.com',
    email: 'info@padhaq.com',
    privacyPolicy: 'https://padhaq.com/privacy-policy',
    termsOfService: 'https://padhaq.com/terms-of-service'
  };

  const handleLinkPress = (url) => {
    Linking.openURL(url).catch((err) => {// Only show error if the URL actually fails to open
    });
  };

  const InfoCard = ({ icon, title, subtitle, onPress, showChevron = true }) => (
    <TouchableOpacity 
      style={styles.infoCard} 
      onPress={onPress}
      disabled={!onPress}
    >
      <View style={styles.infoIconContainer}>
        <Icon name={icon} size={24} color={COLORS.primary} />
      </View>
      <View style={styles.infoContent}>
        <Text style={styles.infoTitle}>{title}</Text>
        <Text style={styles.infoSubtitle}>{subtitle}</Text>
      </View>
      {showChevron && onPress && (
        <Icon name="chevron-right" size={24} color={COLORS.textLight} />
      )}
    </TouchableOpacity>
  );

  const FeatureItem = ({ icon, title, description }) => (
    <View style={styles.featureItem}>
      <View style={styles.featureIcon}>
        <Icon name={icon} size={28} color={COLORS.primary} />
      </View>
      <View style={styles.featureContent}>
        <Text style={styles.featureTitle}>{title}</Text>
        <Text style={styles.featureDescription}>{description}</Text>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <CustomAppBar
        title="About"
        onBackPress={() => navigation.goBack()}
        showBackButton={true}
      />

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* App Logo & Info */}
        <View style={styles.appSection}>
          <Image 
            source={require('../../assets/images/padhaq-logo.png')}
            style={styles.appLogo}
            resizeMode="contain"
          />
          <Text style={styles.appName}>{appInfo.name}</Text>
          <Text style={styles.appVersion}>Version {appInfo.version}</Text>
          <Text style={styles.appDescription}>{appInfo.description}</Text>
        </View>

        {/* Key Features */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Key Features</Text>
          <View style={styles.featuresContainer}>
            <FeatureItem
              icon="camera-alt"
              title="Smart Image Scanning"
              description="Convert your study materials into quizzes using AI-powered image recognition"
            />
            <FeatureItem
              icon="quiz"
              title="AI Quiz Generation"
              description="Generate personalized quizzes from your scanned content instantly"
            />
            <FeatureItem
              icon="analytics"
              title="Performance Tracking"
              description="Track your learning progress with detailed analytics and insights"
            />
            <FeatureItem
              icon="history"
              title="Quiz History"
              description="Access all your previous quizzes and review your answers anytime"
            />
          </View>
        </View>

        {/* App Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>App Information</Text>
          
          <InfoCard
            icon="info"
            title="Version"
            subtitle={`${appInfo.version} (Build ${appInfo.buildNumber})`}
            showChevron={false}
          />
          
          <InfoCard
            icon="language"
            title="Website"
            subtitle={appInfo.website}
            onPress={() => handleLinkPress(appInfo.website)}
          />
          
          <InfoCard
            icon="email"
            title="Contact"
            subtitle={appInfo.email}
            onPress={() => handleLinkPress(`mailto:${appInfo.email}?subject=PadhaQ App Support`)}
          />
        </View>

        {/* Legal */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Legal</Text>
          
          <InfoCard
            icon="privacy-tip"
            title="Privacy Policy"
            subtitle="Learn how we protect your data"
            onPress={() => handleLinkPress(appInfo.privacyPolicy)}
          />
          
          {/* <InfoCard
            icon="description"
            title="Terms of Service"
            subtitle="Read our terms and conditions"
            onPress={() => handleLinkPress(appInfo.termsOfService)}
          /> */}
        </View>

        {/* Developer Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Developer</Text>
          
          {/* Supported By Section */}
          <SupportedBySection />

          {/* Team Section */}
          <TeamSection />
        </View>

        {/* Credits */}
        {/* <View style={styles.section}>
          <Text style={styles.sectionTitle}>Credits</Text>
          <View style={styles.creditsContainer}>
            <View style={styles.creditItem}>
              <Icon name="favorite" size={20} color={COLORS.error} />
              <Text style={styles.creditText}>Made with love by EurekaMinds Team</Text>
            </View>
            <View style={styles.creditItem}>
              <Icon name="auto-awesome" size={20} color={COLORS.warning} />
              <Text style={styles.creditText}>Supported by Wizzyweb Pvt. Ltd.</Text>
            </View>
            <View style={styles.creditItem}>
              <Icon name="phone-android" size={20} color={COLORS.success} />
              <Text style={styles.creditText}>Built with React Native</Text>
            </View>
          </View>
        </View> */}

        {/* Copyright */}
        <View style={styles.copyrightSection}>
          <Text style={styles.copyrightText}>
            © {new Date().getFullYear()} PadhaQ Pvt. Ltd.
          </Text>
          <Text style={styles.copyrightText}>
            All rights reserved.
          </Text>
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
  appSection: {
    alignItems: 'center',
    paddingVertical: SIZES.spacingXLarge,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
    marginBottom: SIZES.spacingLarge,
  },
  appLogo: {
    width: 100,
    height: 100,
    marginBottom: SIZES.spacingMedium,
  },
  appName: {
    fontSize: SIZES.fontXXLarge,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: SIZES.spacingTiny,
  },
  appVersion: {
    fontSize: SIZES.fontMedium,
    color: COLORS.textSecondary,
    marginBottom: SIZES.spacingLarge,
  },
  appDescription: {
    fontSize: SIZES.fontMedium,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: SIZES.spacingMedium,
  },
  section: {
    marginBottom: SIZES.spacingXLarge,
  },
  sectionTitle: {
    fontSize: SIZES.fontLarge,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: SIZES.spacingLarge,
  },
  featuresContainer: {
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radiusLarge,
    padding: SIZES.spacingLarge,
    elevation: 2,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: SIZES.spacingLarge,
  },
  featureIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.primaryLight + '20',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SIZES.spacingMedium,
  },
  featureContent: {
    flex: 1,
  },
  featureTitle: {
    fontSize: SIZES.fontMedium,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: SIZES.spacingTiny,
  },
  featureDescription: {
    fontSize: SIZES.fontSmall,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
  infoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radiusMedium,
    padding: SIZES.spacingLarge,
    marginBottom: SIZES.spacingMedium,
    elevation: 1,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  infoIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.primaryLight + '20',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SIZES.spacingMedium,
  },
  infoContent: {
    flex: 1,
  },
  infoTitle: {
    fontSize: SIZES.fontMedium,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: SIZES.spacingTiny,
  },
  infoSubtitle: {
    fontSize: SIZES.fontSmall,
    color: COLORS.textSecondary,
  },
  creditsContainer: {
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radiusLarge,
    padding: SIZES.spacingLarge,
    elevation: 2,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  creditItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SIZES.spacingMedium,
  },
  creditText: {
    fontSize: SIZES.fontMedium,
    color: COLORS.textSecondary,
    marginLeft: SIZES.spacingMedium,
  },
  copyrightSection: {
    alignItems: 'center',
    paddingVertical: SIZES.spacingXLarge,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
    marginTop: SIZES.spacingLarge,
  },
  copyrightText: {
    fontSize: SIZES.fontSmall,
    color: COLORS.textLight,
    textAlign: 'center',
  },
});

export default AboutScreen;
