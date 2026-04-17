import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useTranslation } from 'react-i18next';
import i18n from '../../i18n';
import { COLORS } from '../../constants/theme';
import { getTranslatedExamData } from '../../data/examData';
// import { openaiService } from '../../api/OpenAIService';
import { geminiAIService } from '../../api/GeminiAIService';

// Import all bottom sheet components
import ExamSelectionBottomSheet from './ExamSelectionBottomSheet';
import SubjectSelectionBottomSheet from './SubjectSelectionBottomSheet';
import TopicSelectionBottomSheet from './TopicSelectionBottomSheet';
import LanguageSelectionBottomSheet from './LanguageSelectionBottomSheet';
import TimeSelectionBottomSheet from './TimeSelectionBottomSheet';
import QuizPreparationOverlay from './QuizPreparationOverlay';

const QuizByTopicContent = ({ navigation }) => {
  const { t } = useTranslation();
  
  // Selection states
  const [selectedExam, setSelectedExam] = useState(null);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [selectedTopic, setSelectedTopic] = useState(null);
  const [selectedLanguage, setSelectedLanguage] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);
  
  // Auto-select language based on user's language preference
  useEffect(() => {
    if (selectedLanguage) return; // Don't override if already selected
    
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
    const translatedExamData = getTranslatedExamData(t);
    const preferredLanguage = translatedExamData.languages.find(
      lang => lang.id === preferredLanguageId
    );
    
    if (preferredLanguage) {
      setSelectedLanguage(preferredLanguage);
    }
  }, []); // Run only once on mount

  // Bottom sheet visibility states
  const [showExamSheet, setShowExamSheet] = useState(false);
  const [showSubjectSheet, setShowSubjectSheet] = useState(false);
  const [showTopicSheet, setShowTopicSheet] = useState(false);
  const [showLanguageSheet, setShowLanguageSheet] = useState(false);
  const [showTimeSheet, setShowTimeSheet] = useState(false);

  // Loading state
  const [isPreparingQuiz, setIsPreparingQuiz] = useState(false);

  // Selection handlers
  const handleExamSelect = (exam) => {
    setSelectedExam(exam);
    // Reset dependent selections
    setSelectedSubject(null);
    setSelectedTopic(null);
  };

  const handleSubjectSelect = (subject) => {
    setSelectedSubject(subject);
    // Reset topic selection
    setSelectedTopic(null);
  };

  const handleTopicSelect = (topic) => {
    setSelectedTopic(topic);
  };

  const handleLanguageSelect = (language) => {
    setSelectedLanguage(language);
  };

  const handleTimeSelect = (time) => {
    setSelectedTime(time);
  };

  // Generate quiz function
  const handleGenerateQuiz = async () => {
    if (!selectedExam || !selectedSubject || !selectedLanguage || !selectedTime) {
      Alert.alert(
        'Incomplete Selection',
        'Please select all required fields (Exam, Subject, Language, and Duration) before generating a quiz.',
        [{ text: 'OK' }]
      );
      return;
    }

    setIsPreparingQuiz(true);

    try {
      // Check if Gemini API is configured (await the async method)
      const configStatus = await geminiAIService.getConfigurationStatus();
      
      if (!configStatus.isConfigured) {
        setIsPreparingQuiz(false);
        Alert.alert(
          'API Not Configured',
          configStatus.message || 'AI API is not configured. Please contact support or configure the API in the admin panel.',
          [
            { text: 'Use Sample Quiz', onPress: () => {
              const sampleQuiz = generateSampleQuiz();
              navigation.navigate('QuizScreen', { quiz: sampleQuiz });
            }},
            { text: 'Cancel', style: 'cancel' }
          ]
        );
        return;
      }

      // Generate custom quiz using AI
      const customQuiz = await generateCustomQuiz();
      
      setIsPreparingQuiz(false);
      navigation.navigate('QuizScreen', { quiz: customQuiz });
      
    } catch (error) {
      console.error('[QuizByTopic] Error generating quiz:', error);
      setIsPreparingQuiz(false);
      
      // Show error to user with option to use sample quiz
      Alert.alert(
        'Quiz Generation Failed',
        error.message || 'Failed to generate quiz. Would you like to use a sample quiz instead?',
        [
          { 
            text: 'Use Sample Quiz', 
            onPress: () => {
              const sampleQuiz = generateSampleQuiz();
              navigation.navigate('QuizScreen', { quiz: sampleQuiz });
            }
          },
          { text: 'Cancel', style: 'cancel' }
        ]
      );
    }
  };

  // Generate custom quiz using AI API
  const generateCustomQuiz = async () => {
    // Create educational content based on selections
    const contextText = createEducationalContext();
    
    // Determine number of questions based on time
    // Time is in minutes, so calculate questions: 2 minutes per question minimum
    const numberOfQuestions = Math.min(15, Math.max(5, Math.floor(selectedTime.value / 2)));
    
    // Set up options for AI API
    // Map language id to language code/name for API
    let languageCode = 'english';
    if (selectedLanguage.id) {
      // Map common language IDs to codes
      const languageMap = {
        'english': 'english',
        'hindi': 'hindi',
        'telugu': 'telugu',
        'tamil': 'tamil',
        'kannada': 'kannada',
        'malayalam': 'malayalam',
        'bengali': 'bengali',
        'gujarati': 'gujarati',
        'marathi': 'marathi',
        'odia': 'odia',
        'punjabi': 'punjabi',
        'assamese': 'assamese',
        'urdu': 'urdu'
      };
      languageCode = languageMap[selectedLanguage.id] || selectedLanguage.id;
    } else if (selectedLanguage.code) {
      languageCode = selectedLanguage.code;
    } else if (selectedLanguage.name) {
      // Try to extract from name
      languageCode = selectedLanguage.name.toLowerCase();
    }
    
    const options = {
      numberOfQuestions,
      language: languageCode,
      exam: selectedExam.name,
      subject: selectedSubject.name,
      topic: selectedTopic?.name || 'General',
      timePerQuestion: 60, // Default 60 seconds per question
      difficulty: 'medium' // Default difficulty
    };

    console.log('[QuizByTopic] Generating quiz with options:', options);
    console.log('[QuizByTopic] Context text length:', contextText.length);

    // Generate quiz using Gemini AI
    const generatedQuiz = await geminiAIService.generateQuiz(contextText, options);
    
    if (!generatedQuiz || !generatedQuiz.questions || generatedQuiz.questions.length === 0) {
      throw new Error('Generated quiz has no questions. Please try again.');
    }
    
    // Enhance the quiz with our custom metadata
    return {
      ...generatedQuiz,
      id: Date.now(),
      title: `${selectedExam.name} - ${selectedSubject.name}${selectedTopic ? ` - ${selectedTopic.name}` : ''}`,
      exam: selectedExam.name,
      duration: selectedTime.value,
      language: selectedLanguage.name || selectedLanguage.label || 'English',
      mode: 'topic-based',
      createdAt: new Date().toISOString(),
      totalQuestions: generatedQuiz.questions.length
    };
  };

  // Create educational context for AI quiz generation
  const createEducationalContext = () => {
    const topicContext = selectedTopic?.name || 'general concepts';
    const examLevel = getExamLevel(selectedExam.id);
    
    // Create a comprehensive context for AI to understand what to generate
    // Make sure it's long enough (minimum 20 characters as required by Gemini API)
    let context = `This is educational content for ${selectedExam.name} examination preparation. `;
    context += `The subject is ${selectedSubject.name} and the specific topic is ${topicContext}. `;
    context += `This is ${examLevel} level content. `;
    
    // Add subject-specific context
    context += getSubjectSpecificContext(selectedSubject.id, selectedExam.id);
    
    // Add topic-specific hints if available
    if (selectedTopic) {
      context += getTopicSpecificContext(selectedTopic.id, selectedSubject.id);
    }
    
    context += ` Please generate quiz questions that test understanding of key concepts, `;
    context += `formulas, definitions, and practical applications relevant to ${selectedExam.name} examination standards. `;
    context += `The questions should be appropriate for ${selectedExam.name} level and cover important topics in ${selectedSubject.name}. `;
    context += `Focus on testing conceptual understanding, problem-solving skills, and application of knowledge rather than just memorization. `;
    context += `Each question should have four options (A, B, C, D) with one correct answer. `;
    context += `Make the questions challenging but fair, and ensure they align with ${selectedExam.name} examination patterns and difficulty levels.`;
    
    // Ensure minimum length
    if (context.length < 100) {
      context += ` Additional context: This quiz is for ${selectedExam.name} preparation in ${selectedSubject.name}. `;
      context += `Students should be able to answer questions based on their understanding of ${topicContext} within the ${selectedExam.name} curriculum.`;
    }
    
    return context;
  };

  // Get exam difficulty level
  const getExamLevel = (examId) => {
    const levels = {
      'jee': 'advanced undergraduate engineering entrance',
      'neet': 'medical entrance',
      'cat': 'management entrance',
      'gate': 'postgraduate engineering entrance',
      'upsc': 'civil services',
      'ssc': 'staff selection commission',
      'banking': 'banking sector recruitment',
      'class12': 'senior secondary school',
      'class11': 'higher secondary school',
      'class10': 'secondary school'
    };
    return levels[examId] || 'competitive examination';
  };

  // Get subject-specific educational context
  const getSubjectSpecificContext = (subjectId, examId) => {
    const contexts = {
      physics: 'Cover fundamental laws, equations, numerical problems, and conceptual understanding of physical phenomena. Include mechanics, thermodynamics, electromagnetism, optics, and modern physics concepts.',
      chemistry: 'Include organic, inorganic, and physical chemistry concepts. Cover chemical reactions, molecular structures, periodic properties, and quantitative analysis.',
      mathematics: 'Cover algebra, calculus, geometry, trigonometry, and statistics. Include both theoretical concepts and problem-solving techniques.',
      biology: 'Include cell biology, genetics, ecology, human physiology, plant biology, and evolution. Focus on both structural and functional aspects.',
      history: 'Cover chronological events, causes and effects, important personalities, and their impact on society and culture.',
      geography: 'Include physical geography, human geography, economic geography, and environmental issues.',
      polity: 'Cover constitutional provisions, governance structures, rights and duties, and current political developments.',
      economics: 'Include microeconomics, macroeconomics, economic policies, and current economic issues.',
      reasoning: 'Cover logical reasoning, analytical thinking, pattern recognition, and problem-solving techniques.',
      english: 'Include grammar, vocabulary, comprehension, and language usage skills.',
      gk: 'Cover current affairs, general knowledge, and awareness of national and international events.'
    };
    return contexts[subjectId] || 'Cover fundamental concepts and their practical applications.';
  };

  // Get topic-specific context hints
  const getTopicSpecificContext = (topicId, subjectId) => {
    // Add more specific context based on topic
    const hints = {
      mechanics: 'Focus on Newton\'s laws, motion, forces, energy, and momentum.',
      thermodynamics: 'Cover laws of thermodynamics, heat engines, and thermal processes.',
      organic: 'Include nomenclature, reactions, mechanisms, and functional groups.',
      algebra: 'Cover equations, inequalities, functions, and mathematical reasoning.',
      cell_biology: 'Focus on cell structure, organelles, and cellular processes.',
      // Add more topic-specific hints as needed
    };
    return hints[topicId] || '';
  };

  // Generate sample quiz data (fallback)
  const generateSampleQuiz = () => {
    const sampleQuestions = [
      {
        id: 1,
        question: `Sample ${selectedSubject.name} question for ${selectedExam.name}`,
        options: ["Option A", "Option B", "Option C", "Option D"],
        correctAnswer: 0,
        explanation: `This is a sample explanation for ${selectedSubject.name} in ${selectedExam.name}.`,
        difficulty: "medium",
        topic: selectedTopic?.name || "General"
      },
      {
        id: 2,
        question: `Another ${selectedSubject.name} question`,
        options: ["Choice 1", "Choice 2", "Choice 3", "Choice 4"],
        correctAnswer: 1,
        explanation: "This is another sample explanation.",
        difficulty: "easy",
        topic: selectedTopic?.name || "General"
      },
      {
        id: 3,
        question: `Advanced ${selectedSubject.name} concept`,
        options: ["Answer A", "Answer B", "Answer C", "Answer D"],
        correctAnswer: 2,
        explanation: "Advanced explanation for this concept.",
        difficulty: "hard",
        topic: selectedTopic?.name || "General"
      }
    ];

    return {
      id: Date.now(),
      title: `${selectedExam.name} - ${selectedSubject.name}${selectedTopic ? ` - ${selectedTopic.name}` : ''}`,
      subject: selectedSubject.name,
      exam: selectedExam.name,
      topic: selectedTopic?.name,
      duration: selectedTime.value, // in minutes
      language: selectedLanguage.name,
      questions: sampleQuestions,
      totalQuestions: sampleQuestions.length,
      createdAt: new Date().toISOString(),
      mode: 'topic-based'
    };
  };

  // Check if all required selections are made
  const canGenerate = selectedExam && selectedSubject && selectedLanguage && selectedTime;

  const SelectionCard = ({ 
    title, 
    subtitle, 
    icon, 
    selected, 
    onPress, 
    required = false,
    disabled = false 
  }) => (
    <TouchableOpacity 
      style={[
        styles.selectionCard,
        selected && styles.selectedCard,
        disabled && styles.disabledCard
      ]}
      onPress={onPress}
      disabled={disabled}
    >
      <View style={styles.cardLeft}>
        <View style={[
          styles.cardIcon,
          selected && styles.selectedCardIcon,
          disabled && styles.disabledCardIcon
        ]}>
          <Icon 
            name={icon} 
            size={24} 
            color={disabled ? '#CCC' : selected ? COLORS.primary : '#666'} 
          />
        </View>
        <View style={styles.cardContent}>
          <View style={styles.cardTitleRow}>
            <Text style={[
              styles.cardTitle,
              disabled && styles.disabledText
            ]}>
              {title}
            </Text>
            {required && (
              <Text style={styles.requiredIndicator}>*</Text>
            )}
          </View>
          <Text style={[
            styles.cardSubtitle,
            selected && styles.selectedCardSubtitle,
            disabled && styles.disabledText
          ]}>
            {selected ? subtitle : `Select ${title.toLowerCase()}`}
          </Text>
        </View>
      </View>
      <Icon 
        name="chevron-forward" 
        size={20} 
        color={disabled ? '#CCC' : selected ? COLORS.primary : '#999'} 
      />
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Unlimited Badge */}
        <View style={styles.unlimitedBadge}>
          <View style={styles.badgeContent}>
            <Icon name="infinite" size={24} color={COLORS.primary} />
            <Text style={styles.unlimitedText}>Unlimited Quizzes</Text>
          </View>
          <Text style={styles.unlimitedSubtext}>Generate as many quizzes as you want!</Text>
        </View>

        {/* Selection Cards */}
        <View style={styles.selectionContainer}>
          {/* Exam Selection */}
          <SelectionCard
            title="Exam"
            subtitle={selectedExam?.name}
            icon="library-outline"
            selected={selectedExam}
            onPress={() => setShowExamSheet(true)}
            required
          />

          {/* Subject Selection */}
          <SelectionCard
            title="Subject"
            subtitle={selectedSubject?.name}
            icon="book-outline"
            selected={selectedSubject}
            onPress={() => setShowSubjectSheet(true)}
            disabled={!selectedExam}
            required
          />

          {/* Topic Selection (Optional) */}
          <SelectionCard
            title="Topic"
            subtitle={selectedTopic?.name || "All Topics"}
            icon="bookmark-outline"
            selected={selectedTopic || (selectedSubject && { name: "All Topics" })}
            onPress={() => setShowTopicSheet(true)}
            disabled={!selectedSubject}
          />

          {/* Language Selection */}
          <SelectionCard
            title="Language"
            subtitle={selectedLanguage?.name}
            icon="language-outline"
            selected={selectedLanguage}
            onPress={() => setShowLanguageSheet(true)}
            required
          />

          {/* Time Selection */}
          <SelectionCard
            title="Duration"
            subtitle={selectedTime?.name}
            icon="time-outline"
            selected={selectedTime}
            onPress={() => setShowTimeSheet(true)}
            required
          />
        </View>

        {/* Required Fields Info */}
        <View style={styles.infoContainer}>
          <Icon name="information-circle-outline" size={16} color="#666" />
          <Text style={styles.infoText}>
            Fields marked with * are required
          </Text>
        </View>

        {/* Generate Button */}
        <TouchableOpacity
          style={[
            styles.generateButton,
            canGenerate && styles.generateButtonActive
          ]}
          onPress={handleGenerateQuiz}
          disabled={!canGenerate}
        >
          <Icon 
            name="play-circle-outline" 
            size={24} 
            color={canGenerate ? '#FFF' : '#CCC'} 
          />
          <Text style={[
            styles.generateButtonText,
            canGenerate && styles.generateButtonTextActive
          ]}>
            Generate Quiz
          </Text>
        </TouchableOpacity>

        {/* Selection Summary */}
        {canGenerate && (
          <View style={styles.summaryContainer}>
            <Text style={styles.summaryTitle}>Quiz Summary</Text>
            <Text style={styles.summaryText}>
              {selectedExam.name} • {selectedSubject.name}
              {selectedTopic && ` • ${selectedTopic.name}`} • {selectedTime.name} • {selectedLanguage.name}
            </Text>
          </View>
        )}
      </ScrollView>

      {/* Bottom Sheets */}
      <ExamSelectionBottomSheet
        isVisible={showExamSheet}
        onClose={() => setShowExamSheet(false)}
        onSelectExam={handleExamSelect}
        selectedExam={selectedExam}
      />

      <SubjectSelectionBottomSheet
        isVisible={showSubjectSheet}
        onClose={() => setShowSubjectSheet(false)}
        onSelectSubject={handleSubjectSelect}
        selectedSubject={selectedSubject}
        selectedExam={selectedExam}
      />

      <TopicSelectionBottomSheet
        isVisible={showTopicSheet}
        onClose={() => setShowTopicSheet(false)}
        onSelectTopic={handleTopicSelect}
        selectedTopic={selectedTopic}
        selectedSubject={selectedSubject}
        selectedExam={selectedExam}
      />

      <LanguageSelectionBottomSheet
        isVisible={showLanguageSheet}
        onClose={() => setShowLanguageSheet(false)}
        onSelectLanguage={handleLanguageSelect}
        selectedLanguage={selectedLanguage}
      />

      <TimeSelectionBottomSheet
        isVisible={showTimeSheet}
        onClose={() => setShowTimeSheet(false)}
        onSelectTime={handleTimeSelect}
        selectedTime={selectedTime}
      />

      {/* Preparation Overlay */}
      <QuizPreparationOverlay
        isVisible={isPreparingQuiz}
        examName={selectedExam?.name}
        subjectName={selectedSubject?.name}
        topicName={selectedTopic?.name}
        duration={selectedTime?.name}
        language={selectedLanguage?.name}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 30,
  },
  unlimitedBadge: {
    backgroundColor: `${COLORS.primary}10`,
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    borderStyle: 'dashed',
  },
  badgeContent: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  unlimitedText: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.primary,
    marginLeft: 10,
  },
  unlimitedSubtext: {
    fontSize: 13,
    color: COLORS.primary,
    marginLeft: 34,
    opacity: 0.8,
  },
  header: {
    marginBottom: 10,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#333',
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#666',
    lineHeight: 22,
  },
  selectionContainer: {
    marginTop: -20,
    marginBottom: 0,
  },
  selectionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  selectedCard: {
    backgroundColor: `${COLORS.primary}08`,
    borderColor: COLORS.primary,
  },
  disabledCard: {
    backgroundColor: '#F8F9FA',
    opacity: 0.6,
  },
  cardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  cardIcon: {
    width: 48,
    height: 48,
    backgroundColor: '#F5F5F5',
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  selectedCardIcon: {
    backgroundColor: `${COLORS.primary}20`,
  },
  disabledCardIcon: {
    backgroundColor: '#F0F0F0',
  },
  cardContent: {
    flex: 1,
  },
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  requiredIndicator: {
    fontSize: 16,
    color: '#F44336',
    marginLeft: 4,
    fontWeight: 'bold',
  },
  cardSubtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  selectedCardSubtitle: {
    color: COLORS.primary,
    fontWeight: '500',
  },
  disabledText: {
    color: '#CCC',
  },
  infoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
  },
  generateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E0E0E0',
    borderRadius: 12,
    padding: 16,
    marginTop: -20,
    marginBottom: 20,
  },
  generateButtonActive: {
    backgroundColor: COLORS.primary,
  },
  generateButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#CCC',
    marginLeft: 8,
  },
  generateButtonTextActive: {
    color: '#FFF',
  },
  summaryContainer: {
    backgroundColor: `${COLORS.primary}10`,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: `${COLORS.primary}30`,
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.primary,
    marginBottom: 8,
  },
  summaryText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
});

export default QuizByTopicContent; 