import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Dimensions,
  Modal,
  Alert,
  Animated,
  StatusBar,
  FlatList,
  SafeAreaView,
  BackHandler
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { calculateScore, formatTime } from '../utils';
import { COLORS } from '../constants/theme';
import CustomQuizAppBar from '../components/CustomQuizAppBar';
import QuizService from '../services/QuizService';
import QuizHistoryService from '../services/QuizHistoryService';
import PerformanceService from '../services/PerformanceService';

const { width, height } = Dimensions.get('window');

const QuizScreen = ({ route, navigation }) => {
  const { quiz } = route.params;
  const [storedQuizId, setStoredQuizId] = useState(null);
  
  // Core state
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState(new Array(quiz.questions.length).fill(null));
  const [reviewMarked, setReviewMarked] = useState(new Array(quiz.questions.length).fill(false));
  const [skippedQuestions, setSkippedQuestions] = useState(new Set());
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  
  // Timer state
  const [timeLeft, setTimeLeft] = useState((quiz.duration || 30) * 60); // Convert minutes to seconds
  const [isTimerRunning, setIsTimerRunning] = useState(true);
  
  // UI state
  const [showExplanation, setShowExplanation] = useState(false);
  const [isQuizCompleted, setIsQuizCompleted] = useState(false);
  const [isExiting, setIsExiting] = useState(false);

  const [showAnswerSheet, setShowAnswerSheet] = useState(false);
  const [startTime] = useState(Date.now());
  const [endTime, setEndTime] = useState(null);

  // Store quiz in database when component mounts
  useEffect(() => {
    storeQuizInDatabase();
  }, []);

  const storeQuizInDatabase = async () => {
    try {
      if (!quiz || !quiz.questions || quiz.questions.length === 0) {        return;
      }

      const quizData = {
        id: quiz.id || `quiz_${Date.now()}`,
        title: quiz.title || 'Generated Quiz',
        subject: quiz.subject || 'General',
        topic: quiz.topic || 'Mixed',
        difficulty: quiz.difficulty || 'Medium',
        language: quiz.language || 'English',
        questions: quiz.questions,
        timePerQuestion: quiz.timePerQuestion || 60
      };

      const result = await QuizService.storeQuiz(quizData);
      if (result.success) {
        setStoredQuizId(result.quizId);      } else {      }
    } catch (error) {    }
  };
  
  // Animations
  const [progressAnim] = useState(new Animated.Value(0));
  const [timerPulse] = useState(new Animated.Value(1));
  const drawerAnim = useRef(new Animated.Value(0)).current;

  const currentQuestion = quiz.questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / quiz.questions.length) * 100;

  // Timer effect
  useEffect(() => {
    let interval;
    if (isTimerRunning && timeLeft > 0 && !isQuizCompleted) {
      interval = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            handleAutoSubmit();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    // Pulse animation when time is running low
    if (timeLeft <= 300 && timeLeft > 0) { // Last 5 minutes
      Animated.loop(
        Animated.sequence([
          Animated.timing(timerPulse, {
            toValue: 1.2,
            duration: 500,
            useNativeDriver: true,
          }),
          Animated.timing(timerPulse, {
            toValue: 1,
            duration: 500,
            useNativeDriver: true,
          }),
        ])
      ).start();
    }

    return () => clearInterval(interval);
  }, [isTimerRunning, timeLeft, isQuizCompleted]);

  // Progress animation
  useEffect(() => {
    Animated.timing(progressAnim, {
      toValue: progress,
      duration: 300,
      useNativeDriver: false,
    }).start();
  }, [progress]);

  const showExitConfirmation = useCallback(() => {
    if (isExiting) return; // Prevent multiple dialogs
    
    const answeredQuestions = userAnswers.filter(answer => answer !== null).length;
    const totalQuestions = quiz.questions.length;
    
    Alert.alert(
      'Exit Quiz?',
      `You have answered ${answeredQuestions} out of ${totalQuestions} questions. Are you sure you want to exit? Your progress will be lost.`,
      [
        {
          text: 'Continue Quiz',
          style: 'cancel',
        },
        {
          text: 'Exit Quiz',
          style: 'destructive',
          onPress: () => {
            // Set exiting flag to prevent loops
            setIsExiting(true);
            setIsTimerRunning(false);
            navigation.goBack();
          },
        },
      ],
      { cancelable: false }
    );
  }, [userAnswers, quiz.questions.length, navigation, isExiting]);

  // Handle back button and navigation exit
  useEffect(() => {
    const handleBackPress = () => {
      if (!isQuizCompleted && !isExiting) {
        showExitConfirmation();
        return true; // Prevent default back action
      }
      return false; // Allow default back action if quiz is completed or exiting
    };

    // Add back button listener
    const backHandler = BackHandler.addEventListener('hardwareBackPress', handleBackPress);

    // Add navigation listener for gesture back
    const unsubscribe = navigation.addListener('beforeRemove', (e) => {
      if (!isQuizCompleted && !isExiting) {
        // Prevent default behavior of leaving the screen
        e.preventDefault();

        // Show confirmation dialog
        showExitConfirmation();
      }
    });

    return () => {
      backHandler.remove();
      unsubscribe();
    };
  }, [isQuizCompleted, isExiting, navigation, showExitConfirmation]);

  // Auto-submit when timer ends
  const handleAutoSubmit = useCallback(() => {
    setIsTimerRunning(false);
    Alert.alert('Time Up!', 'Your quiz has been automatically submitted.');
    handleQuizComplete();
  }, [handleQuizComplete]);

  // Answer selection
  const handleAnswerSelect = useCallback((answerIndex) => {
    setSelectedAnswer(answerIndex);
    const newAnswers = [...userAnswers];
    newAnswers[currentQuestionIndex] = answerIndex;
    setUserAnswers(newAnswers);
    
    // Remove from skipped if answered
    const newSkipped = new Set(skippedQuestions);
    newSkipped.delete(currentQuestionIndex);
    setSkippedQuestions(newSkipped);
    
    // Don't show explanation during quiz - only after completion
    setShowExplanation(false);
  }, [userAnswers, currentQuestionIndex, skippedQuestions]);

  // Skip question
  const handleSkipQuestion = useCallback(() => {
    const newSkipped = new Set(skippedQuestions);
    newSkipped.add(currentQuestionIndex);
    setSkippedQuestions(newSkipped);
    setShowExplanation(false);
    
    // Move to next question
    if (currentQuestionIndex < quiz.questions.length - 1) {
      navigateToQuestion(currentQuestionIndex + 1);
    } else {
      // If last question, go to first unanswered
      const firstUnanswered = userAnswers.findIndex(answer => answer === null);
      if (firstUnanswered !== -1) {
        navigateToQuestion(firstUnanswered);
      } else {
        handleQuizComplete();
      }
    }
  }, [currentQuestionIndex, skippedQuestions, userAnswers]);

  // Mark for review
  const handleMarkForReview = useCallback(() => {
    const newReviewMarked = [...reviewMarked];
    newReviewMarked[currentQuestionIndex] = !newReviewMarked[currentQuestionIndex];
    setReviewMarked(newReviewMarked);
  }, [reviewMarked, currentQuestionIndex]);

  // Navigation
  const navigateToQuestion = useCallback((index) => {
    setCurrentQuestionIndex(index);
    setSelectedAnswer(userAnswers[index]);
    // Don't show explanations during quiz, only after completion
    setShowExplanation(false);
  }, [userAnswers]);

  const handleNextQuestion = useCallback(() => {
    if (currentQuestionIndex < quiz.questions.length - 1) {
      navigateToQuestion(currentQuestionIndex + 1);
    } else {
      handleQuizComplete();
    }
  }, [currentQuestionIndex, quiz.questions.length]);

  const handlePreviousQuestion = useCallback(() => {
    if (currentQuestionIndex > 0) {
      navigateToQuestion(currentQuestionIndex - 1);
    }
  }, [currentQuestionIndex]);

  // Quiz completion
  const handleQuizComplete = useCallback(() => {
    const unansweredCount = userAnswers.filter(answer => answer === null).length;
    
    const completeQuiz = async () => {
      setIsTimerRunning(false);
      const endTime = Date.now();
      const totalTimeTaken = Math.floor((endTime - startTime) / 1000);
      
      // Calculate results
      const correctAnswers = userAnswers.filter((answer, index) => {
        if (answer === null) return false;
        return answer === quiz.questions[index].correctAnswer;
      }).length;
      
      const incorrectAnswers = userAnswers.filter(answer => answer !== null).length - correctAnswers;
      const skippedCount = unansweredCount;
      const accuracy = userAnswers.filter(answer => answer !== null).length > 0 
        ? (correctAnswers / userAnswers.filter(answer => answer !== null).length) * 100 
        : 0;
      const completionRate = ((userAnswers.length - skippedCount) / userAnswers.length) * 100;
      const score = (correctAnswers / userAnswers.length) * 100;
      
      // Prepare answers object with question IDs - convert indices to text
      const answersObject = {};
      userAnswers.forEach((answer, index) => {
        if (answer !== null) {
          // Convert answer index to actual option text
          answersObject[quiz.questions[index].id] = quiz.questions[index].options[answer];
        }
      });
      
      // Prepare skipped questions array
      const skippedQuestionsArray = [];
      userAnswers.forEach((answer, index) => {
        if (answer === null && !reviewMarked[index]) {
          skippedQuestionsArray.push(quiz.questions[index].id);
        }
      });
      
      // Prepare review questions array
      const reviewQuestionsArray = [];
      reviewMarked.forEach((isMarked, index) => {
        if (isMarked) {
          reviewQuestionsArray.push(quiz.questions[index].id);
        }
      });

      // Store quiz attempt in database
      try {
        const attemptData = {
          quizId: storedQuizId || quiz.id || `quiz_${Date.now()}`,
          userId: 'anonymous', // You can get this from auth context
          quizTitle: quiz.title || 'Generated Quiz',
          subject: quiz.subject || 'General',
          topic: quiz.topic || 'Mixed',
          difficulty: quiz.difficulty || 'Medium',
          language: quiz.language || 'English',
          score: Math.round(score),
          totalQuestions: quiz.questions.length,
          correctAnswers,
          incorrectAnswers,
          skippedQuestions: skippedCount,
          timeTaken: totalTimeTaken,
          answers: answersObject,
          accuracy,
          completionRate,
          startedAt: new Date(startTime).toISOString()
        };

        // Prepare question statistics
        const questionStats = quiz.questions.map((question, index) => {
          const userAnswer = userAnswers[index];
          const isCorrect = userAnswer !== null && userAnswer === question.correctAnswer;
          
          return {
            questionId: question.id,
            questionText: question.question,
            userAnswer: userAnswer !== null ? question.options[userAnswer] : null,
            correctAnswer: typeof question.correctAnswer === 'number' 
              ? question.options[question.correctAnswer] 
              : question.correctAnswer,
            isCorrect,
            timeSpent: Math.floor(totalTimeTaken / quiz.questions.length), // Approximate
            difficultyLevel: quiz.difficulty || 'Medium',
            subject: quiz.subject || 'General',
            topic: quiz.topic || 'Mixed',
            userId: 'anonymous'
          };
        });

        attemptData.questionStats = questionStats;

        const attemptResult = await QuizHistoryService.storeQuizAttempt(attemptData);
        if (attemptResult.success) {        }

        // Update performance metrics
        const performanceData = {
          userId: 'anonymous',
          subject: quiz.subject || 'General',
          topic: quiz.topic || 'Mixed',
          score: Math.round(score),
          totalQuestions: quiz.questions.length,
          correctAnswers,
          timeSpent: totalTimeTaken
        };

        await PerformanceService.updateUserPerformance(performanceData);      } catch (error) {        // Continue with navigation even if storage fails
      }
      
      // Mark quiz as completed before navigation
      setIsQuizCompleted(true);
      
      navigation.navigate('QuizCompleteScreen', {
        quiz,
        answers: answersObject,
        skippedQuestions: skippedQuestionsArray,
        reviewQuestions: reviewQuestionsArray,
        timeTaken: totalTimeTaken,
        totalTime: quiz.duration * 60
      });
    };
    
    if (unansweredCount > 0) {
      Alert.alert(
        'Submit Quiz?',
        `You have ${unansweredCount} unanswered question(s). Do you want to submit?`,
        [
          { text: 'Review', style: 'cancel' },
          { 
            text: 'Submit', 
            style: 'destructive',
            onPress: completeQuiz
          }
        ]
      );
    } else {
      completeQuiz();
    }
  }, [userAnswers, reviewMarked, quiz, startTime, navigation]);

  // Answer Sheet Drawer
  const toggleAnswerSheet = useCallback(() => {
    const toValue = showAnswerSheet ? 0 : 1;
    setShowAnswerSheet(!showAnswerSheet);
    
    Animated.spring(drawerAnim, {
      toValue,
      tension: 100,
      friction: 8,
      useNativeDriver: true,
    }).start();
  }, [showAnswerSheet]);

  // Results calculation
  const calculateResults = useCallback(() => {
    const correctAnswers = userAnswers.filter((answer, index) => {
      if (answer === null) return false;
      // Compare answer index with correct answer index
      return answer === quiz.questions[index].correctAnswer;
    }).length;
    
    const totalQuestions = quiz.questions.length;
    const answeredQuestions = userAnswers.filter(answer => answer !== null).length;
    const score = calculateScore(correctAnswers, totalQuestions);
    const timeTaken = endTime ? Math.floor((endTime - startTime) / 1000) : 0;

    return {
      correctAnswers,
      totalQuestions,
      answeredQuestions,
      score,
      timeTaken,
      unanswered: totalQuestions - answeredQuestions,
      markedForReview: reviewMarked.filter(Boolean).length
    };
  }, [userAnswers, quiz.questions, endTime, startTime, reviewMarked]);

  // Styling helpers
  const getAnswerStyle = (optionIndex) => {
    const baseStyle = styles.option;
    
    // During quiz: only show selected state
    if (!isQuizCompleted) {
      if (selectedAnswer === optionIndex) {
        return [baseStyle, styles.selectedOption];
      }
      return baseStyle;
    }
    
    // After quiz completion: show correct/incorrect
    if (isQuizCompleted && showExplanation) {
      if (optionIndex === currentQuestion.correctAnswer) {
        return [baseStyle, styles.correctOption];
      } else if (optionIndex === selectedAnswer && selectedAnswer !== currentQuestion.correctAnswer) {
        return [baseStyle, styles.incorrectOption];
      }
    }
    
    return baseStyle;
  };

  const getAnswerTextStyle = (optionIndex) => {
    const baseStyle = styles.optionText;
    
    // During quiz: only show selected state
    if (!isQuizCompleted) {
      if (selectedAnswer === optionIndex) {
        return [baseStyle, styles.selectedOptionText];
      }
      return baseStyle;
    }
    
    // After quiz completion: show correct/incorrect
    if (isQuizCompleted && showExplanation) {
      if (optionIndex === currentQuestion.correctAnswer) {
        return [baseStyle, styles.correctOptionText];
      } else if (optionIndex === selectedAnswer && selectedAnswer !== currentQuestion.correctAnswer) {
        return [baseStyle, styles.incorrectOptionText];
      }
    }
    
    return baseStyle;
  };

  const getOptionLabelStyle = (optionIndex) => {
    const baseStyle = styles.optionLabel;
    
    // During quiz: only show selected state
    if (!isQuizCompleted) {
      if (selectedAnswer === optionIndex) {
        return [baseStyle, styles.selectedOptionLabel];
      }
      return baseStyle;
    }
    
    // After quiz completion: show correct/incorrect
    if (isQuizCompleted && showExplanation) {
      if (optionIndex === currentQuestion.correctAnswer) {
        return [baseStyle, styles.correctOptionLabel];
      } else if (optionIndex === selectedAnswer && selectedAnswer !== currentQuestion.correctAnswer) {
        return [baseStyle, styles.incorrectOptionLabel];
      }
    }
    
    return baseStyle;
  };

  const getQuestionStatus = (index) => {
    if (userAnswers[index] !== null) return 'answered';
    if (skippedQuestions.has(index)) return 'skipped';
    if (reviewMarked[index]) return 'review';
    return 'not-attempted';
  };

  const getQuestionStatusColor = (status) => {
    switch (status) {
      case 'answered': return '#4CAF50'; // Green
      case 'skipped': return '#F44336'; // Red
      case 'review': return '#FFC107'; // Yellow
      default: return '#E0E0E0'; // Gray
    }
  };

  const formatTimer = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Answer Sheet Grid Item Component
  const AnswerSheetSquare = ({ index }) => {
    const status = getQuestionStatus(index);
    const isCurrentQuestion = index === currentQuestionIndex;

    return (
      <TouchableOpacity
        style={[
          styles.answerSquare,
          { backgroundColor: getQuestionStatusColor(status) },
          isCurrentQuestion && styles.currentAnswerSquare
        ]}
        onPress={() => {
          navigateToQuestion(index);
          toggleAnswerSheet();
        }}
      >
        <Text style={[
          styles.answerSquareText,
          (status === 'not-attempted' || status === 'skipped') && styles.answerSquareTextDark
        ]}>
          {index + 1}
        </Text>
      </TouchableOpacity>
    );
  };



  return (
    <View style={styles.container}>
      {/* Custom App Bar */}
      <CustomQuizAppBar
        title={quiz.title}
        questionCounter={`${currentQuestionIndex + 1} of ${quiz.questions.length}`}
        onBackPress={showExitConfirmation}
        onAnswerSheetPress={toggleAnswerSheet}
        timer={formatTimer(timeLeft)}
        isTimerCritical={timeLeft <= 300}
      />

      {/* Progress Bar */}
      <View style={styles.progressContainer}>
        <View style={styles.progressBar}>
          <Animated.View 
            style={[
              styles.progressFill,
              {
                width: progressAnim.interpolate({
                  inputRange: [0, 100],
                  outputRange: ['0%', '100%'],
                })
              }
            ]} 
          />
        </View>
      </View>

      {/* Question Content */}
      <ScrollView style={styles.questionContainer} showsVerticalScrollIndicator={false}>
        <View style={styles.questionCard}>
          <View style={styles.questionHeader}>
            <Text style={styles.questionNumber}>
              Question {currentQuestionIndex + 1}
            </Text>
            <View style={styles.questionActions}>
              <TouchableOpacity
                style={[
                  styles.actionButton,
                  reviewMarked[currentQuestionIndex] && styles.reviewActiveButton
                ]}
                onPress={handleMarkForReview}
              >
                <Icon 
                  name={reviewMarked[currentQuestionIndex] ? "bookmark" : "bookmark-outline"} 
                  size={20} 
                  color={reviewMarked[currentQuestionIndex] ? "#FFF" : COLORS.primary} 
                />
              </TouchableOpacity>
            </View>
          </View>

          <Text style={styles.questionText}>{currentQuestion.question}</Text>

          {/* Options */}
          <View style={styles.optionsContainer}>
            {currentQuestion.options.map((option, index) => (
              <TouchableOpacity
                key={index}
                style={getAnswerStyle(index)}
                onPress={() => handleAnswerSelect(index)}
                disabled={isQuizCompleted}
                activeOpacity={isQuizCompleted ? 1 : 0.7}
              >
                <View style={styles.optionContent}>
                  <View style={getOptionLabelStyle(index)}>
                    <Text style={getAnswerTextStyle(index)}>
                      {String.fromCharCode(65 + index)}
                    </Text>
                  </View>
                  <Text style={getAnswerTextStyle(index)}>{option}</Text>
                  
                  {/* Show icons for correct/incorrect answers only after quiz completion */}
                  {isQuizCompleted && showExplanation && (
                    <View style={styles.answerIcon}>
                      {index === currentQuestion.correctAnswer ? (
                        <Icon name="checkmark-circle" size={24} color="#4CAF50" />
                      ) : index === selectedAnswer && selectedAnswer !== currentQuestion.correctAnswer ? (
                        <Icon name="close-circle" size={24} color="#F44336" />
                      ) : null}
                    </View>
                  )}
                </View>
              </TouchableOpacity>
            ))}
          </View>

          {/* Explanation - only show after quiz completion */}
          {isQuizCompleted && showExplanation && currentQuestion.explanation && (
            <View style={styles.explanationContainer}>
              <Text style={styles.explanationTitle}>Explanation</Text>
              <Text style={styles.explanationText}>{currentQuestion.explanation}</Text>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Bottom Actions */}
      <View style={styles.bottomActions}>
        <TouchableOpacity
          style={[styles.navButton, styles.skipButton]}
          onPress={handleSkipQuestion}
        >
          <Icon name="arrow-forward" size={20} color="#FF9800" />
          <Text style={styles.skipButtonText}>Skip</Text>
        </TouchableOpacity>

        <View style={styles.navButtons}>
          <TouchableOpacity
            style={[
              styles.navButton,
              currentQuestionIndex === 0 && styles.disabledButton
            ]}
            onPress={handlePreviousQuestion}
            disabled={currentQuestionIndex === 0}
          >
            <Icon name="chevron-back" size={20} color="#FFF" />
            <Text style={styles.navButtonText}>Previous</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.navButton,
              styles.primaryButton,
              currentQuestionIndex === quiz.questions.length - 1 && styles.submitButton
            ]}
            onPress={currentQuestionIndex === quiz.questions.length - 1 ? handleQuizComplete : handleNextQuestion}
          >
            <Text style={styles.navButtonText}>
              {currentQuestionIndex === quiz.questions.length - 1 ? 'Submit' : 'Next'}
            </Text>
            <Icon name="chevron-forward" size={20} color="#FFF" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Answer Sheet Drawer */}
      <Modal
        visible={showAnswerSheet}
        transparent={true}
        animationType="slide"
        onRequestClose={toggleAnswerSheet}
      >
        <View style={styles.drawerOverlay}>
          <TouchableOpacity 
            style={styles.drawerBackdrop}
            onPress={toggleAnswerSheet}
          />
          <Animated.View style={[
            styles.drawerContainer,
            {
              transform: [{
                translateY: drawerAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [height, 0],
                })
              }]
            }
          ]}>
            <View style={styles.drawerHeader}>
              <Text style={styles.drawerTitle}>Answer Sheet</Text>
              <TouchableOpacity onPress={toggleAnswerSheet}>
                <Icon name="close" size={24} color="#666" />
              </TouchableOpacity>
            </View>

            <View style={styles.legendContainer}>
              <View style={styles.legendItem}>
                <View style={[styles.legendSquare, { backgroundColor: '#E0E0E0' }]} />
                <Text style={styles.legendText}>Not Attempted</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendSquare, { backgroundColor: '#4CAF50' }]} />
                <Text style={styles.legendText}>Answered</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendSquare, { backgroundColor: '#F44336' }]} />
                <Text style={styles.legendText}>Skipped</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendSquare, { backgroundColor: '#FFC107' }]} />
                <Text style={styles.legendText}>Review</Text>
              </View>
            </View>

            <ScrollView style={styles.answerSheetGrid} showsVerticalScrollIndicator={false}>
              <View style={styles.gridContainer}>
                {quiz.questions.map((_, index) => (
                  <AnswerSheetSquare key={index} index={index} />
                ))}
              </View>
            </ScrollView>
          </Animated.View>
                 </View>
       </Modal>
     </View>
   );
 };

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  progressContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFF',
  },
  progressBar: {
    height: 6,
    backgroundColor: '#E0E0E0',
    borderRadius: 3,
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: 3,
  },
  questionContainer: {
    flex: 1,
    padding: 16,
  },
  questionCard: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  questionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  questionNumber: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.primary,
  },
  questionActions: {
    flexDirection: 'row',
  },
  actionButton: {
    padding: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  reviewActiveButton: {
    backgroundColor: COLORS.primary,
  },
  questionText: {
    fontSize: 18,
    fontWeight: '500',
    color: '#333',
    lineHeight: 26,
    marginBottom: 24,
  },
  optionsContainer: {
    marginBottom: 20,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedOption: {
    backgroundColor: `${COLORS.primary}10`,
    borderColor: COLORS.primary,
  },
  correctOption: {
    backgroundColor: '#E8F5E8',
    borderColor: '#4CAF50',
  },
  incorrectOption: {
    backgroundColor: '#FFEBEE',
    borderColor: '#F44336',
  },
  optionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  optionLabel: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#E0E0E0',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  selectedOptionLabel: {
    backgroundColor: COLORS.primary,
  },
  correctOptionLabel: {
    backgroundColor: '#4CAF50',
  },
  incorrectOptionLabel: {
    backgroundColor: '#F44336',
  },
  optionText: {
    fontSize: 16,
    color: '#333',
    flex: 1,
  },
  selectedOptionText: {
    color: COLORS.primary,
    fontWeight: '500',
  },
  correctOptionText: {
    color: '#4CAF50',
    fontWeight: '500',
  },
  incorrectOptionText: {
    color: '#F44336',
    fontWeight: '500',
  },
  answerIcon: {
    marginLeft: 8,
  },
  explanationContainer: {
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 16,
    marginTop: 16,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.primary,
  },
  explanationTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  explanationText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  bottomActions: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: '#FFF',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  navButtons: {
    flexDirection: 'row',
  },
  navButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#666',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    marginHorizontal: 4,
  },
  primaryButton: {
    backgroundColor: COLORS.primary,
  },
  submitButton: {
    backgroundColor: '#4CAF50',
  },
  skipButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#FF9800',
  },
  disabledButton: {
    backgroundColor: '#E0E0E0',
  },
  navButtonText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
    marginHorizontal: 4,
  },
  skipButtonText: {
    color: '#FF9800',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 4,
  },
  
  // Answer Sheet Drawer Styles
  drawerOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  drawerBackdrop: {
    flex: 1,
  },
  drawerContainer: {
    backgroundColor: '#FFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: height * 0.8,
    paddingBottom: 20,
  },
  drawerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  drawerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  legendContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#F8F9FA',
    flexWrap: 'wrap',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 4,
  },
  legendSquare: {
    width: 16,
    height: 16,
    borderRadius: 4,
    marginRight: 6,
    borderWidth: 1,
    borderColor: '#DDD',
  },
  legendText: {
    fontSize: 11,
    color: '#666',
    fontWeight: '500',
  },
  answerSheetGrid: {
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingBottom: 20,
  },
  answerSquare: {
    width: (width - 80) / 6, // 6 squares per row with margins
    height: (width - 80) / 6,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    borderWidth: 2,
    borderColor: 'transparent',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  currentAnswerSquare: {
    borderColor: COLORS.primary,
    borderWidth: 3,
    transform: [{ scale: 1.1 }],
  },
  answerSquareText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFF',
  },
  answerSquareTextDark: {
    color: '#333',
  },

});

export default QuizScreen; 