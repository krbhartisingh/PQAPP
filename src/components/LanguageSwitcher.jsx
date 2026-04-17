import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  FlatList,
  Dimensions,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import Icon from 'react-native-vector-icons/Ionicons';
import { COLORS } from '../constants/theme';
import { changeLanguage, getSupportedLanguages } from '../i18n';

const { height: screenHeight } = Dimensions.get('window');

// Map language codes to flag emojis
const languageFlags = {
  'en': '🇬🇧',
  'hi': '🇮🇳',
  'bn': '🇧🇩',
  'mr': '🇮🇳',
  'ta': '🇮🇳',
  'te': '🇮🇳',
};

// Get languages with flags
const getLanguagesWithFlags = () => {
  return getSupportedLanguages().map(lang => ({
    ...lang,
    flag: languageFlags[lang.code] || '🌐',
  }));
};

const LanguageSwitcher = ({ isVisible, onClose, onLanguageChange }) => {
  const { t, i18n } = useTranslation();
  const [selectedLanguage, setSelectedLanguage] = useState(i18n.language);

  // Sync selected language when modal opens or language changes
  useEffect(() => {
    if (isVisible) {
      setSelectedLanguage(i18n.language);
    }
  }, [isVisible, i18n.language]);

  const handleLanguageSelect = async (languageCode) => {
    const success = await changeLanguage(languageCode);
    if (success) {
      setSelectedLanguage(languageCode);
      if (onLanguageChange) {
        onLanguageChange(languageCode);
      }
      onClose();
    }
  };

  const renderLanguageItem = ({ item }) => (
    <TouchableOpacity
      style={[
        styles.languageItem,
        selectedLanguage === item.code && styles.selectedLanguageItem,
      ]}
      onPress={() => handleLanguageSelect(item.code)}
    >
      <View style={styles.languageIconContainer}>
        <Text style={styles.languageFlag}>{item.flag}</Text>
      </View>
      <View style={styles.languageInfo}>
        <Text
          style={[
            styles.languageNativeName,
            selectedLanguage === item.code && styles.selectedLanguageText,
          ]}
        >
          {item.nativeName}
        </Text>
        <Text style={styles.languageName}>{item.name}</Text>
      </View>
      {selectedLanguage === item.code && (
        <Icon name="checkmark-circle" size={24} color={COLORS.primary} />
      )}
    </TouchableOpacity>
  );

  return (
    <Modal
      visible={isVisible}
      transparent={true}
      animationType="slide"
      onRequestClose={onClose}
    >
      <TouchableOpacity
        style={styles.overlay}
        activeOpacity={1}
        onPress={onClose}
      >
        <View style={styles.bottomSheet}>
          {/* Handle */}
          <View style={styles.handle} />

          {/* Header */}
          <View style={styles.header}>
            <Icon name="globe-outline" size={24} color={COLORS.primary} />
            <Text style={styles.headerTitle}>
              {t('common.language')}
            </Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Icon name="close" size={24} color="#666" />
            </TouchableOpacity>
          </View>

          {/* Info */}
          <View style={styles.infoContainer}>
            <Icon
              name="information-circle-outline"
              size={20}
              color={COLORS.primary}
            />
            <Text style={styles.infoText}>
              {t('profile.languagePreference')}
            </Text>
          </View>

          {/* Language List */}
          <FlatList
            data={getLanguagesWithFlags()}
            renderItem={renderLanguageItem}
            keyExtractor={(item) => item.code}
            showsVerticalScrollIndicator={false}
            style={styles.languageList}
          />
        </View>
      </TouchableOpacity>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  bottomSheet: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 12,
    paddingBottom: 34,
    maxHeight: screenHeight * 0.6,
  },
  handle: {
    width: 40,
    height: 4,
    backgroundColor: '#E0E0E0',
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  headerTitle: {
    flex: 1,
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginLeft: 12,
  },
  closeButton: {
    padding: 4,
  },
  infoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: `${COLORS.primary}10`,
    marginHorizontal: 20,
    marginTop: 16,
    borderRadius: 8,
  },
  infoText: {
    flex: 1,
    fontSize: 13,
    color: COLORS.primary,
    marginLeft: 8,
  },
  languageList: {
    marginTop: 16,
    paddingHorizontal: 20,
  },
  languageItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedLanguageItem: {
    backgroundColor: `${COLORS.primary}15`,
    borderColor: COLORS.primary,
  },
  languageIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  languageFlag: {
    fontSize: 28,
  },
  languageInfo: {
    flex: 1,
  },
  languageNativeName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  languageName: {
    fontSize: 13,
    color: '#666',
  },
  selectedLanguageText: {
    color: COLORS.primary,
  },
});

export default LanguageSwitcher;

