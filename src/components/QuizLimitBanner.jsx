import React, { useState, useEffect, useImperativeHandle, forwardRef } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useTranslation } from 'react-i18next';
import { COLORS } from '../constants/theme';
import QuizLimitService from '../services/QuizLimitService';

/**
 * QuizLimitBanner - Shows wallet-based quiz credit status
 * Displays: available credits, daily usage, and refresh button
 * Can be refreshed externally via ref.refresh()
 */
const QuizLimitBanner = forwardRef(({ onRefresh }, ref) => {
  const { t } = useTranslation();
  const [limitInfo, setLimitInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadLimitInfo();
  }, []);

  const loadLimitInfo = async () => {
    try {
      setLoading(true);
      const info = await QuizLimitService.checkLimit();
      setLimitInfo(info);
    } catch (error) {
      // Silent fail - hide banner on error
      setLimitInfo(null);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadLimitInfo();
    setRefreshing(false);
    onRefresh?.();
  };

  // Expose refresh method to parent components
  useImperativeHandle(ref, () => ({
    refresh: handleRefresh
  }));

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="small" color={COLORS.primary} />
        <Text style={styles.loadingText}>{t('quiz.checkingCredits', { defaultValue: 'Checking your credits...' })}</Text>
      </View>
    );
  }

  if (!limitInfo) {
    return null; // Hide banner if no limit info
  }

  const { canGenerate, availableCredits, creditsRequired, dailyUsage } = limitInfo;
  const hasCredits = availableCredits > 0;

  return (
    <View style={[styles.container, !hasCredits && styles.containerError]}>
      <View style={styles.content}>
        <Icon 
          name={hasCredits ? "wallet" : "alert-circle"} 
          size={20} 
          color={hasCredits ? "#51CF66" : "#FF6B6B"} 
        />
        <View style={styles.textContainer}>
          <Text style={[styles.mainText, !hasCredits && styles.errorText]}>
            {hasCredits 
              ? `${availableCredits} ${t('quiz.quiz')} ${availableCredits === 1 ? t('quiz.credit') : t('quiz.credits')} ${t('quiz.available')}`
              : t('quiz.noQuizCreditsAvailable')
            }
          </Text>
          {dailyUsage && (
            <Text style={styles.subText}>
              {dailyUsage.today || 0} {dailyUsage.today === 1 ? t('quiz.quiz') : t('quiz.quizzes')} {t('quiz.generatedToday')}
            </Text>
          )}
        </View>
      </View>
      <TouchableOpacity 
        onPress={handleRefresh} 
        disabled={refreshing}
        style={styles.refreshButton}
      >
        <Icon 
          name="refresh" 
          size={18} 
          color={COLORS.textSecondary} 
          style={refreshing && styles.rotating}
        />
      </TouchableOpacity>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F8F9FA',
    borderRadius: 10,
    padding: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E9ECEF',
  },
  containerError: {
    backgroundColor: '#FFF5F5',
    borderColor: '#FFE3E3',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  textContainer: {
    marginLeft: 10,
    flex: 1,
  },
  mainText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  errorText: {
    color: '#C92A2A',
  },
  subText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  loadingText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginLeft: 10,
  },
  refreshButton: {
    padding: 4,
    marginLeft: 8,
  },
  rotating: {
    // Add rotation animation if needed
  },
});

export default QuizLimitBanner;
