import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { COLORS, SIZES } from '../../constants/theme';
import { formatTime } from '../../utils';

const QuizCard = ({ 
  item, 
  onPress, 
  onDelete,
  variant = 'detailed', // 'detailed' for history, 'simple' for recent
  style 
}) => {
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

  if (variant === 'simple') {
    return (
      <TouchableOpacity
        style={[styles.simpleCard, style]}
        onPress={onPress}
      >
        <View style={styles.simpleCardInfo}>
          <Text style={styles.simpleCardTitle}>{item.title}</Text>
          <Text style={styles.simpleCardSubject}>{item.subject}</Text>
          <View style={styles.simpleCardDetails}>
            <Text style={styles.simpleCardDate}>{item.date}</Text>
            <Text style={styles.simpleCardTime}>{formatTime(item.timeTaken)}</Text>
          </View>
        </View>
        <View style={styles.simpleCardScore}>
          <Text style={[styles.simpleScoreText, { color: getScoreColor(item.score) }]}>
            {item.score}%
          </Text>
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <View style={[styles.detailedCard, style]}>
      <TouchableOpacity
        style={styles.detailedCardContent}
        onPress={onPress}
      >
        <View style={styles.detailedCardHeader}>
          <View style={styles.detailedCardMainInfo}>
            <Text style={styles.detailedCardTitle}>{item.title}</Text>
            <Text style={styles.detailedCardSubject}>{item.subject}</Text>
          </View>
          <View style={styles.detailedCardScore}>
            <Text style={[styles.detailedScoreText, { color: getScoreColor(item.score) }]}>
              {item.score}%
            </Text>
          </View>
        </View>
        
        <View style={styles.detailedCardDetails}>
          <View style={styles.detailedCardDetailItem}>
            <Icon name="calendar-today" size={14} color={COLORS.textSecondary} />
            <Text style={styles.detailedCardDetailText}>{item.date}</Text>
          </View>
          <View style={styles.detailedCardDetailItem}>
            <Icon name="quiz" size={14} color={COLORS.textSecondary} />
            <Text style={styles.detailedCardDetailText}>
              {item.correctAnswers}/{item.totalQuestions}
            </Text>
          </View>
          <View style={styles.detailedCardDetailItem}>
            <Icon name="timer" size={14} color={COLORS.textSecondary} />
            <Text style={styles.detailedCardDetailText}>{formatTime(item.timeTaken)}</Text>
          </View>
          <View style={styles.detailedCardDetailItem}>
            <Icon name="tune" size={14} color={getDifficultyColor(item.difficulty)} />
            <Text style={[styles.detailedCardDetailText, { color: getDifficultyColor(item.difficulty) }]}>
              {item.difficulty}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
      
      {onDelete && (
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => onDelete(item)}
        >
          <Icon name="delete" size={20} color={COLORS.error} />
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  // Simple card styles (for recent quizzes)
  simpleCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  simpleCardInfo: {
    flex: 1,
  },
  simpleCardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  simpleCardSubject: {
    fontSize: 14,
    color: '#666',
    marginBottom: 6,
  },
  simpleCardDetails: {
    flexDirection: 'row',
    gap: 12,
  },
  simpleCardDate: {
    fontSize: 12,
    color: '#888',
  },
  simpleCardTime: {
    fontSize: 12,
    color: '#888',
  },
  simpleCardScore: {
    alignItems: 'center',
  },
  simpleScoreText: {
    fontSize: 18,
    fontWeight: 'bold',
  },

  // Detailed card styles (for history)
  detailedCard: {
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radiusLarge,
    padding: SIZES.spacingLarge,
    marginBottom: SIZES.spacingMedium,
    elevation: 2,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  detailedCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SIZES.spacingMedium,
  },
  detailedCardMainInfo: {
    flex: 1,
  },
  detailedCardTitle: {
    fontSize: SIZES.fontMedium,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: SIZES.spacingTiny,
  },
  detailedCardSubject: {
    fontSize: SIZES.fontSmall,
    color: COLORS.textSecondary,
  },
  detailedCardScore: {
    alignItems: 'center',
  },
  detailedScoreText: {
    fontSize: SIZES.fontLarge,
    fontWeight: 'bold',
  },
  detailedCardDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: SIZES.spacingMedium,
  },
  detailedCardDetailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    minWidth: '20%',
  },
  detailedCardDetailText: {
    fontSize: SIZES.fontTiny,
    color: COLORS.textSecondary,
    marginLeft: SIZES.spacingTiny,
  },
  detailedCardContent: {
    flex: 1,
  },
  deleteButton: {
    position: 'absolute',
    top: SIZES.spacingMedium,
    right: SIZES.spacingMedium,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
});

export default QuizCard; 