import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Dimensions,
  Modal,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useTranslation } from 'react-i18next';
import i18n from '../../i18n';
import { COLORS } from '../../constants/theme';
import { getTranslatedExamData } from '../../data/examData';

const { height: screenHeight } = Dimensions.get('window');

const LanguageSelectionBottomSheet = ({ 
  isVisible, 
  onClose, 
  onSelectLanguage, 
  selectedLanguage 
}) => {
  const { t } = useTranslation();
  const translatedExamData = useMemo(() => getTranslatedExamData(t), [t]);
  
  // Get filtered languages: user's preferred language + English, Hindi, Urdu
  const getFilteredLanguages = useMemo(() => {
    const currentLang = i18n.language || 'en';
    const languageMap = {
      'en': 'english',
      'hi': 'hindi',
      'bn': 'bengali',
      'mr': 'marathi',
      'ta': 'tamil',
      'te': 'telugu',
      'ur': 'urdu',
    };
    
    const preferredLanguageId = languageMap[currentLang] || 'english';
    const alwaysShow = ['english', 'hindi', 'urdu']; // English, Hindi, and Urdu are always shown
    
    // Filter languages: preferred + alwaysShow (avoid duplicates)
    const filtered = translatedExamData.languages.filter(lang => {
      return lang.id === preferredLanguageId || alwaysShow.includes(lang.id);
    });
    
    // Sort: preferred language first (if not in alwaysShow), then alwaysShow languages
    const sorted = [];
    const preferred = filtered.find(lang => lang.id === preferredLanguageId);
    if (preferred && !alwaysShow.includes(preferredLanguageId)) {
      sorted.push(preferred);
    }
    alwaysShow.forEach(id => {
      const lang = filtered.find(l => l.id === id);
      if (lang) sorted.push(lang);
    });
    
    return sorted;
  }, [translatedExamData, t]);
  const renderLanguageItem = ({ item }) => (
    <TouchableOpacity
      style={[
        styles.languageItem,
        selectedLanguage?.id === item.id && styles.selectedLanguageItem
      ]}
      onPress={() => {
        onSelectLanguage(item);
        onClose();
      }}
    >
      <View style={styles.languageIconContainer}>
        <Text style={styles.languageFlag}>{item.flag}</Text>
      </View>
      <Text style={[
        styles.languageName,
        selectedLanguage?.id === item.id && styles.selectedLanguageName
      ]}>
        {item.name}
      </Text>
      {selectedLanguage?.id === item.id && (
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
      <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={onClose}>
        <View style={styles.bottomSheet}>
        {/* Handle */}
        <View style={styles.handle} />
        
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Select Language</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Icon name="close" size={24} color="#666" />
          </TouchableOpacity>
        </View>

        {/* Info */}
        <View style={styles.infoContainer}>
          <Icon name="information-circle-outline" size={20} color={COLORS.primary} />
          <Text style={styles.infoText}>
            Choose your preferred language for quiz questions and interface
          </Text>
        </View>

        {/* Language List */}
        <FlatList
          data={getFilteredLanguages}
          renderItem={renderLanguageItem}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          style={styles.languageList}
          numColumns={1}
        />
      </View>
      </TouchableOpacity>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  bottomSheet: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: screenHeight * 0.6,
    paddingBottom: 20,
  },
  handle: {
    width: 40,
    height: 4,
    backgroundColor: '#DDD',
    borderRadius: 2,
    alignSelf: 'center',
    marginTop: 8,
    marginBottom: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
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
    borderRadius: 8,
    marginBottom: 16,
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
    flex: 1,
    lineHeight: 18,
  },
  languageList: {
    paddingHorizontal: 20,
  },
  languageItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
    backgroundColor: '#FAFAFA',
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  selectedLanguageItem: {
    backgroundColor: `${COLORS.primary}10`,
    borderColor: COLORS.primary,
  },
  languageIconContainer: {
    width: 40,
    height: 40,
    backgroundColor: '#FFF',
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  languageFlag: {
    fontSize: 24,
  },
  languageName: {
    flex: 1,
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
  },
  selectedLanguageName: {
    color: COLORS.primary,
    fontWeight: '600',
  },
});

export default LanguageSelectionBottomSheet; 