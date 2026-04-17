import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  Switch,
  ActivityIndicator,
  Modal,
  TextInput,
  Dimensions
} from 'react-native';
import { useTranslation } from 'react-i18next';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { ProfileService } from '../services/ProfileService';
import { AuthService } from '../services/AuthService';
import { COLORS, SIZES } from '../constants/theme';
import LanguageSwitcher from '../components/LanguageSwitcher';
import { getCurrentLanguage } from '../i18n';

const { width } = Dimensions.get('window');

const ProfileScreen = ({ navigation }) => {
  const { t } = useTranslation();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editedProfile, setEditedProfile] = useState({});
  const [showLanguagePicker, setShowLanguagePicker] = useState(false);
  const [currentLanguage, setCurrentLanguage] = useState('en');

  useEffect(() => {
    loadProfile();
    // Load current language
    const lang = getCurrentLanguage();
    setCurrentLanguage(lang);
  }, []);

  const loadProfile = async () => {
    try {
      setLoading(true);
      const response = await ProfileService.getProfile();
      
      if (response.success) {
        setProfile(response.data);
      } else {
        // Check if it's an authentication error
        if (response.status === 401) {
          handleAuthError();
          return;
        }
        Alert.alert(t('common.error'), response.message || t('profile.failedToLoadProfile'));
      }
    } catch (error) {
      // Check if it's an authentication error
      if (error.status === 401) {
        handleAuthError();
        return;
      }
      Alert.alert(t('common.error'), t('profile.failedToLoadProfile'));
    } finally {
      setLoading(false);
    }
  };

  const handleEditProfile = () => {
    setEditedProfile({ ...profile });
    setEditModalVisible(true);
  };

  const handleSaveProfile = async () => {
    try {
      const response = await ProfileService.updateProfile(editedProfile);
      
      if (response.success) {
        setProfile(response.data);
        setEditModalVisible(false);
        Alert.alert(t('common.success'), t('profile.profileUpdated'));
      } else {
        // Check if it's an authentication error
        if (response.status === 401) {
          handleAuthError();
          return;
        }
        Alert.alert(t('common.error'), response.message || t('profile.failedToUpdateProfile'));
      }
    } catch (error) {
      // Check if it's an authentication error
      if (error.status === 401) {
        handleAuthError();
        return;
      }
      Alert.alert(t('common.error'), t('profile.failedToUpdateProfile'));
    }
  };

  const handleToggleNotifications = async () => {
    try {
      const updatedPreferences = {
        ...profile.preferences,
        notifications: !profile.preferences.notifications
      };
      
      const response = await ProfileService.updateProfile({
        preferences: updatedPreferences
      });
      
      if (response.success) {
        setProfile(response.data);
      } else {
        // Check if it's an authentication error
        if (response.status === 401) {
          handleAuthError();
          return;
        }
        Alert.alert(t('common.error'), response.message || t('profile.failedToUpdateNotifications'));
      }
    } catch (error) {
      // Check if it's an authentication error
      if (error.status === 401) {
        handleAuthError();
        return;
      }
      Alert.alert(t('common.error'), t('profile.failedToUpdateNotifications'));
    }
  };

  const handleAuthError = () => {
    Alert.alert(
      t('profile.accountIssue'),
      t('profile.accountDeactivatedMessage'),
      [
        { 
          text: t('profile.loginAgain'), 
          onPress: async () => {
            try {
              // Clear all auth data and trigger immediate auth check
              await AuthService.logout();
              if (global.triggerAuthCheck) {
                global.triggerAuthCheck(true); // Force server validation
              }
              // Navigation will be handled by the auth context
            } catch (error) {}
          }
        }
      ],
      { cancelable: false } // Make it non-dismissible
    );
  };

  const handleLogout = () => {
    Alert.alert(
      t('common.logout'),
      t('profile.logoutConfirm'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        { 
          text: t('common.logout'), 
          style: 'destructive',
          onPress: async () => {
            try {
              await AuthService.logout();
              // Navigation will be handled by the auth context
            } catch (error) {
              Alert.alert(t('common.error'), t('profile.failedToLogout'));
            }
          }
        }
      ]
    );
  };

  const ProfileCard = () => (
    <View style={styles.profileCard}>
      <View style={styles.profileHeader}>
        <View style={styles.avatarContainer}>
          <Icon name="account-circle" size={60} color={COLORS.primary} />
        </View>
        <View style={styles.profileInfo}>
          <Text style={styles.userName}>{profile.name}</Text>
          <Text style={styles.userPhone}>{profile.phone}</Text>
          <View style={styles.levelContainer}>
            <Icon name="verified-user" size={16} color={COLORS.success} />
            <Text style={styles.userStatus}>{profile.accountStatus}</Text>
          </View>
        </View>
        <TouchableOpacity style={styles.editButton} onPress={handleEditProfile}>
          <Icon name="edit" size={20} color={COLORS.primary} />
        </TouchableOpacity>
      </View>
      
      <View style={styles.statsContainer}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{profile.stats?.totalQuizzes || 0}</Text>
          <Text style={styles.statLabel}>{t('profile.totalQuizzes')}</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{profile.stats?.averageScore || 0}%</Text>
          <Text style={styles.statLabel}>{t('profile.averageScore')}</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{profile.stats?.quizzesGenerated || 0}</Text>
          <Text style={styles.statLabel}>{t('profile.quizzesGenerated')}</Text>
        </View>
      </View>
    </View>
  );

  const WalletSection = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{t('profile.wallet')}</Text>
      <View style={styles.walletContainer}>
        <View style={styles.walletItem}>
          <Icon name="monetization-on" size={20} color={COLORS.warning} />
          <Text style={styles.walletLabel}>{t('profile.coins')}</Text>
          <Text style={styles.walletValue}>{profile.wallet?.coins || 0}</Text>
        </View>
        <View style={styles.walletItem}>
          <Icon name="credit-card" size={20} color={COLORS.primary} />
          <Text style={styles.walletLabel}>{t('profile.credits')}</Text>
          <Text style={styles.walletValue}>{profile.wallet?.credits || 0}</Text>
        </View>
        <View style={styles.walletItem}>
          <Icon name="quiz" size={20} color={COLORS.success} />
          <Text style={styles.walletLabel}>{t('profile.quizCredits')}</Text>
          <Text style={styles.walletValue}>{profile.wallet?.quizGenerationCredits || 0}</Text>
        </View>
      </View>
    </View>
  );

  const SettingsSection = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{t('profile.accountSettings')}</Text>
      
      <TouchableOpacity 
        style={styles.settingItem}
        onPress={() => setShowLanguagePicker(true)}
      >
        <View style={styles.settingLeft}>
          <Icon name="language" size={20} color={COLORS.primary} />
          <Text style={styles.settingText}>{t('common.language')}</Text>
        </View>
        <View style={styles.settingRight}>
          <Text style={styles.settingValue}>
            {currentLanguage === 'hi' ? t('profile.hindi') : 
             currentLanguage === 'bn' ? t('profile.bengali') :
             currentLanguage === 'mr' ? t('profile.marathi') :
             currentLanguage === 'ta' ? t('profile.tamil') :
             currentLanguage === 'te' ? t('profile.telugu') :
             t('profile.english')}
          </Text>
          <Icon name="chevron-right" size={20} color={COLORS.textLight} />
        </View>
      </TouchableOpacity>

      <TouchableOpacity 
        style={styles.settingItem}
        onPress={() => navigation.navigate('HelpSupport')}
      >
        <View style={styles.settingLeft}>
          <Icon name="help" size={20} color={COLORS.primary} />
          <Text style={styles.settingText}>{t('help.helpSupport')}</Text>
        </View>
        <Icon name="chevron-right" size={20} color={COLORS.textLight} />
      </TouchableOpacity>

      <TouchableOpacity 
        style={styles.settingItem}
        onPress={() => navigation.navigate('About')}
      >
        <View style={styles.settingLeft}>
          <Icon name="info" size={20} color={COLORS.primary} />
          <Text style={styles.settingText}>{t('common.about')}</Text>
        </View>
        <Icon name="chevron-right" size={20} color={COLORS.textLight} />
      </TouchableOpacity>

      <TouchableOpacity style={styles.settingItem} onPress={handleLogout}>
        <View style={styles.settingLeft}>
          <Icon name="logout" size={20} color={COLORS.error} />
          <Text style={[styles.settingText, { color: COLORS.error }]}>{t('common.logout')}</Text>
        </View>
      </TouchableOpacity>
    </View>
  );

  const EditProfileModal = () => (
    <Modal
      visible={editModalVisible}
      transparent={true}
      animationType="slide"
      onRequestClose={() => setEditModalVisible(false)}
    >
      <View style={styles.modalContainer}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{t('profile.editProfile')}</Text>
            <TouchableOpacity onPress={() => setEditModalVisible(false)}>
              <Icon name="close" size={24} color={COLORS.textPrimary} />
            </TouchableOpacity>
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>{t('profile.name')}</Text>
            <TextInput
              style={styles.input}
              value={editedProfile.name}
              onChangeText={(text) => setEditedProfile({ ...editedProfile, name: text })}
              placeholder={t('profile.enterYourName')}
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>{t('profile.phone')}</Text>
            <TextInput
              style={[styles.input, styles.inputDisabled]}
              value={editedProfile.phone}
              placeholder={t('profile.phoneNumber')}
              editable={false}
            />
            <Text style={styles.inputHint}>{t('profile.phoneNumberCannotBeChanged')}</Text>
          </View>

          <View style={styles.modalActions}>
            <TouchableOpacity 
              style={[styles.modalButton, styles.cancelButton]}
              onPress={() => setEditModalVisible(false)}
            >
              <Text style={styles.cancelButtonText}>{t('common.cancel')}</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.modalButton, styles.saveButton]}
              onPress={handleSaveProfile}
            >
              <Text style={styles.saveButtonText}>{t('common.save')}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );

  if (loading) {
    return (
      <View style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>{t('profile.loadingProfile')}</Text>
        </View>
      </View>
    );
  }

  if (!profile) {
    return (
      <View style={styles.container}>
        {/* <View style={styles.errorContainer}>
          <Icon name="error" size={48} color={COLORS.error} />
          <Text style={styles.errorText}>Failed to load profile</Text>
          <TouchableOpacity style={styles.retryButton} onPress={loadProfile}>
            <Text style={styles.retryButtonText}>Try Again</Text>
          </TouchableOpacity>
        </View> */}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <ProfileCard />
        <WalletSection />
        <SettingsSection />
      </ScrollView>

      <EditProfileModal />
      
      {/* Language Switcher Modal */}
      <LanguageSwitcher
        isVisible={showLanguagePicker}
        onClose={() => setShowLanguagePicker(false)}
        onLanguageChange={(lang) => {
          setCurrentLanguage(lang);
          // Optionally reload profile or show success message
          Alert.alert(
            t('success.updated'),
            t('profile.languagePreference') + ' ' + t('success.updated').toLowerCase()
          );
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SIZES.spacingLarge,
    paddingVertical: SIZES.spacingLarge,
    elevation: 4,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  headerTitle: {
    fontSize: SIZES.fontLarge,
    fontWeight: '600',
    color: COLORS.textWhite,
  },
  content: {
    flex: 1,
    paddingHorizontal: SIZES.spacingLarge,
    paddingTop: SIZES.spacingLarge,
    paddingBottom: SIZES.spacingLarge,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: SIZES.spacingMedium,
    fontSize: SIZES.fontMedium,
    color: COLORS.textSecondary,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SIZES.spacingLarge,
  },
  errorText: {
    fontSize: SIZES.fontMedium,
    color: COLORS.error,
    marginTop: SIZES.spacingMedium,
    textAlign: 'center',
  },
  retryButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SIZES.spacingLarge,
    paddingVertical: SIZES.spacingMedium,
    borderRadius: SIZES.radiusMedium,
    marginTop: SIZES.spacingLarge,
  },
  retryButtonText: {
    color: COLORS.textWhite,
    fontSize: SIZES.fontMedium,
    fontWeight: '600',
  },
  profileCard: {
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radiusLarge,
    padding: SIZES.spacingLarge,
    marginBottom: SIZES.spacingLarge,
    elevation: 2,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SIZES.spacingLarge,
  },
  avatarContainer: {
    marginRight: SIZES.spacingMedium,
  },
  profileInfo: {
    flex: 1,
  },
  userName: {
    fontSize: SIZES.fontLarge,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: SIZES.spacingTiny,
  },
  userPhone: {
    fontSize: SIZES.fontSmall,
    color: COLORS.textSecondary,
    marginBottom: SIZES.spacingTiny,
  },
  levelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  userStatus: {
    fontSize: SIZES.fontSmall,
    color: COLORS.success,
    marginLeft: SIZES.spacingTiny,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  editButton: {
    padding: SIZES.spacingSmall,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: SIZES.spacingLarge,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: SIZES.fontXLarge,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: SIZES.spacingTiny,
  },
  statLabel: {
    fontSize: SIZES.fontSmall,
    color: COLORS.textSecondary,
  },
  section: {
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radiusLarge,
    padding: SIZES.spacingLarge,
    marginBottom: SIZES.spacingLarge,
    elevation: 2,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  sectionTitle: {
    fontSize: SIZES.fontLarge,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: SIZES.spacingLarge,
  },
  walletContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  walletItem: {
    alignItems: 'center',
    flex: 1,
  },
  walletLabel: {
    fontSize: SIZES.fontSmall,
    color: COLORS.textSecondary,
    marginTop: SIZES.spacingTiny,
  },
  walletValue: {
    fontSize: SIZES.fontLarge,
    color: COLORS.textPrimary,
    fontWeight: 'bold',
    marginTop: SIZES.spacingTiny,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: SIZES.spacingMedium,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingText: {
    fontSize: SIZES.fontMedium,
    color: COLORS.textPrimary,
    marginLeft: SIZES.spacingMedium,
  },
  settingRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingValue: {
    fontSize: SIZES.fontMedium,
    color: COLORS.textSecondary,
    marginRight: SIZES.spacingSmall,
    textTransform: 'capitalize',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContent: {
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radiusLarge,
    padding: SIZES.spacingLarge,
    width: width * 0.9,
    maxWidth: 400,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SIZES.spacingLarge,
  },
  modalTitle: {
    fontSize: SIZES.fontLarge,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  inputContainer: {
    marginBottom: SIZES.spacingLarge,
  },
  inputLabel: {
    fontSize: SIZES.fontMedium,
    color: COLORS.textPrimary,
    marginBottom: SIZES.spacingSmall,
    fontWeight: '500',
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: SIZES.radiusMedium,
    paddingHorizontal: SIZES.spacingMedium,
    paddingVertical: SIZES.spacingMedium,
    fontSize: SIZES.fontMedium,
    color: COLORS.textPrimary,
  },
  inputDisabled: {
    backgroundColor: COLORS.backgroundLight,
    color: COLORS.textSecondary,
  },
  inputHint: {
    fontSize: SIZES.fontSmall,
    color: COLORS.textSecondary,
    marginTop: SIZES.spacingTiny,
    fontStyle: 'italic',
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: SIZES.spacingLarge,
  },
  modalButton: {
    flex: 1,
    paddingVertical: SIZES.spacingMedium,
    borderRadius: SIZES.radiusMedium,
    alignItems: 'center',
    marginHorizontal: SIZES.spacingSmall,
  },
  cancelButton: {
    backgroundColor: COLORS.backgroundDark,
  },
  saveButton: {
    backgroundColor: COLORS.primary,
  },
  cancelButtonText: {
    color: COLORS.textPrimary,
    fontSize: SIZES.fontMedium,
    fontWeight: '600',
  },
  saveButtonText: {
    color: COLORS.textWhite,
    fontSize: SIZES.fontMedium,
    fontWeight: '600',
  },
});

export default ProfileScreen; 