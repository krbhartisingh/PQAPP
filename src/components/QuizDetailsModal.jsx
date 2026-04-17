import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Dimensions,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import Icon from 'react-native-vector-icons/Ionicons';
import { COLORS } from '../constants/theme';
import { formatTime } from '../utils';
import QuizService from '../services/QuizService';
import QuizHistoryService from '../services/QuizHistoryService';

const { width, height } = Dimensions.get('window');

const QuizDetailsModal = ({
  isVisible,
  onClose,
  quizAttempt,
  onRetakeQuiz,
  onReviewAnswers,
}) => {
  const { t } = useTranslation();
  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(false);
  const [attemptStats, setAttemptStats] = useState(null);

  useEffect(() => {
    if (isVisible && quizAttempt) {
      loadQuizDetails();
    }
  }, [isVisible, quizAttempt]);

  const loadQuizDetails = async () => {
    try {
      setLoading(true);
      
      // Load quiz details
      const quizResult = await QuizService.getQuizById(quizAttempt.quiz_id);
      if (quizResult.success) {
        setQuiz(quizResult.quiz);
      }
      
      // Load attempt statistics
      const statsResult = await QuizHistoryService.getQuizAttemptStats(quizAttempt.id);
      if (statsResult.success) {
        setAttemptStats(statsResult.stats);
      }
    } catch (error) {
      Alert.alert(t('common.error'), t('quizDetails.failedToLoad'));
    } finally {
      setLoading(false);
    }
  };

  const handleRetakeQuiz = () => {
    if (quiz) {
      onRetakeQuiz(quiz);
      onClose();
    }
  };

  const handleReviewAnswers = () => {
    if (quiz && quizAttempt) {
      onReviewAnswers({
        quiz,
        answers: quizAttempt.answers,
        skippedQuestions: [], // You might want to store this in the attempt
        reviewQuestions: [], // You might want to store this in the attempt
      });
      onClose();
    }
  };

  const getScoreColor = (score) => {
    if (score >= 80) return '#4CAF50';
    if (score >= 60) return '#FF9800';
    return '#F44336';
  };

  const getPerformanceText = (score) => {
    if (score >= 90) return t('quizDetails.excellent');
    if (score >= 80) return t('quizDetails.veryGood');
    if (score >= 70) return t('quizDetails.good');
    if (score >= 60) return t('quizDetails.fair');
    return t('quizDetails.needsImprovement');
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (!quizAttempt) return null;

  return (
    <Modal
      visible={isVisible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.modalContainer}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>{t('quizDetails.title')}</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Icon name="close" size={24} color="#666" />
            </TouchableOpacity>
          </View>

          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={COLORS.primary} />
              <Text style={styles.loadingText}>{t('quizDetails.loading')}</Text>
            </View>
          ) : (
            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
              {/* Quiz Info */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>{t('quizDetails.quizInformation')}</Text>
                <View style={styles.infoCard}>
                  <View style={styles.infoRow}>
                    <Icon name="book" size={20} color={COLORS.primary} />
                    <Text style={styles.infoLabel}>{t('quizDetails.titleLabel')}:</Text>
                    <Text style={styles.infoValue}>{quiz?.title || t('quizDetails.generatedQuiz')}</Text>
                  </View>
                  
                  {quiz?.subject && (
                    <View style={styles.infoRow}>
                      <Icon name="school" size={20} color={COLORS.primary} />
                      <Text style={styles.infoLabel}>{t('quizDetails.subjectLabel')}:</Text>
                      <Text style={styles.infoValue}>{quiz.subject}</Text>
                    </View>
                  )}
                  
                  {quiz?.topic && (
                    <View style={styles.infoRow}>
                      <Icon name="library" size={20} color={COLORS.primary} />
                      <Text style={styles.infoLabel}>{t('quizDetails.topicLabel')}:</Text>
                      <Text style={styles.infoValue}>{quiz.topic}</Text>
                    </View>
                  )}
                  
                  <View style={styles.infoRow}>
                    <Icon name="time" size={20} color={COLORS.primary} />
                    <Text style={styles.infoLabel}>{t('quizDetails.completedLabel')}:</Text>
                    <Text style={styles.infoValue}>{formatDate(quizAttempt.completed_at)}</Text>
                  </View>
                </View>
              </View>

              {/* Score Section */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>{t('quizDetails.performance')}</Text>
                <View style={styles.scoreCard}>
                  <View style={[styles.scoreCircle, { borderColor: getScoreColor(quizAttempt.score) }]}>
                    <Text style={[styles.scoreText, { color: getScoreColor(quizAttempt.score) }]}>
                      {Math.round(quizAttempt.score)}%
                    </Text>
                    <Text style={styles.scoreLabel}>{t('quiz.score')}</Text>
                  </View>
                  <View style={styles.scoreDetails}>
                    <Text style={[styles.performanceText, { color: getScoreColor(quizAttempt.score) }]}>
                      {getPerformanceText(quizAttempt.score)}
                    </Text>
                    <Text style={styles.accuracyText}>
                      {Math.round(quizAttempt.accuracy)}% {t('quiz.accuracy')}
                    </Text>
                  </View>
                </View>
              </View>

              {/* Statistics */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>{t('quizDetails.statistics')}</Text>
                <View style={styles.statsGrid}>
                  <View style={styles.statCard}>
                    <Icon name="checkmark-circle" size={24} color="#4CAF50" />
                    <Text style={styles.statValue}>{quizAttempt.correct_answers}</Text>
                    <Text style={styles.statLabel}>{t('quiz.correctAnswers')}</Text>
                  </View>
                  
                  <View style={styles.statCard}>
                    <Icon name="close-circle" size={24} color="#F44336" />
                    <Text style={styles.statValue}>{quizAttempt.incorrect_answers}</Text>
                    <Text style={styles.statLabel}>{t('quiz.wrongAnswers')}</Text>
                  </View>
                  
                  <View style={styles.statCard}>
                    <Icon name="arrow-forward-circle" size={24} color="#FF9800" />
                    <Text style={styles.statValue}>{quizAttempt.skipped_questions}</Text>
                    <Text style={styles.statLabel}>{t('quiz.skipped')}</Text>
                  </View>
                  
                  <View style={styles.statCard}>
                    <Icon name="time" size={24} color="#2196F3" />
                    <Text style={styles.statValue}>{formatTime(quizAttempt.time_taken)}</Text>
                    <Text style={styles.statLabel}>{t('quiz.timeSpent')}</Text>
                  </View>
                </View>
              </View>

              {/* Question Breakdown */}
              {attemptStats && attemptStats.length > 0 && (
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>{t('quizDetails.questionBreakdown')}</Text>
                  <View style={styles.questionsList}>
                    {attemptStats.map((stat, index) => (
                      <View key={index} style={styles.questionItem}>
                        <View style={styles.questionHeader}>
                          <Text style={styles.questionNumber}>Q{index + 1}</Text>
                          <View style={[
                            styles.statusBadge,
                            { backgroundColor: stat.is_correct ? '#E8F5E8' : '#FFEBEE' }
                          ]}>
                            <Icon 
                              name={stat.is_correct ? "checkmark" : "close"} 
                              size={16} 
                              color={stat.is_correct ? "#4CAF50" : "#F44336"} 
                            />
                            <Text style={[
                              styles.statusText,
                              { color: stat.is_correct ? "#4CAF50" : "#F44336" }
                            ]}>
                              {stat.is_correct ? t('quizDetails.correct') : t('quizDetails.incorrect')}
                            </Text>
                          </View>
                        </View>
                        <Text style={styles.questionText} numberOfLines={2}>
                          {stat.question_text}
                        </Text>
                        <View style={styles.answerInfo}>
                          <Text style={styles.answerLabel}>{t('quizDetails.yourAnswer')}: </Text>
                          <Text style={styles.answerText}>{stat.user_answer || t('quizDetails.notAnswered')}</Text>
                        </View>
                        <View style={styles.answerInfo}>
                          <Text style={styles.answerLabel}>{t('quizDetails.correctAnswer')}: </Text>
                          <Text style={[styles.answerText, { color: '#4CAF50' }]}>
                            {stat.correct_answer}
                          </Text>
                        </View>
                      </View>
                    ))}
                  </View>
                </View>
              )}
            </ScrollView>
          )}

          {/* Action Buttons */}
          {/* <View style={styles.actionButtons}>
            <TouchableOpacity
              style={styles.reviewButton}
              onPress={handleReviewAnswers}
              disabled={loading}
            >
              <Icon name="eye" size={20} color="#FFF" />
              <Text style={styles.reviewButtonText}>Review Answers</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.retakeButton}
              onPress={handleRetakeQuiz}
              disabled={loading}
            >
              <Icon name="refresh" size={20} color={COLORS.primary} />
              <Text style={styles.retakeButtonText}>Retake Quiz</Text>
            </TouchableOpacity>
          </View> */}
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: '#FFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: height * 0.9,
    minHeight: height * 0.9,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
  },
  closeButton: {
    padding: 8,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  infoCard: {
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 16,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  infoLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
    marginLeft: 8,
    marginRight: 8,
    minWidth: 80,
  },
  infoValue: {
    fontSize: 14,
    color: '#333',
    flex: 1,
  },
  scoreCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 20,
  },
  scoreCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 4,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 20,
  },
  scoreText: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  scoreLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  scoreDetails: {
    flex: 1,
  },
  performanceText: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
  },
  accuracyText: {
    fontSize: 14,
    color: '#666',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statCard: {
    width: (width - 60) / 2,
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginBottom: 12,
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 8,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  questionsList: {
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 16,
  },
  questionItem: {
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  questionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  questionNumber: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.primary,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
    marginLeft: 4,
  },
  questionText: {
    fontSize: 14,
    color: '#333',
    marginBottom: 8,
    lineHeight: 20,
  },
  answerInfo: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  answerLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: '#666',
  },
  answerText: {
    fontSize: 12,
    color: '#333',
    flex: 1,
  },
  actionButtons: {
    flexDirection: 'row',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  reviewButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: 12,
    marginRight: 8,
  },
  reviewButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  retakeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF',
    borderWidth: 2,
    borderColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: 12,
    marginLeft: 8,
  },
  retakeButtonText: {
    color: COLORS.primary,
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
});

export default QuizDetailsModal;
