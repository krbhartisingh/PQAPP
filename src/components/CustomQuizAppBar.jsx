import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
  StatusBar,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import { COLORS } from '../constants/theme';

const CustomQuizAppBar = ({ 
  title,
  questionCounter,
  onBackPress,
  onAnswerSheetPress,
  timer,
  isTimerCritical = false
}) => {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} />
      
      <View style={styles.content}>
        {/* Left side - Back button */}
        <TouchableOpacity 
          style={styles.backButton}
          onPress={onBackPress}
          activeOpacity={0.7}
        >
          <Icon name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>

        {/* Center - Quiz info */}
        <View style={styles.centerContainer}>
          <Text style={styles.quizTitle} numberOfLines={1}>
            {title}
          </Text>
          <Text style={styles.questionCounter}>
            {questionCounter}
          </Text>
        </View>

        {/* Right side - Timer and Answer Sheet */}
        <View style={styles.actionsContainer}>
          {/* Timer */}
          {timer && (
            <View style={[
              styles.timerContainer,
              isTimerCritical && styles.timerCritical
            ]}>
              <Icon 
                name="time-outline" 
                size={16} 
                color={isTimerCritical ? '#FF5722' : '#fff'} 
              />
              <Text style={[
                styles.timerText,
                isTimerCritical && styles.timerTextCritical
              ]}>
                {timer}
              </Text>
            </View>
          )}

          {/* Answer Sheet Button */}
          <TouchableOpacity
            style={styles.actionButton}
            onPress={onAnswerSheetPress}
            activeOpacity={0.7}
          >
            <Icon name="grid-outline" size={24} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.primary,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    minHeight: 64,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerContainer: {
    flex: 1,
    alignItems: 'center',
    marginHorizontal: 16,
  },
  quizTitle: {
    fontSize: 16,
    color: '#fff',
    fontWeight: '600',
    textAlign: 'center',
  },
  questionCounter: {
    fontSize: 12,
    color: '#E3F2FD',
    fontWeight: '400',
    marginTop: 2,
    textAlign: 'center',
  },
  actionsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 8,
  },
  timerCritical: {
    backgroundColor: 'rgba(255, 87, 34, 0.2)',
    borderWidth: 1,
    borderColor: '#FF5722',
  },
  timerText: {
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 4,
    color: '#fff',
  },
  timerTextCritical: {
    color: '#FF5722',
  },
  actionButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
});

export default CustomQuizAppBar; 