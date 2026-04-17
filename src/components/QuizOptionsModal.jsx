import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Dimensions,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useTranslation } from 'react-i18next';
import i18n from '../i18n';
import { COLORS, SIZES } from '../constants/theme';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');
const SHEET_HEIGHT = SCREEN_HEIGHT * 0.95;

export const QuizOptionsModal = ({
  isVisible,
  onClose,
  onGenerate,
  isLoading = false,
}) => {
  const { t } = useTranslation();
  const [selectedQuestionCount, setSelectedQuestionCount] = useState(5);
  const [selectedTimePerQuestion, setSelectedTimePerQuestion] = useState(60);
  const [selectedLanguage, setSelectedLanguage] = useState('english');
  const [selectedDifficulty, setSelectedDifficulty] = useState('medium');

  const slideAnim = useRef(new Animated.Value(SHEET_HEIGHT)).current;
  const overlayOpacity = useRef(new Animated.Value(0)).current;

  const questionCountOptions = [5, 10, 15, 20, 25, 30];
  const timeOptions = [
    { value: 30, label: t('quiz.timeOptions.30seconds') },
    { value: 60, label: t('quiz.timeOptions.1minute') },
    { value: 120, label: t('quiz.timeOptions.2minutes') },
  ];
  // Map i18n language codes to quiz language values
  const getLanguageFromPreference = () => {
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
    return languageMap[currentLang] || 'english';
  };

  // Get all available language options
  const getAllLanguageOptions = () => {
    return [
      { value: 'english', label: t('quiz.languageOptions.english') },
      { value: 'hindi', label: t('quiz.languageOptions.hindi') },
      { value: 'urdu', label: t('quiz.languageOptions.urdu') },
      { value: 'bengali', label: t('quiz.languageOptions.bengali') },
      { value: 'marathi', label: t('quiz.languageOptions.marathi') },
      { value: 'tamil', label: t('quiz.languageOptions.tamil') },
      { value: 'telugu', label: t('quiz.languageOptions.telugu') },
      { value: 'gujarati', label: t('quiz.languageOptions.gujarati') },
      { value: 'kannada', label: t('quiz.languageOptions.kannada') },
      { value: 'malayalam', label: t('quiz.languageOptions.malayalam') },
      { value: 'odia', label: t('quiz.languageOptions.odia') },
      { value: 'punjabi', label: t('quiz.languageOptions.punjabi') },
      { value: 'assamese', label: t('quiz.languageOptions.assamese') },
    ];
  };

  // Get filtered language options: user's preferred language + English, Hindi, Urdu
  const getLanguageOptions = () => {
    const preferredLang = getLanguageFromPreference();
    const allOptions = getAllLanguageOptions();
    
    // Always include English, Hindi, Urdu
    const alwaysShow = ['english', 'hindi', 'urdu'];
    
    // Get preferred language option
    const preferredOption = allOptions.find(opt => opt.value === preferredLang);
    
    // Combine: preferred language (if not already in alwaysShow) + alwaysShow languages
    const filteredOptions = [];
    
    // Add preferred language first if it's not in alwaysShow
    if (preferredOption && !alwaysShow.includes(preferredLang)) {
      filteredOptions.push(preferredOption);
    }
    
    // Add alwaysShow languages
    alwaysShow.forEach(langValue => {
      const option = allOptions.find(opt => opt.value === langValue);
      if (option) {
        filteredOptions.push(option);
      }
    });
    
    return filteredOptions;
  };

  const languageOptions = getLanguageOptions();
  
  const difficultyOptions = [
    { value: 'basic', label: t('quiz.difficultyOptions.basic') },
    { value: 'medium', label: t('quiz.difficultyOptions.medium') },
    { value: 'hard', label: t('quiz.difficultyOptions.hard') },
  ];

  useEffect(() => {
    if (isVisible) {
      // Auto-select language based on user's language preference
      const preferredLanguage = getLanguageFromPreference();
      setSelectedLanguage(preferredLanguage);
      showSheet();
    } else {
      hideSheet();
    }
  }, [isVisible]);

  const showSheet = () => {
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(overlayOpacity, {
        toValue: 0.5,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const hideSheet = () => {
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: SHEET_HEIGHT,
        duration: 250,
        useNativeDriver: true,
      }),
      Animated.timing(overlayOpacity, {
        toValue: 0,
        duration: 250,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const handleGenerate = () => {
    const options = {
      numberOfQuestions: selectedQuestionCount,
      timePerQuestion: selectedTimePerQuestion,
      language: selectedLanguage,
      difficulty: selectedDifficulty,
    };
    onGenerate(options);
  };


  if (!isVisible) return null;

  return (
    <View style={styles.container}>
      <Animated.View
        style={[
          styles.overlay,
          { opacity: overlayOpacity }
        ]}
      >
        <TouchableOpacity
          style={styles.overlayTouch}
          onPress={onClose}
          activeOpacity={1}
        />
      </Animated.View>

      <Animated.View
        style={[
          styles.sheet,
          {
            transform: [{ translateY: slideAnim }]
          }
        ]}
      >
        <View style={styles.header}>
          <Text style={styles.title}>{t('quiz.quizOptions')}</Text>
          <TouchableOpacity
            style={styles.closeButton}
            onPress={onClose}
          >
            <Icon name="close" size={24} color="#666666" />
          </TouchableOpacity>
        </View>

        <KeyboardAvoidingView 
          style={styles.keyboardAvoidingView}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={0}
        >
          <ScrollView 
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* Number of Questions */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>{t('quiz.numberOfQuestions')}</Text>
              <View style={styles.questionCountRow}>
                {questionCountOptions.map((count) => (
                  <TouchableOpacity
                    key={count}
                    style={[
                      styles.questionCountCircle,
                      selectedQuestionCount === count && styles.questionCountCircleSelected
                    ]}
                    onPress={() => setSelectedQuestionCount(count)}
                    activeOpacity={0.7}
                  >
                    <Text style={[
                      styles.questionCountText,
                      selectedQuestionCount === count && styles.questionCountTextSelected
                    ]}>
                      {count}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Time per Question */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>{t('quiz.timePerQuestion')}</Text>
              <View style={styles.chipRow}>
                {timeOptions.map((time) => (
                  <TouchableOpacity
                    key={time.value}
                    style={[
                      styles.chip,
                      selectedTimePerQuestion === time.value && styles.chipSelected
                    ]}
                    onPress={() => setSelectedTimePerQuestion(time.value)}
                    activeOpacity={0.7}
                  >
                    <Text style={[
                      styles.chipText,
                      selectedTimePerQuestion === time.value && styles.chipTextSelected
                    ]}>
                      {time.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Language */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>{t('common.language')}</Text>
              <View style={styles.languageChipContainer}>
                {languageOptions.map((lang) => (
                  <TouchableOpacity
                    key={lang.value}
                    style={[
                      styles.languageChip,
                      selectedLanguage === lang.value && styles.languageChipSelected
                    ]}
                    onPress={() => setSelectedLanguage(lang.value)}
                    activeOpacity={0.7}
                  >
                    <Text style={[
                      styles.languageChipText,
                      selectedLanguage === lang.value && styles.languageChipTextSelected
                    ]}>
                      {lang.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Difficulty Level */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>{t('quiz.difficultyLevel')}</Text>
              <View style={styles.chipRow}>
                {difficultyOptions.map((difficulty) => (
                  <TouchableOpacity
                    key={difficulty.value}
                    style={[
                      styles.chip,
                      selectedDifficulty === difficulty.value && styles.chipSelected
                    ]}
                    onPress={() => setSelectedDifficulty(difficulty.value)}
                    activeOpacity={0.7}
                  >
                    <Text style={[
                      styles.chipText,
                      selectedDifficulty === difficulty.value && styles.chipTextSelected
                    ]}>
                      {difficulty.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Generate Button */}
            <TouchableOpacity
              style={[styles.generateButton, isLoading && styles.generateButtonDisabled]}
              onPress={handleGenerate}
              disabled={isLoading}
              activeOpacity={0.8}
            >
              <Icon 
                name="quiz" 
                size={20} 
                color="#fff" 
                style={styles.generateButtonIcon}
              />
              <Text style={styles.generateButtonText}>
                {isLoading ? t('quiz.generatingQuiz') : t('quiz.generateQuiz')}
              </Text>
            </TouchableOpacity>
          </ScrollView>
        </KeyboardAvoidingView>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: -180,
    zIndex: 1000,
  },
  overlay: {
    flex: 1,
    backgroundColor: '#000000',
  },
  overlayTouch: {
    flex: 1,
  },
  sheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: SHEET_HEIGHT,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: -4,
    },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 20,
    paddingBottom: 0,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1A1A1A',
  },
  closeButton: {
    padding: 8,
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  section: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 12,
  },
  questionCountRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 5,
  },
  questionCountCircle: {
    width: 45,
    height: 45,
    borderRadius: 22.5,
    backgroundColor: '#F8F9FA',
    borderWidth: 2,
    borderColor: '#E5E5E5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  questionCountCircleSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  questionCountText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#666666',
  },
  questionCountTextSelected: {
    color: '#FFFFFF',
  },
  chipRow: {
    flexDirection: 'row',
    gap: 12,
  },
  chip: {
    flex: 1,
    backgroundColor: '#F8F9FA',
    borderWidth: 2,
    borderColor: '#E5E5E5',
    borderRadius: 20,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  chipText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666666',
  },
  chipTextSelected: {
    color: '#FFFFFF',
  },
  languageChipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  languageChip: {
    backgroundColor: '#F8F9FA',
    borderWidth: 2,
    borderColor: '#E5E5E5',
    borderRadius: 20,
    paddingVertical: 10,
    paddingHorizontal: 14,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 100,
  },
  languageChipSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  languageChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#666666',
  },
  languageChipTextSelected: {
    color: '#FFFFFF',
  },
  footer: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  generateButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 5,
    marginBottom: 5,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  generateButtonDisabled: {
    backgroundColor: '#CCCCCC',
    elevation: 0,
    shadowOpacity: 0,
  },
  generateButtonIcon: {
    marginRight: 8,
  },
  generateButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default QuizOptionsModal;
