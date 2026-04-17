import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Dimensions,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import Icon from 'react-native-vector-icons/Ionicons';
import { COLORS } from '../constants/theme';
import { formatTime } from '../utils';
import CustomAppBar from '../components/CustomAppBar';

const { width } = Dimensions.get('window');

const QuizCompleteScreen = ({ route, navigation }) => {
  const { t } = useTranslation();
  const { 
    quiz, 
    answers, 
    skippedQuestions, 
    reviewQuestions, 
    timeTaken,
    totalTime 
  } = route.params;

  const calculateStats = () => {
    const totalQuestions = quiz.questions.length;
    const answeredQuestions = Object.keys(answers).length;
    
    // Calculate correct answers by comparing user answers with correct answers
    const correctAnswers = Object.keys(answers).filter(questionId => {
      const question = quiz.questions.find(q => q.id === questionId);
      if (!question) return false;
      
      const userAnswer = answers[questionId]; // This is now text format
      const correctAnswer = typeof question.correctAnswer === 'number' 
        ? question.options[question.correctAnswer]
        : question.correctAnswer;
      
      return userAnswer === correctAnswer;
    }).length;
    
    const incorrectAnswers = answeredQuestions - correctAnswers;
    const skippedCount = skippedQuestions.length;
    const reviewCount = reviewQuestions.length;
    
    // Fix accuracy calculation - should be based on answered questions only
    const accuracy = answeredQuestions > 0 ? (correctAnswers / answeredQuestions) * 100 : 0;
    
    // Fix completion rate - should include skipped questions as "attempted"
    const attemptedQuestions = answeredQuestions + skippedCount;
    const completionRate = (attemptedQuestions / totalQuestions) * 100;
    
    // Score should be based on total questions (including unanswered as wrong)
    const score = (correctAnswers / totalQuestions) * 100;

    return {
      totalQuestions,
      answeredQuestions,
      correctAnswers,
      incorrectAnswers,
      skippedCount,
      reviewCount,
      accuracy,
      completionRate,
      score,
      timeTaken,
      totalTime
    };
  };

  const stats = calculateStats();

  const getScoreColor = (score) => {
    if (score >= 80) return '#4CAF50';
    if (score >= 60) return '#FF9800';
    return '#F44336';
  };

  const getPerformanceText = (score) => {
    if (score >= 90) return t('quiz.excellent');
    if (score >= 80) return t('quiz.veryGood');
    if (score >= 70) return t('quiz.good');
    if (score >= 60) return t('quiz.fair');
    return t('quiz.needsImprovement');
  };

  const StatCard = ({ icon, title, value, color = '#333', subtitle }) => (
    <View style={styles.statCard}>
      <View style={[styles.statIcon, { backgroundColor: color + '20' }]}>
        <Icon name={icon} size={24} color={color} />
      </View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statTitle}>{title}</Text>
      {subtitle && <Text style={styles.statSubtitle}>{subtitle}</Text>}
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Custom App Bar */}
      <CustomAppBar
        title={t('quiz.quizComplete')}
        onBackPress={() => navigation.navigate('MainTabs', { screen: 'Home' })}
        showBackButton={true}
        rightActions={[]}
      />

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Score Section */}
        <View style={styles.scoreSection}>
          <View style={[styles.scoreCircle, { borderColor: getScoreColor(stats.score) }]}>
            <Text style={[styles.scoreText, { color: getScoreColor(stats.score) }]}>
              {Math.round(stats.score)}%
            </Text>
            <Text style={styles.scoreLabel}>Score</Text>
          </View>
          <Text style={[styles.performanceText, { color: getScoreColor(stats.score) }]}>
            {getPerformanceText(stats.score)}
          </Text>
          <Text style={styles.quizTitle}>{quiz.title}</Text>
        </View>

        {/* Quick Stats */}
        <View style={styles.quickStats}>
          <View style={styles.quickStatItem}>
            <Text style={styles.quickStatValue}>{stats.correctAnswers}</Text>
            <Text style={styles.quickStatLabel}>Correct</Text>
          </View>
          <View style={styles.quickStatDivider} />
          <View style={styles.quickStatItem}>
            <Text style={styles.quickStatValue}>{stats.incorrectAnswers}</Text>
            <Text style={styles.quickStatLabel}>Incorrect</Text>
          </View>
          <View style={styles.quickStatDivider} />
          <View style={styles.quickStatItem}>
            <Text style={styles.quickStatValue}>{stats.skippedCount}</Text>
            <Text style={styles.quickStatLabel}>Skipped</Text>
          </View>
        </View>

        {/* Detailed Statistics */}
        <View style={styles.detailedStats}>
          <Text style={styles.sectionTitle}>Detailed Statistics</Text>
          
          <View style={styles.statsGrid}>
            <StatCard
              icon="checkmark-circle"
              title="Questions Answered"
              value={`${stats.answeredQuestions}/${stats.totalQuestions}`}
              color="#4CAF50"
            />
            <StatCard
              icon="analytics"
              title="Accuracy"
              value={`${Math.round(stats.accuracy)}%`}
              color="#2196F3"
            />
            <StatCard
              icon="time"
              title="Time Taken"
              value={formatTime(stats.timeTaken)}
              color="#FF9800"
              subtitle={`of ${formatTime(stats.totalTime)}`}
            />
            <StatCard
              icon="bookmark"
              title="Marked for Review"
              value={stats.reviewCount}
              color="#9C27B0"
            />
          </View>
        </View>

        {/* Progress Bar */}
        <View style={styles.progressSection}>
          <Text style={styles.sectionTitle}>Completion Progress</Text>
          <View style={styles.progressContainer}>
            <View style={styles.progressBar}>
              <View 
                style={[
                  styles.progressFill, 
                  { width: `${stats.completionRate}%` }
                ]} 
              />
            </View>
            <Text style={styles.progressText}>
              {Math.round(stats.completionRate)}% Complete
            </Text>
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={styles.reviewButton}
            onPress={() => navigation.navigate('ReviewAnswersScreen', {
              quiz,
              answers,
              skippedQuestions,
              reviewQuestions
            })}
          >
            <Icon name="eye" size={20} color="#FFF" />
            <Text style={styles.reviewButtonText}>Review Answers</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.retakeButton}
            onPress={() => navigation.navigate('QuizScreen', { quiz })}
          >
            <Icon name="refresh" size={20} color={COLORS.primary} />
            <Text style={styles.retakeButtonText}>Retake Quiz</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.homeButton}
            onPress={() => navigation.navigate('MainTabs', { screen: 'Home' })}
          >
            <Text style={styles.homeButtonText}>Back to Home</Text>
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
  content: {
    flex: 1,
  },
  scoreSection: {
    alignItems: 'center',
    backgroundColor: '#FFF',
    paddingVertical: 32,
    marginBottom: 16,
  },
  scoreCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 6,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  scoreText: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  scoreLabel: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  performanceText: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 8,
  },
  quizTitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    paddingHorizontal: 16,
  },
  quickStats: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    marginBottom: 16,
    paddingVertical: 20,
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  quickStatItem: {
    alignItems: 'center',
    flex: 1,
  },
  quickStatValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  quickStatLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  quickStatDivider: {
    width: 1,
    height: 40,
    backgroundColor: '#E0E0E0',
  },
  detailedStats: {
    backgroundColor: '#FFF',
    padding: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statCard: {
    width: (width - 48) / 2,
    backgroundColor: '#F8F9FA',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  statIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  statTitle: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  statSubtitle: {
    fontSize: 10,
    color: '#999',
    marginTop: 2,
  },
  progressSection: {
    backgroundColor: '#FFF',
    padding: 16,
    marginBottom: 16,
  },
  progressContainer: {
    alignItems: 'center',
  },
  progressBar: {
    width: '100%',
    height: 8,
    backgroundColor: '#E0E0E0',
    borderRadius: 4,
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: 4,
  },
  progressText: {
    fontSize: 14,
    color: '#666',
  },
  actionButtons: {
    padding: 16,
    paddingBottom: 32,
  },
  reviewButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: 12,
    marginBottom: 12,
  },
  reviewButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  retakeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF',
    borderWidth: 2,
    borderColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: 12,
    marginBottom: 12,
  },
  retakeButtonText: {
    color: COLORS.primary,
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  homeButton: {
    alignItems: 'center',
    paddingVertical: 14,
  },
  homeButtonText: {
    color: '#666',
    fontSize: 16,
    fontWeight: '500',
  },
});

export default QuizCompleteScreen; 