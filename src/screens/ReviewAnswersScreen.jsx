import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Dimensions,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { COLORS } from '../constants/theme';
import CustomAppBar from '../components/CustomAppBar';

const { width } = Dimensions.get('window');

const ReviewAnswersScreen = ({ route, navigation }) => {
  const { quiz, answers, skippedQuestions, reviewQuestions } = route.params;
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);

  const getQuestionStatus = (questionId) => {
    if (skippedQuestions.includes(questionId)) return 'skipped';
    if (reviewQuestions.includes(questionId)) return 'review';
    if (answers[questionId]) {
      const question = quiz.questions.find(q => q.id === questionId);
      if (!question) return 'unanswered';
      
      // User answer is now in text format, compare with correct answer
      const userAnswer = answers[questionId];
      const correctAnswer = typeof question.correctAnswer === 'number' 
        ? question.options[question.correctAnswer]
        : question.correctAnswer;
      
      return userAnswer === correctAnswer ? 'correct' : 'incorrect';
    }
    return 'unanswered';
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'correct': return '#4CAF50';
      case 'incorrect': return '#F44336';
      case 'skipped': return '#FF9800';
      case 'review': return '#9C27B0';
      default: return '#E0E0E0';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'correct': return 'checkmark-circle';
      case 'incorrect': return 'close-circle';
      case 'skipped': return 'arrow-forward-circle';
      case 'review': return 'bookmark';
      default: return 'help-circle';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'correct': return 'Correct';
      case 'incorrect': return 'Incorrect';
      case 'skipped': return 'Skipped';
      case 'review': return 'Marked for Review';
      default: return 'Not Answered';
    }
  };

  const currentQuestion = quiz.questions[currentQuestionIndex];
  const questionStatus = getQuestionStatus(currentQuestion.id);
  const userAnswer = answers[currentQuestion.id];

  const QuestionNavigator = () => (
    <View style={styles.navigator}>
      <Text style={styles.navigatorTitle}>Questions ({currentQuestionIndex + 1}/{quiz.questions.length})</Text>
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        style={styles.questionNumbers}
      >
        {quiz.questions.map((question, index) => {
          const status = getQuestionStatus(question.id);
          const isActive = index === currentQuestionIndex;
          
          return (
            <TouchableOpacity
              key={question.id}
              style={[
                styles.questionNumber,
                { backgroundColor: getStatusColor(status) },
                isActive && styles.activeQuestionNumber
              ]}
              onPress={() => setCurrentQuestionIndex(index)}
            >
              <Text style={[
                styles.questionNumberText,
                { color: status === 'unanswered' ? '#666' : '#FFF' }
              ]}>
                {index + 1}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );

  const AnswerOption = ({ option, isUserAnswer, isCorrectAnswer }) => {
    let backgroundColor = '#F8F9FA';
    let borderColor = '#E0E0E0';
    let textColor = '#333';
    let iconName = null;
    let iconColor = '#666';

    if (isCorrectAnswer) {
      backgroundColor = '#E8F5E8';
      borderColor = '#4CAF50';
      textColor = '#2E7D32';
      iconName = 'checkmark-circle';
      iconColor = '#4CAF50';
    } else if (isUserAnswer && !isCorrectAnswer) {
      backgroundColor = '#FFEBEE';
      borderColor = '#F44336';
      textColor = '#C62828';
      iconName = 'close-circle';
      iconColor = '#F44336';
    }

    return (
      <View style={[
        styles.answerOption,
        { backgroundColor, borderColor }
      ]}>
        <Text style={[styles.answerText, { color: textColor }]}>
          {option}
        </Text>
        {iconName && (
          <Icon name={iconName} size={20} color={iconColor} />
        )}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Custom App Bar */}
      <CustomAppBar
        title="Review Answers"
        onBackPress={() => navigation.goBack()}
        showBackButton={true}
        rightActions={[]}
      />

      {/* Question Navigator */}
      <QuestionNavigator />

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Question Status */}
        <View style={styles.statusSection}>
          <View style={[
            styles.statusBadge,
            { backgroundColor: getStatusColor(questionStatus) }
          ]}>
            <Icon 
              name={getStatusIcon(questionStatus)} 
              size={16} 
              color={questionStatus === 'unanswered' ? '#666' : '#FFF'} 
            />
            <Text style={[
              styles.statusText,
              { color: questionStatus === 'unanswered' ? '#666' : '#FFF' }
            ]}>
              {getStatusText(questionStatus)}
            </Text>
          </View>
        </View>

        {/* Question */}
        <View style={styles.questionSection}>
          <Text style={styles.questionText}>{currentQuestion.question}</Text>
        </View>

        {/* Answer Options */}
        <View style={styles.optionsSection}>
          <Text style={styles.sectionTitle}>Answer Options</Text>
          {currentQuestion.options.map((option, index) => {
            const isUserAnswer = userAnswer === option;
            const correctAnswer = typeof currentQuestion.correctAnswer === 'number' 
              ? currentQuestion.options[currentQuestion.correctAnswer]
              : currentQuestion.correctAnswer;
            const isCorrectAnswer = correctAnswer === option;
            
            return (
              <AnswerOption
                key={index}
                option={option}
                isUserAnswer={isUserAnswer}
                isCorrectAnswer={isCorrectAnswer}
              />
            );
          })}
        </View>

        {/* User's Answer */}
        {userAnswer && (
          <View style={styles.userAnswerSection}>
            <Text style={styles.sectionTitle}>Your Answer</Text>
            <View style={[
              styles.answerCard,
              { 
                backgroundColor: (() => {
                  const correctAnswer = typeof currentQuestion.correctAnswer === 'number' 
                    ? currentQuestion.options[currentQuestion.correctAnswer]
                    : currentQuestion.correctAnswer;
                  return userAnswer === correctAnswer ? '#E8F5E8' : '#FFEBEE';
                })(),
                borderColor: (() => {
                  const correctAnswer = typeof currentQuestion.correctAnswer === 'number' 
                    ? currentQuestion.options[currentQuestion.correctAnswer]
                    : currentQuestion.correctAnswer;
                  return userAnswer === correctAnswer ? '#4CAF50' : '#F44336';
                })()
              }
            ]}>
              <Text style={[
                styles.answerCardText,
                { 
                  color: (() => {
                    const correctAnswer = typeof currentQuestion.correctAnswer === 'number' 
                      ? currentQuestion.options[currentQuestion.correctAnswer]
                      : currentQuestion.correctAnswer;
                    return userAnswer === correctAnswer ? '#2E7D32' : '#C62828';
                  })()
                }
              ]}>
                {userAnswer}
              </Text>
            </View>
          </View>
        )}

        {/* Correct Answer */}
        <View style={styles.correctAnswerSection}>
          <Text style={styles.sectionTitle}>Correct Answer</Text>
          <View style={styles.correctAnswerCard}>
            <Icon name="checkmark-circle" size={20} color="#4CAF50" />
            <Text style={styles.correctAnswerText}>
              {typeof currentQuestion.correctAnswer === 'number' 
                ? currentQuestion.options[currentQuestion.correctAnswer]
                : currentQuestion.correctAnswer}
            </Text>
          </View>
        </View>

        {/* Explanation */}
        {currentQuestion.explanation && (
          <View style={styles.explanationSection}>
            <Text style={styles.sectionTitle}>Explanation</Text>
            <View style={styles.explanationCard}>
              <Icon name="bulb" size={20} color="#FF9800" />
              <Text style={styles.explanationText}>
                {currentQuestion.explanation}
              </Text>
            </View>
          </View>
        )}

        {/* Navigation Buttons */}
        <View style={styles.navigationButtons}>
          <TouchableOpacity
            style={[
              styles.navButton,
              currentQuestionIndex === 0 && styles.navButtonDisabled
            ]}
            onPress={() => setCurrentQuestionIndex(Math.max(0, currentQuestionIndex - 1))}
            disabled={currentQuestionIndex === 0}
          >
            <Icon name="chevron-back" size={20} color={currentQuestionIndex === 0 ? '#CCC' : COLORS.primary} />
            <Text style={[
              styles.navButtonText,
              { color: currentQuestionIndex === 0 ? '#CCC' : COLORS.primary }
            ]}>
              Previous
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.navButton,
              currentQuestionIndex === quiz.questions.length - 1 && styles.navButtonDisabled
            ]}
            onPress={() => setCurrentQuestionIndex(Math.min(quiz.questions.length - 1, currentQuestionIndex + 1))}
            disabled={currentQuestionIndex === quiz.questions.length - 1}
          >
            <Text style={[
              styles.navButtonText,
              { color: currentQuestionIndex === quiz.questions.length - 1 ? '#CCC' : COLORS.primary }
            ]}>
              Next
            </Text>
            <Icon name="chevron-forward" size={20} color={currentQuestionIndex === quiz.questions.length - 1 ? '#CCC' : COLORS.primary} />
          </TouchableOpacity>
                 </View>
       </ScrollView>
     </View>
   );
 };

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  navigator: {
    backgroundColor: '#FFF',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  navigatorTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  questionNumbers: {
    flexDirection: 'row',
  },
  questionNumber: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  activeQuestionNumber: {
    borderColor: '#333',
  },
  questionNumberText: {
    fontSize: 14,
    fontWeight: '600',
  },
  content: {
    flex: 1,
  },
  statusSection: {
    padding: 16,
    alignItems: 'center',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  statusText: {
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 6,
  },
  questionSection: {
    backgroundColor: '#FFF',
    padding: 16,
    marginBottom: 16,
  },
  questionText: {
    fontSize: 16,
    lineHeight: 24,
    color: '#333',
  },
  optionsSection: {
    backgroundColor: '#FFF',
    padding: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  answerOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 8,
  },
  answerText: {
    fontSize: 14,
    flex: 1,
    marginRight: 8,
  },
  userAnswerSection: {
    backgroundColor: '#FFF',
    padding: 16,
    marginBottom: 16,
  },
  answerCard: {
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
  },
  answerCardText: {
    fontSize: 14,
    fontWeight: '500',
  },
  correctAnswerSection: {
    backgroundColor: '#FFF',
    padding: 16,
    marginBottom: 16,
  },
  correctAnswerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#E8F5E8',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#4CAF50',
  },
  correctAnswerText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#2E7D32',
    marginLeft: 8,
  },
  explanationSection: {
    backgroundColor: '#FFF',
    padding: 16,
    marginBottom: 16,
  },
  explanationCard: {
    flexDirection: 'row',
    padding: 12,
    backgroundColor: '#FFF8E1',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#FFB74D',
  },
  explanationText: {
    fontSize: 14,
    lineHeight: 20,
    color: '#E65100',
    marginLeft: 8,
    flex: 1,
  },
  navigationButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 16,
    paddingBottom: 32,
  },
  navButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  navButtonDisabled: {
    borderColor: '#E0E0E0',
    backgroundColor: '#F5F5F5',
  },
  navButtonText: {
    fontSize: 14,
    fontWeight: '600',
    marginHorizontal: 4,
  },
});

export default ReviewAnswersScreen; 