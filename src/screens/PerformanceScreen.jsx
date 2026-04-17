import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
  Dimensions,
  Alert
} from 'react-native';
import { useTranslation } from 'react-i18next';
import Icon from 'react-native-vector-icons/MaterialIcons';
import PerformanceService from '../services/PerformanceService';
import { COLORS, SIZES } from '../constants/theme';
import { formatTime } from '../utils';

const { width } = Dimensions.get('window');

const PerformanceScreen = ({ navigation }) => {
  const { t } = useTranslation();
  const [performanceData, setPerformanceData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState('today'); // today, week, month

  useEffect(() => {
    loadPerformanceData();
  }, []);

  const loadPerformanceData = async () => {
    try {
      setLoading(true);
      
      // Load real performance data from SQLite database
      const [summaryResult, timeResult] = await Promise.all([
        PerformanceService.getUserPerformanceSummary('anonymous'),
        PerformanceService.getPerformanceByTime('anonymous')
      ]);
      
      if (summaryResult.success && summaryResult.performance) {
        const perf = summaryResult.performance;
        const timePerf = timeResult.success ? timeResult.performanceByTime : null;
        
        const data = {
          totalQuizzes: perf.totalQuizzes || 0,
          averageScore: perf.averageScore || 0,
          bestScore: perf.bestScore || 0,
          worstScore: perf.worstScore || 0,
          totalTimeSpent: perf.totalTimeSpent || 0,
          averageTimePerQuiz: perf.averageTimePerQuiz || 0,
          performanceByTime: timePerf || {
            today: { quizzes: [], totalQuizzes: 0, averageScore: 0, bestScore: 0 },
            week: { data: {}, totalQuizzes: 0, averageScore: 0, bestScore: 0 },
            month: { data: {}, totalQuizzes: 0, averageScore: 0, bestScore: 0 }
          }
        };
        
        setPerformanceData(data);
      } else {
        // No performance data found - show empty state
        setPerformanceData({
          totalQuizzes: 0,
          averageScore: 0,
          bestScore: 0,
          worstScore: 0,
          totalTimeSpent: 0,
          averageTimePerQuiz: 0,
          performanceByTime: {
            today: { quizzes: [], totalQuizzes: 0, averageScore: 0, bestScore: 0 },
            week: { data: {}, totalQuizzes: 0, averageScore: 0, bestScore: 0 },
            month: { data: {}, totalQuizzes: 0, averageScore: 0, bestScore: 0 }
          }
        });
      }
    } catch (error) {setPerformanceData({
        totalQuizzes: 0,
        averageScore: 0,
        bestScore: 0,
        worstScore: 0,
        totalTimeSpent: 0,
        averageTimePerQuiz: 0,
        performanceByTime: {
          today: { quizzes: [], totalQuizzes: 0, averageScore: 0, bestScore: 0 },
          week: { data: {}, totalQuizzes: 0, averageScore: 0, bestScore: 0 },
          month: { data: {}, totalQuizzes: 0, averageScore: 0, bestScore: 0 }
        }
      });
      Alert.alert(t('common.error'), t('performance.failedToLoadData'));
    } finally {
      setLoading(false);
    }
  };

  const OverviewCard = () => (
    <View style={styles.overviewCard}>
      <Text style={styles.cardTitle}>{t('performance.overview')}</Text>
      <View style={styles.overviewStats}>
        <View style={styles.overviewStat}>
          <Text style={styles.statValue}>{performanceData.totalQuizzes}</Text>
          <Text style={styles.statLabel}>{t('performance.totalQuizzes')}</Text>
        </View>
        <View style={styles.overviewStat}>
          <Text style={styles.statValue}>{performanceData.averageScore}%</Text>
          <Text style={styles.statLabel}>{t('performance.averageScore')}</Text>
        </View>
        <View style={styles.overviewStat}>
          <Text style={styles.statValue}>{performanceData.bestScore}%</Text>
          <Text style={styles.statLabel}>{t('performance.bestScore')}</Text>
        </View>
        <View style={styles.overviewStat}>
          <Text style={styles.statValue}>{performanceData.worstScore}%</Text>
          <Text style={styles.statLabel}>{t('performance.worstScore')}</Text>
        </View>
      </View>
    </View>
  );

  const StatsCard = () => (
    <View style={styles.statsCard}>
      <View style={styles.statRow}>
        <View style={styles.statItem}>
          <Icon name="timer" size={24} color={COLORS.primary} />
          <View style={styles.statInfo}>
            <Text style={styles.statMainText}>{formatTime(performanceData.totalTimeSpent)}</Text>
            <Text style={styles.statSubText}>{t('performance.totalTime')}</Text>
          </View>
        </View>
        <View style={styles.statItem}>
          <Icon name="speed" size={24} color={COLORS.secondary} />
          <View style={styles.statInfo}>
            <Text style={styles.statMainText}>{formatTime(performanceData.averageTimePerQuiz)}</Text>
            <Text style={styles.statSubText}>{t('performance.avgPerQuiz')}</Text>
          </View>
        </View>
      </View>
      <View style={styles.statRow}>
        <View style={styles.statItem}>
          <Icon name="local-fire-department" size={24} color={COLORS.warning} />
          <View style={styles.statInfo}>
            <Text style={styles.statMainText}>{performanceData.streak || 0}</Text>
            <Text style={styles.statSubText}>{t('performance.dayStreak')}</Text>
          </View>
        </View>
        <View style={styles.statItem}>
          <Icon name="trending-up" size={24} color={COLORS.success} />
          <View style={styles.statInfo}>
            <Text style={styles.statMainText}>{performanceData.bestScore - performanceData.worstScore}%</Text>
            <Text style={styles.statSubText}>{t('performance.improvement')}</Text>
          </View>
        </View>
      </View>
    </View>
  );

  const PeriodSelector = () => (
    <View style={styles.periodSelector}>
      <TouchableOpacity
        style={[styles.periodButton, selectedPeriod === 'today' && styles.periodButtonActive]}
        onPress={() => setSelectedPeriod('today')}
      >
        <Text style={[styles.periodButtonText, selectedPeriod === 'today' && styles.periodButtonTextActive]}>
          {t('performance.today')}
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[styles.periodButton, selectedPeriod === 'week' && styles.periodButtonActive]}
        onPress={() => setSelectedPeriod('week')}
      >
        <Text style={[styles.periodButtonText, selectedPeriod === 'week' && styles.periodButtonTextActive]}>
          {t('performance.week')}
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[styles.periodButton, selectedPeriod === 'month' && styles.periodButtonActive]}
        onPress={() => setSelectedPeriod('month')}
      >
        <Text style={[styles.periodButtonText, selectedPeriod === 'month' && styles.periodButtonTextActive]}>
          {t('performance.month')}
        </Text>
      </TouchableOpacity>
    </View>
  );

  const TodayChart = () => {
    const todayData = performanceData.performanceByTime?.today || { quizzes: [], totalQuizzes: 0, averageScore: 0, bestScore: 0 };
    
    return (
      <View style={styles.chartContainer}>
        <Text style={styles.chartTitle}>{t('performance.todaysQuizScores')}</Text>
        {todayData.quizzes.length > 0 ? (
          <View style={styles.chartBars}>
            {todayData.quizzes.map((quiz, index) => (
              <View key={index} style={styles.barContainer}>
                <View style={styles.barWrapper}>
                  <View
                    style={[
                      styles.bar,
                      {
                        height: Math.max((quiz.score / 100) * 100, 10),
                        backgroundColor: quiz.score >= 80 ? COLORS.success : quiz.score >= 60 ? COLORS.warning : COLORS.error
                      }
                    ]}
                  />
                </View>
                <Text style={styles.barLabel}>Q{index + 1}</Text>
                <Text style={styles.barValue}>{quiz.score}%</Text>
              </View>
            ))}
          </View>
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateText}>{t('performance.noQuizzesToday')}</Text>
          </View>
        )}
      </View>
    );
  };

  const WeeklyChart = () => {
    const weekData = performanceData.performanceByTime?.week || { data: {}, totalQuizzes: 0, averageScore: 0, bestScore: 0 };
    const dayNames = [
      t('performance.dayNames.sun'),
      t('performance.dayNames.mon'),
      t('performance.dayNames.tue'),
      t('performance.dayNames.wed'),
      t('performance.dayNames.thu'),
      t('performance.dayNames.fri'),
      t('performance.dayNames.sat')
    ];
    
    return (
      <View style={styles.chartContainer}>
        <Text style={styles.chartTitle}>{t('performance.thisWeeksQuizScores')}</Text>
        {weekData.totalQuizzes > 0 ? (
          <View style={styles.chartBars}>
            {dayNames.map((dayName, index) => {
              const dayKey = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][index];
              const dayQuizzes = weekData.data[dayKey] || [];
              const avgScore = dayQuizzes.length > 0 ? Math.round(dayQuizzes.reduce((sum, q) => sum + q.score, 0) / dayQuizzes.length) : 0;
              
              return (
                <View key={index} style={styles.barContainer}>
                  <View style={styles.barWrapper}>
                    <View
                      style={[
                        styles.bar,
                        {
                          height: Math.max((avgScore / 100) * 100, 10),
                          backgroundColor: avgScore >= 80 ? COLORS.success : avgScore >= 60 ? COLORS.warning : COLORS.error
                        }
                      ]}
                    />
                  </View>
                  <Text style={styles.barLabel}>{dayName}</Text>
                  <Text style={styles.barValue}>{avgScore}%</Text>
                  <Text style={styles.barCount}>{dayQuizzes.length}q</Text>
                </View>
              );
            })}
          </View>
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateText}>{t('performance.noQuizzesThisWeek')}</Text>
          </View>
        )}
      </View>
    );
  };

  const MonthlyChart = () => {
    const monthData = performanceData.performanceByTime?.month || { data: {}, totalQuizzes: 0, averageScore: 0, bestScore: 0 };
    const daysWithQuizzes = Object.keys(monthData.data).sort((a, b) => parseInt(a) - parseInt(b));
    
    return (
      <View style={styles.chartContainer}>
        <Text style={styles.chartTitle}>{t('performance.thisMonthsQuizScores')}</Text>
        {monthData.totalQuizzes > 0 ? (
          <View style={styles.chartBars}>
            {daysWithQuizzes.slice(0, 7).map((day, index) => {
              const dayQuizzes = monthData.data[day] || [];
              const avgScore = dayQuizzes.length > 0 ? Math.round(dayQuizzes.reduce((sum, q) => sum + q.score, 0) / dayQuizzes.length) : 0;
              
              return (
                <View key={index} style={styles.barContainer}>
                  <View style={styles.barWrapper}>
                    <View
                      style={[
                        styles.bar,
                        {
                          height: Math.max((avgScore / 100) * 100, 10),
                          backgroundColor: avgScore >= 80 ? COLORS.success : avgScore >= 60 ? COLORS.warning : COLORS.error
                        }
                      ]}
                    />
                  </View>
                  <Text style={styles.barLabel}>{day}</Text>
                  <Text style={styles.barValue}>{avgScore}%</Text>
                  <Text style={styles.barCount}>{dayQuizzes.length}q</Text>
                </View>
              );
            })}
          </View>
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateText}>{t('performance.noQuizzesThisMonth')}</Text>
          </View>
        )}
      </View>
    );
  };

  const renderChart = () => {
    switch (selectedPeriod) {
      case 'today':
        return <TodayChart />;
      case 'week':
        return <WeeklyChart />;
      case 'month':
        return <MonthlyChart />;
      default:
        return <TodayChart />;
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>{t('performance.loadingData')}</Text>
        </View>
      </View>
    );
  }

  if (!performanceData) {
    return (
      <View style={styles.container}>
        <View style={styles.errorContainer}>
          <Icon name="error" size={48} color={COLORS.error} />
          <Text style={styles.errorText}>{t('performance.failedToLoadData')}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={loadPerformanceData}>
            <Text style={styles.retryButtonText}>{t('common.tryAgain')}</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <OverviewCard />
        <StatsCard />
        <PeriodSelector />
        {renderChart()}
      </ScrollView>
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
  overviewCard: {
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
  cardTitle: {
    fontSize: SIZES.fontLarge,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: SIZES.spacingLarge,
  },
  overviewStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  overviewStat: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: SIZES.fontXXLarge,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: SIZES.spacingTiny,
  },
  statLabel: {
    fontSize: SIZES.fontSmall,
    color: COLORS.textSecondary,
  },
  statsCard: {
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
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SIZES.spacingLarge,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  statInfo: {
    marginLeft: SIZES.spacingMedium,
  },
  statMainText: {
    fontSize: SIZES.fontMedium,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  statSubText: {
    fontSize: SIZES.fontSmall,
    color: COLORS.textSecondary,
  },
  periodSelector: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radiusMedium,
    padding: SIZES.spacingTiny,
    marginBottom: SIZES.spacingLarge,
  },
  periodButton: {
    flex: 1,
    paddingVertical: SIZES.spacingMedium,
    alignItems: 'center',
    borderRadius: SIZES.radiusSmall,
  },
  periodButtonActive: {
    backgroundColor: COLORS.primary,
  },
  periodButtonText: {
    fontSize: SIZES.fontMedium,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  periodButtonTextActive: {
    color: COLORS.textWhite,
    fontWeight: '600',
  },
  chartContainer: {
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
  chartTitle: {
    fontSize: SIZES.fontLarge,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: SIZES.spacingLarge,
  },
  chartBars: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    height: 120,
  },
  barContainer: {
    alignItems: 'center',
    flex: 1,
  },
  barWrapper: {
    height: 100,
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  bar: {
    width: 20,
    borderRadius: SIZES.radiusSmall,
    minHeight: 10,
  },
  barLabel: {
    fontSize: SIZES.fontTiny,
    color: COLORS.textSecondary,
    marginTop: SIZES.spacingTiny,
  },
  barValue: {
    fontSize: SIZES.fontTiny,
    color: COLORS.textPrimary,
    fontWeight: '600',
  },
  monthlyList: {
    gap: SIZES.spacingMedium,
  },
  monthlyItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: SIZES.spacingMedium,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  monthlyInfo: {
    flex: 1,
  },
  monthlyMonth: {
    fontSize: SIZES.fontMedium,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  monthlyQuizzes: {
    fontSize: SIZES.fontSmall,
    color: COLORS.textSecondary,
  },
  monthlyScore: {
    alignItems: 'flex-end',
    minWidth: 80,
  },
  monthlyScoreText: {
    fontSize: SIZES.fontMedium,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: SIZES.spacingTiny,
  },
  monthlyScoreBar: {
    width: 60,
    height: 4,
    backgroundColor: COLORS.borderLight,
    borderRadius: SIZES.radiusSmall,
    overflow: 'hidden',
  },
  monthlyScoreFill: {
    height: '100%',
    borderRadius: SIZES.radiusSmall,
  },
  subjectList: {
    gap: SIZES.spacingMedium,
  },
  subjectItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: SIZES.spacingMedium,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  subjectInfo: {
    flex: 1,
  },
  subjectName: {
    fontSize: SIZES.fontMedium,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  subjectQuizzes: {
    fontSize: SIZES.fontSmall,
    color: COLORS.textSecondary,
  },
  subjectScore: {
    alignItems: 'flex-end',
    minWidth: 80,
  },
  subjectScoreText: {
    fontSize: SIZES.fontMedium,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: SIZES.spacingTiny,
  },
  subjectScoreBar: {
    width: 60,
    height: 4,
    backgroundColor: COLORS.borderLight,
    borderRadius: SIZES.radiusSmall,
    overflow: 'hidden',
  },
  subjectScoreFill: {
    height: '100%',
    borderRadius: SIZES.radiusSmall,
  },
  // New styles for time-based charts
  todayStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: SIZES.spacingLarge,
  },
  todayStat: {
    alignItems: 'center',
  },
  todayStatValue: {
    fontSize: SIZES.fontXLarge,
    fontWeight: '700',
    color: COLORS.primary,
    marginBottom: SIZES.spacingTiny,
  },
  todayStatLabel: {
    fontSize: SIZES.fontSmall,
    color: COLORS.textSecondary,
  },
  weekStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: SIZES.spacingLarge,
  },
  weekStat: {
    alignItems: 'center',
  },
  weekStatValue: {
    fontSize: SIZES.fontXLarge,
    fontWeight: '700',
    color: COLORS.primary,
    marginBottom: SIZES.spacingTiny,
  },
  weekStatLabel: {
    fontSize: SIZES.fontSmall,
    color: COLORS.textSecondary,
  },
  monthStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: SIZES.spacingLarge,
  },
  monthStat: {
    alignItems: 'center',
  },
  monthStatValue: {
    fontSize: SIZES.fontXLarge,
    fontWeight: '700',
    color: COLORS.primary,
    marginBottom: SIZES.spacingTiny,
  },
  monthStatLabel: {
    fontSize: SIZES.fontSmall,
    color: COLORS.textSecondary,
  },
  scoreBar: {
    height: 8,
    backgroundColor: COLORS.borderLight,
    borderRadius: SIZES.radiusSmall,
    overflow: 'hidden',
  },
  scoreBarFill: {
    height: '100%',
    borderRadius: SIZES.radiusSmall,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: SIZES.spacingXLarge,
  },
  emptyStateText: {
    fontSize: SIZES.fontMedium,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  barCount: {
    fontSize: SIZES.fontTiny,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
});

export default PerformanceScreen; 