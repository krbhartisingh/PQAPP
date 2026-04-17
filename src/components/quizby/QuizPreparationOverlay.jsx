import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Dimensions,
  Modal,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { COLORS } from '../../constants/theme';

const { width: screenWidth } = Dimensions.get('window');

const QuizPreparationOverlay = ({ 
  isVisible, 
  examName, 
  subjectName, 
  topicName, 
  duration,
  language 
}) => {
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (isVisible) {
      // Start pulse animation
      const pulseAnimation = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.2,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      );
      
      // Start progress animation
      const progressAnimation = Animated.timing(progressAnim, {
        toValue: 1,
        duration: 3000,
        useNativeDriver: false,
      });

      pulseAnimation.start();
      progressAnimation.start();

      return () => {
        pulseAnimation.stop();
        progressAnimation.stop();
      };
    }
  }, [isVisible, pulseAnim, progressAnim]);

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <Modal
      visible={isVisible}
      transparent={true}
      animationType="fade"
    >
      <View style={styles.overlay}>
        <View style={styles.container}>
        {/* Animated Icon */}
        <Animated.View style={[
          styles.iconContainer,
          { transform: [{ scale: pulseAnim }] }
        ]}>
          <Icon name="school-outline" size={60} color={COLORS.primary} />
        </Animated.View>

        {/* Title */}
        <Text style={styles.title}>Preparing Your Exam</Text>
        <Text style={styles.subtitle}>Please wait while we set up your quiz...</Text>

        {/* Quiz Details */}
        <View style={styles.detailsContainer}>
          <View style={styles.detailRow}>
            <Icon name="library-outline" size={16} color="#666" />
            <Text style={styles.detailLabel}>Exam:</Text>
            <Text style={styles.detailValue}>{examName}</Text>
          </View>
          
          <View style={styles.detailRow}>
            <Icon name="book-outline" size={16} color="#666" />
            <Text style={styles.detailLabel}>Subject:</Text>
            <Text style={styles.detailValue}>{subjectName}</Text>
          </View>
          
          {topicName && (
            <View style={styles.detailRow}>
              <Icon name="bookmark-outline" size={16} color="#666" />
              <Text style={styles.detailLabel}>Topic:</Text>
              <Text style={styles.detailValue}>{topicName}</Text>
            </View>
          )}
          
          <View style={styles.detailRow}>
            <Icon name="time-outline" size={16} color="#666" />
            <Text style={styles.detailLabel}>Duration:</Text>
            <Text style={styles.detailValue}>{duration}</Text>
          </View>
          
          <View style={styles.detailRow}>
            <Icon name="language-outline" size={16} color="#666" />
            <Text style={styles.detailLabel}>Language:</Text>
            <Text style={styles.detailValue}>{language}</Text>
          </View>
        </View>

        {/* Progress Bar */}
        <View style={styles.progressContainer}>
          <View style={styles.progressBar}>
            <Animated.View style={[
              styles.progressFill,
              { width: progressWidth }
            ]} />
          </View>
          <Text style={styles.progressText}>Generating questions...</Text>
        </View>

        {/* Loading Steps */}
        <View style={styles.stepsContainer}>
          <View style={styles.stepItem}>
            <Icon name="checkmark-circle" size={16} color="#4CAF50" />
            <Text style={styles.stepText}>Analyzing requirements</Text>
          </View>
          <View style={styles.stepItem}>
            <Icon name="checkmark-circle" size={16} color="#4CAF50" />
            <Text style={styles.stepText}>Connecting to AI</Text>
          </View>
          <View style={styles.stepItem}>
            <Icon name="sync-circle" size={16} color={COLORS.primary} />
            <Text style={styles.stepText}>Generating custom questions</Text>
          </View>
        </View>
      </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 30,
    alignItems: 'center',
    width: screenWidth * 0.85,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  iconContainer: {
    width: 100,
    height: 100,
    backgroundColor: `${COLORS.primary}20`,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#333',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 30,
    textAlign: 'center',
  },
  detailsContainer: {
    width: '100%',
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 16,
    marginBottom: 25,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  detailLabel: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
    marginRight: 8,
    fontWeight: '500',
  },
  detailValue: {
    fontSize: 14,
    color: '#333',
    fontWeight: '600',
    flex: 1,
  },
  progressContainer: {
    width: '100%',
    alignItems: 'center',
    marginBottom: 25,
  },
  progressBar: {
    width: '100%',
    height: 6,
    backgroundColor: '#E0E0E0',
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: 3,
  },
  progressText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  stepsContainer: {
    width: '100%',
  },
  stepItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  stepText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
    fontWeight: '500',
  },
});

export default QuizPreparationOverlay; 