import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  RefreshControl,
  Modal,
  Dimensions
} from 'react-native';
import { useTranslation } from 'react-i18next';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { COLORS, SIZES } from '../constants/theme';
import { formatTime } from '../utils';
import QuizCard from '../components/ui/QuizCard';
import QuizDetailsModal from '../components/QuizDetailsModal';
import QuizHistoryService from '../services/QuizHistoryService';

const { width } = Dimensions.get('window');

const QuizHistoryScreen = ({ navigation, onNavigateToHome }) => {
  const { t } = useTranslation();
  const [quizHistory, setQuizHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedQuiz, setSelectedQuiz] = useState(null);
  const [detailsModalVisible, setDetailsModalVisible] = useState(false);
  const [filter, setFilter] = useState('all'); // all, recent, high_score

  useEffect(() => {
    loadQuizHistory();
  }, []);

  const loadQuizHistory = async () => {
    try {
      setLoading(true);
      
      // Load from database only - no fallback to dummy data
      const dbResult = await QuizHistoryService.getUserQuizAttempts('anonymous', 50, 0);
      
      if (dbResult.success && dbResult.attempts.length > 0) {
        // Convert database format to UI format
        const formattedHistory = dbResult.attempts.map(attempt => {
          // Format the date for display
          const completedDate = new Date(attempt.completed_at);
          const formattedDate = completedDate.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
          });
          
          return {
            id: attempt.id,
            title: attempt.quiz_title || 'Generated Quiz',
            subject: attempt.subject || 'General',
            topic: attempt.topic || 'Mixed',
            score: attempt.score,
            totalQuestions: attempt.total_questions,
            correctAnswers: attempt.correct_answers,
            timeTaken: attempt.time_taken,
            completedAt: attempt.completed_at,
            date: formattedDate, // Add formatted date for display
            accuracy: attempt.accuracy,
            difficulty: attempt.difficulty || 'Medium',
            language: attempt.language || 'English'
          };
        });
        
        setQuizHistory(formattedHistory);} else {
        // No data found - show empty statesetQuizHistory([]);
      }
    } catch (error) {setQuizHistory([]);
      Alert.alert(t('common.error'), t('history.failedToLoad'));
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadQuizHistory();
    setRefreshing(false);
  }, []);

  const handleQuizPress = (quiz) => {
    setSelectedQuiz(quiz);
    setDetailsModalVisible(true);
  };

  const handleRetakeQuiz = (quiz) => {
    navigation.navigate('QuizScreen', { quiz });
  };

  const handleReviewAnswers = (reviewData) => {
    navigation.navigate('ReviewAnswersScreen', reviewData);
  };

  const getFilteredQuizzes = () => {
    switch (filter) {
      case 'recent':
        return quizHistory.slice(0, 10);
      case 'high_score':
        return quizHistory.filter(quiz => quiz.score >= 80);
      default:
        return quizHistory;
    }
  };

  const getScoreColor = (score) => {
    if (score >= 80) return COLORS.success;
    if (score >= 60) return COLORS.warning;
    return COLORS.error;
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'easy':
        return COLORS.success;
      case 'medium':
        return COLORS.warning;
      case 'hard':
        return COLORS.error;
      default:
        return COLORS.textSecondary;
    }
  };

  const Header = () => (
    <View style={styles.header}>
      <View style={styles.headerLeft}>
        <Text style={styles.headerTitle}>{t('history.title')}</Text>
        <Text style={styles.headerSubtitle}>
          {quizHistory.length} {quizHistory.length === 1 ? t('quiz.quiz') : t('quiz.quizzes')}
        </Text>
      </View>
      <TouchableOpacity
        style={styles.deleteAllButton}
        onPress={handleDeleteAllQuizzes}
      >
        <Icon name="delete-sweep" size={20} color={COLORS.error} />
        <Text style={styles.deleteAllButtonText}>{t('history.clearAll')}</Text>
      </TouchableOpacity>
    </View>
  );

  const FilterButtons = () => (
    <View style={styles.filterContainer}>
      <TouchableOpacity
        style={[styles.filterButton, filter === 'all' && styles.filterButtonActive]}
        onPress={() => setFilter('all')}
      >
        <Text style={[styles.filterButtonText, filter === 'all' && styles.filterButtonTextActive]}>
          {t('history.filterAll')}
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[styles.filterButton, filter === 'recent' && styles.filterButtonActive]}
        onPress={() => setFilter('recent')}
      >
        <Text style={[styles.filterButtonText, filter === 'recent' && styles.filterButtonTextActive]}>
          {t('history.filterRecent')}
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[styles.filterButton, filter === 'high_score' && styles.filterButtonActive]}
        onPress={() => setFilter('high_score')}
      >
        <Text style={[styles.filterButtonText, filter === 'high_score' && styles.filterButtonTextActive]}>
          {t('history.filterHighScore')}
        </Text>
      </TouchableOpacity>
    </View>
  );

  const handleDeleteQuiz = useCallback(async (quiz) => {
    Alert.alert(
      t('history.deleteQuiz'),
      t('history.deleteQuizConfirm', { title: quiz.title }),
      [
        {
          text: t('common.cancel'),
          style: 'cancel',
        },
        {
          text: t('common.delete'),
          style: 'destructive',
          onPress: async () => {
            try {
              const result = await QuizHistoryService.deleteQuizAttempt(quiz.id);
              if (result.success) {
                // Remove the quiz from the local state
                setQuizHistory(prev => prev.filter(q => q.id !== quiz.id));
                Alert.alert(t('common.success'), t('history.quizDeleted'));
              } else {
                Alert.alert(t('common.error'), result.message || t('history.failedToDeleteQuiz'));
              }
            } catch (error) {
              Alert.alert(t('common.error'), t('history.failedToDeleteQuiz'));
            }
          },
        },
      ]
    );
  }, [t]);

  const handleDeleteAllQuizzes = useCallback(async () => {
    Alert.alert(
      t('history.deleteAllQuizzes'),
      t('history.deleteAllConfirm'),
      [
        {
          text: t('common.cancel'),
          style: 'cancel',
        },
        {
          text: t('history.deleteAll'),
          style: 'destructive',
          onPress: async () => {
            try {
              const result = await QuizHistoryService.deleteAllQuizAttempts('anonymous');
              if (result.success) {
                setQuizHistory([]);
                Alert.alert(t('common.success'), result.message || t('history.allQuizzesDeleted'));
              } else {
                Alert.alert(t('common.error'), result.message || t('history.failedToDeleteQuizzes'));
              }
            } catch (error) {
              Alert.alert(t('common.error'), t('history.failedToDeleteQuizzes'));
            }
          },
        },
      ]
    );
  }, [t]);

  const QuizItem = ({ item, index }) => (
    <QuizCard
      item={item}
      variant="detailed"
      onPress={() => handleQuizPress(item)}
      onDelete={handleDeleteQuiz}
    />
  );

  // Convert selectedQuiz to the format expected by QuizDetailsModal
  const getQuizAttemptForModal = () => {
    if (!selectedQuiz) return null;
    
    return {
      id: selectedQuiz.id,
      quiz_id: selectedQuiz.id, // Assuming the quiz ID is the same as attempt ID for now
      score: selectedQuiz.score,
      total_questions: selectedQuiz.totalQuestions,
      correct_answers: selectedQuiz.correctAnswers,
      incorrect_answers: selectedQuiz.totalQuestions - selectedQuiz.correctAnswers,
      skipped_questions: 0, // We don't store this in the current format
      time_taken: selectedQuiz.timeTaken,
      accuracy: selectedQuiz.accuracy || selectedQuiz.score,
      completion_rate: 100, // Assuming 100% completion for now
      completed_at: selectedQuiz.completedAt || new Date().toISOString(),
      answers: {} // We don't store individual answers in the current format
    };
  };

  const EmptyState = () => (
    <View style={styles.emptyContainer}>
      <Icon name="history" size={64} color={COLORS.textLight} />
      <Text style={styles.emptyTitle}>{t('history.noHistory')}</Text>
      <Text style={styles.emptyText}>{t('history.emptyMessage')}</Text>
      <TouchableOpacity
        style={styles.createQuizButton}
        onPress={() => {
          if (onNavigateToHome) {
            onNavigateToHome();
          } else {
            // Fallback: try to navigate to MainTabs if callback not available
            navigation.navigate('MainTabs');
          }
        }}
      >
        <Icon name="add" size={20} color={COLORS.textWhite} />
        <Text style={styles.createQuizButtonText}>{t('quiz.generateQuiz')}</Text>
      </TouchableOpacity>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>{t('history.loading')}</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {quizHistory.length === 0 ? (
        <EmptyState />
      ) : (
        <View style={styles.content}>
          <Header />
          <FilterButtons />
          <FlatList
            data={getFilteredQuizzes()}
            renderItem={QuizItem}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={handleRefresh}
                colors={[COLORS.primary]}
              />
            }
            contentContainerStyle={styles.listContainer}
          />
        </View>
      )}

      <QuizDetailsModal
        isVisible={detailsModalVisible}
        onClose={() => setDetailsModalVisible(false)}
        quizAttempt={getQuizAttemptForModal()}
        onRetakeQuiz={handleRetakeQuiz}
        onReviewAnswers={handleReviewAnswers}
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
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SIZES.spacingLarge,
  },
  emptyTitle: {
    fontSize: SIZES.fontLarge,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginTop: SIZES.spacingLarge,
    marginBottom: SIZES.spacingMedium,
  },
  emptyText: {
    fontSize: SIZES.fontMedium,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: SIZES.spacingXLarge,
  },
  createQuizButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingHorizontal: SIZES.spacingLarge,
    paddingVertical: SIZES.spacingMedium,
    borderRadius: SIZES.radiusMedium,
  },
  createQuizButtonText: {
    color: COLORS.textWhite,
    fontSize: SIZES.fontMedium,
    fontWeight: '600',
    marginLeft: SIZES.spacingSmall,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SIZES.spacingLarge,
    paddingVertical: SIZES.spacingMedium,
    backgroundColor: COLORS.surface,
    marginBottom: SIZES.spacingSmall,
  },
  headerLeft: {
    flex: 1,
  },
  headerTitle: {
    fontSize: SIZES.fontLarge,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  headerSubtitle: {
    fontSize: SIZES.fontSmall,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  deleteAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SIZES.spacingMedium,
    paddingVertical: SIZES.spacingSmall,
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radiusSmall,
    borderWidth: 1,
    borderColor: COLORS.error,
  },
  deleteAllButtonText: {
    fontSize: SIZES.fontSmall,
    color: COLORS.error,
    fontWeight: '500',
    marginLeft: SIZES.spacingTiny,
  },
  filterContainer: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    marginHorizontal: SIZES.spacingLarge,
    marginTop: SIZES.spacingLarge,
    marginBottom: SIZES.spacingMedium,
    borderRadius: SIZES.radiusMedium,
    padding: SIZES.spacingTiny,
  },
  filterButton: {
    flex: 1,
    paddingVertical: SIZES.spacingMedium,
    alignItems: 'center',
    borderRadius: SIZES.radiusSmall,
  },
  filterButtonActive: {
    backgroundColor: COLORS.primary,
  },
  filterButtonText: {
    fontSize: SIZES.fontMedium,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  filterButtonTextActive: {
    color: COLORS.textWhite,
    fontWeight: '600',
  },
  listContainer: {
    paddingHorizontal: SIZES.spacingLarge,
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
    maxHeight: '80%',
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
  modalBody: {
    marginBottom: SIZES.spacingLarge,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: SIZES.spacingMedium,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  detailLabel: {
    fontSize: SIZES.fontMedium,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  detailValue: {
    fontSize: SIZES.fontMedium,
    color: COLORS.textPrimary,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  performanceIndicator: {
    marginTop: SIZES.spacingLarge,
    alignItems: 'center',
  },
  performanceTitle: {
    fontSize: SIZES.fontMedium,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: SIZES.spacingMedium,
  },
  performanceBar: {
    width: '100%',
    height: 8,
    backgroundColor: COLORS.borderLight,
    borderRadius: SIZES.radiusSmall,
    overflow: 'hidden',
    marginBottom: SIZES.spacingSmall,
  },
  performanceFill: {
    height: '100%',
    borderRadius: SIZES.radiusSmall,
  },
  performanceText: {
    fontSize: SIZES.fontSmall,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: SIZES.spacingMedium,
  },
  retakeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    paddingVertical: SIZES.spacingMedium,
    borderRadius: SIZES.radiusMedium,
  },
  retakeButtonText: {
    color: COLORS.textWhite,
    fontSize: SIZES.fontMedium,
    fontWeight: '600',
    marginLeft: SIZES.spacingSmall,
  },
  closeButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.backgroundDark,
    paddingVertical: SIZES.spacingMedium,
    borderRadius: SIZES.radiusMedium,
  },
  closeButtonText: {
    color: COLORS.textPrimary,
    fontSize: SIZES.fontMedium,
    fontWeight: '600',
  },
});

export default QuizHistoryScreen; 