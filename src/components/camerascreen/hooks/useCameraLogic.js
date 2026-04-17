import { useState, useCallback, useEffect } from 'react';
import { Alert, Platform, PermissionsAndroid } from 'react-native';
import { launchImageLibrary, launchCamera } from 'react-native-image-picker';
import { visionService } from '../../../api/VisionService';
import { openaiService } from '../../../api/OpenAIService';
import { geminiAIService } from '../../../api/GeminiAIService';
import QuizHistoryService from '../../../services/QuizHistoryService';
import QuizLimitService from '../../../services/QuizLimitService';
import { validateTextQuality } from '../../../utils';
import ConfigService from '../../../services/ConfigService';

export const useCameraLogic = (navigation, quizLimitBannerRef) => {
  const [selectedImage, setSelectedImage] = useState(null);
  const [extractedText, setExtractedText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStep, setProcessingStep] = useState('');
  const [showOptionsModal, setShowOptionsModal] = useState(false);
  const [showImagePickerModal, setShowImagePickerModal] = useState(false);
  const [autoProcessImage, setAutoProcessImage] = useState(false);
  const [recentQuizzes, setRecentQuizzes] = useState([]);
  const [loadingRecent, setLoadingRecent] = useState(false);
  const [showQuizOptionsModal, setShowQuizOptionsModal] = useState(false);
  const [showLimitAlert, setShowLimitAlert] = useState(false);
  const [limitAlertData, setLimitAlertData] = useState({ currentCount: 0, limit: 1 });
  const [apiStatus, setApiStatus] = useState({
    vision: { isConfigured: false, message: 'Checking...' },
    ai: { isConfigured: false, message: 'Checking...', provider: null }
  });

  const imagePickerOptions = {
    mediaType: 'photo',
    includeBase64: true,
    maxHeight: 2000,
    maxWidth: 2000,
    quality: 0.8,
  };

  useEffect(() => {
    loadRecentQuizzes();
    loadApiKeysOnMount();
  }, []);

  // Load API keys on screen mount - fetch fresh from server
  const loadApiKeysOnMount = async () => {
    try {
      // Clear old cache first to ensure fresh fetch
      await ConfigService.clearCache();
      
      // Force fetch fresh keys from server
      const keysResult = await ConfigService.getApiKeys(true); // forceRefresh = true
      
      // Check Vision API status
      const visionStatus = await visionService.getConfigurationStatus();
      
      let aiStatus = { isConfigured: false, message: 'Checking...', provider: null };
      
      if (keysResult.success && keysResult.data && keysResult.data.ai) {
        const ai = keysResult.data.ai;
        aiStatus = {
          isConfigured: true,
          message: `${ai.provider.toUpperCase()} API configured.`,
          provider: ai.provider
        };
      } else {
        aiStatus = {
          isConfigured: false,
          message: keysResult.error || 'AI API not configured.',
          provider: null
        };
      }

      setApiStatus({
        vision: visionStatus,
        ai: aiStatus
      });
    } catch (error) {
      // Error fetching keys - set error status
      setApiStatus({
        vision: { 
          isConfigured: false, 
          message: 'Error loading Vision API configuration' 
        },
        ai: { 
          isConfigured: false, 
          message: 'Error loading AI API configuration', 
          provider: null 
        }
      });
    }
  };

  const loadRecentQuizzes = async () => {
    try {
      setLoadingRecent(true);
      
      // Load recent quizzes from SQLite database
      const dbResult = await QuizHistoryService.getUserQuizAttempts('anonymous', 3, 0);
      
      if (dbResult.success && dbResult.attempts.length > 0) {
        // Convert database format to UI format
        const formattedRecent = dbResult.attempts.map(attempt => ({
          id: attempt.id,
          title: attempt.quiz_title || 'Generated Quiz',
          subject: attempt.subject || 'General',
          topic: attempt.topic || 'Mixed',
          score: attempt.score,
          totalQuestions: attempt.total_questions,
          correctAnswers: attempt.correct_answers,
          timeTaken: attempt.time_taken,
          completedAt: attempt.completed_at,
          accuracy: attempt.accuracy,
          difficulty: attempt.difficulty || 'Medium',
          language: attempt.language || 'English'
        }));
        
        setRecentQuizzes(formattedRecent);
      } else {
        // No recent quizzes found
        setRecentQuizzes([]);
      }
    } catch (error) {
      setRecentQuizzes([]);
    } finally {
      setLoadingRecent(false);
    }
  };

  const showImagePickerForQuickGeneration = useCallback(() => {
    setAutoProcessImage(true);
    setShowImagePickerModal(true);
  }, []);

  const showImagePickerForManualSelection = useCallback(() => {
    setAutoProcessImage(false);
    setShowImagePickerModal(true);
  }, []);

  const processImageAndGenerateQuiz = useCallback(async (imageData) => {
    try {
      // Step 0: Check daily quiz limit (server-side)
      setIsProcessing(true);
      setProcessingStep('Checking daily limit...');
      
      const limitCheck = await QuizLimitService.checkLimit();
      
      if (!limitCheck.canGenerate) {
        setIsProcessing(false);
        setProcessingStep('');
        setLimitAlertData({
          currentCount: limitCheck.currentCount,
          limit: limitCheck.limit
        });
        setShowLimitAlert(true);
        return;
      }
      
      // Step 1: Ensure API keys are available (fetch if not cached)
      setProcessingStep('Preparing API configuration...');
      
      const keysResult = await ConfigService.ensureApiKeysAvailable();
      
      if (!keysResult.success || !keysResult.data) {
        throw new Error(keysResult.error || 'Failed to get API keys. Please check your connection and try again.');
      }

      const { ai, vision } = keysResult.data;
      
      if (!vision || !vision.api_key || !vision.base_url) {
        throw new Error('Vision API configuration not available. Please contact support.');
      }

      if (!ai || !ai.api_key || !ai.base_url || !ai.model || !ai.provider) {
        throw new Error('AI API configuration not available. Please contact support.');
      }

      // Step 1: Extract text from image
      setProcessingStep('Reading text from your image...');

      // Validate image data
      if (!imageData || !imageData.base64) {
        throw new Error('Image data is not available. Please try selecting the image again.');
      }

      const extractedTextResult = await visionService.extractTextFromImage(imageData);
      
      if (!extractedTextResult || !extractedTextResult.trim()) {
        throw new Error('No text could be extracted from the image. Please try with an image containing clear text.');
      }

      const validation = validateTextQuality(extractedTextResult);
      if (!validation.isValid) {
        throw new Error(`Text quality issue: ${validation.message}`);
      }

      setExtractedText(extractedTextResult);

      // Step 2: Generate quiz from extracted text
      setProcessingStep(`Creating your quiz questions using...`);

      // Select the appropriate AI service based on provider
      const aiService = ai.provider === 'openai' ? openaiService : geminiAIService;
      
      // Use default quiz options
      const defaultOptions = { numberOfQuestions: 5, language: 'english' };
      const quiz = await aiService.generateQuiz(extractedTextResult, defaultOptions);
      
      if (!quiz || !quiz.questions || quiz.questions.length === 0) {
        throw new Error('Failed to generate quiz questions. Please try with different content.');
      }

      // Step 3: Track quiz generation on server
      setProcessingStep('Saving your progress...');
      
      try {
        const trackResult = await QuizLimitService.trackGeneration({
          type: 'scan_notes',
          questionCount: quiz.questions.length
        });
        
        if (!trackResult.success) {
          console.warn('⚠️ Failed to track quiz generation:', trackResult.error);
          // Don't fail the quiz generation if tracking fails
        } else {
          // ✅ Successfully tracked - refresh the quiz limit banner
          console.log('✅ Quiz tracked successfully, refreshing limit banner...');
          quizLimitBannerRef?.current?.refresh();
        }
      } catch (trackError) {
        console.error('❌ Error tracking quiz generation:', trackError);
        // Don't fail the quiz generation if tracking fails
      }

      setProcessingStep('Your quiz is ready! 🎉');
      
      // Step 3: Navigate to quiz screen
      setTimeout(() => {
        setIsProcessing(false);
        navigation.navigate('QuizScreen', { quiz });
      }, 1000);

    } catch (error) {
      setIsProcessing(false);
      setProcessingStep('');
      
      Alert.alert(
        'Error',
        error.message || 'An error occurred while processing the image.',
        [{ text: 'OK' }]
      );
    }
  }, [navigation]);

  const handleImageResponse = useCallback(async (response) => {
    if (response.didCancel || response.error) {
      return;
    }

    if (response.assets && response.assets[0]) {
      const asset = response.assets[0];
      
      const imageData = {
        uri: asset.uri,
        base64: asset.base64,
        type: asset.type,
        fileName: asset.fileName
      };
      
      // Validate that base64 data exists
      if (!imageData.base64) {
        Alert.alert('Error', 'Failed to get image data. Please try again.');
        return;
      }
      
      setSelectedImage(imageData);
      setExtractedText('');
      
      // Close the bottom sheet
      setShowImagePickerModal(false);
      
      // Auto-process if this was triggered from the quick button
      if (autoProcessImage) {
        await processImageAndGenerateQuiz(imageData);
        setAutoProcessImage(false); // Reset the flag
      }
    }
  }, [autoProcessImage, processImageAndGenerateQuiz]);

  const openCamera = useCallback(async () => {
    // On Android 6.0+, we need to request runtime permission first
    if (Platform.OS === 'android') {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.CAMERA,
          {
            title: 'Camera Permission',
            message: 'PadhaQ needs access to your camera to take photos.',
            buttonNeutral: 'Ask Me Later',
            buttonNegative: 'Cancel',
            buttonPositive: 'OK',
          }
        );
        if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
          Alert.alert(
            'Camera Permission Required',
            'PadhaQ needs access to your camera to take photos. Please enable camera permission in your device settings.'
          );
          return;
        }
      } catch (err) {
        console.warn('Camera permission error:', err);
        return;
      }
    }
    // Launch camera - react-native-image-picker will handle the rest
    launchCamera(imagePickerOptions, handleImageResponse);
  }, [handleImageResponse]);

  const openGallery = useCallback(() => {
    launchImageLibrary(imagePickerOptions, handleImageResponse);
  }, [handleImageResponse]);

  const handleQuizGeneration = useCallback(async (options) => {
    setShowQuizOptionsModal(false);
    
    try {
      // Step 0: Check daily quiz limit (server-side)
      setIsProcessing(true);
      setProcessingStep('Checking daily limit...');
      
      const limitCheck = await QuizLimitService.checkLimit();
      
      if (!limitCheck.canGenerate) {
        setIsProcessing(false);
        setProcessingStep('');
        setLimitAlertData({
          currentCount: limitCheck.currentCount,
          limit: limitCheck.limit
        });
        setShowLimitAlert(true);
        return;
      }
      
      // Step 1: Ensure API keys are available
      setProcessingStep('Preparing API configuration...');
      const keysResult = await ConfigService.ensureApiKeysAvailable();
      
      if (!keysResult.success || !keysResult.data) {
        throw new Error(keysResult.error || 'Failed to get API keys. Please check your connection and try again.');
      }

      const { ai, vision } = keysResult.data;
      
      if (!vision || !vision.api_key || !vision.base_url) {
        throw new Error('Vision API configuration not available. Please contact support.');
      }

      if (!ai || !ai.api_key || !ai.base_url || !ai.model || !ai.provider) {
        throw new Error('AI API configuration not available. Please contact support.');
      }

      // First extract text from the selected image
      setProcessingStep('Reading text from your image...');
      
      if (!selectedImage || !selectedImage.base64) {
        throw new Error('No image selected. Please select an image first.');
      }

      const extractedTextResult = await visionService.extractTextFromImage(selectedImage);
      
      if (!extractedTextResult || !extractedTextResult.trim()) {
        throw new Error('No text could be extracted from the image. Please try with an image containing clear text.');
      }

      const validation = validateTextQuality(extractedTextResult);
      if (!validation.isValid) {
        throw new Error(`Text quality issue: ${validation.message}`);
      }

      setExtractedText(extractedTextResult);

      // Then generate quiz from extracted text
      setProcessingStep(`Creating your quiz questions using...`);
      
      // Select the appropriate AI service based on provider
      const aiService = ai.provider === 'openai' ? openaiService : geminiAIService;
      
      const quiz = await aiService.generateQuiz(extractedTextResult, options);
      
      // Track quiz generation on server
      setProcessingStep('Saving your progress...');
      
      try {
        const trackResult = await QuizLimitService.trackGeneration({
          type: 'scan_notes',
          questionCount: quiz.questions.length
        });
        
        if (!trackResult.success) {
          console.warn('⚠️ Failed to track quiz generation:', trackResult.error);
          // Don't fail the quiz generation if tracking fails
        } else {
          // ✅ Successfully tracked - refresh the quiz limit banner
          console.log('✅ Quiz tracked successfully, refreshing limit banner...');
          quizLimitBannerRef?.current?.refresh();
        }
      } catch (trackError) {
        console.error('❌ Error tracking quiz generation:', trackError);
        // Don't fail the quiz generation if tracking fails
      }

      setProcessingStep('Your quiz is ready! 🎉');
      
      // Navigate to quiz screen with generated quiz
      setTimeout(() => {
        setIsProcessing(false);
        
        // Clear the selected image after successful quiz generation
        setSelectedImage(null);
        setExtractedText('');
        
        navigation.navigate('QuizScreen', { quiz });
      }, 1000);
      
    } catch (error) {
      setIsProcessing(false);
      Alert.alert('Error', error.message || 'Failed to generate quiz');
    }
  }, [selectedImage, navigation]);

  const handleShowQuizOptions = useCallback(() => {
    if (!selectedImage) {
      Alert.alert('No Image Selected', 'Please select an image first before generating a quiz.');
      return;
    }
    
    setShowOptionsModal(false);
    setShowQuizOptionsModal(true);
  }, [selectedImage, extractedText]);

  const clearAll = useCallback(() => {
    setSelectedImage(null);
    setExtractedText('');
  }, []);

  const refreshRecentQuizzes = useCallback(() => {
    loadRecentQuizzes();
  }, []);

  return {
    // State
    selectedImage,
    extractedText,
    isProcessing,
    processingStep,
    showOptionsModal,
    showImagePickerModal,
    showQuizOptionsModal,
    showLimitAlert,
    limitAlertData,
    recentQuizzes,
    loadingRecent,
    apiStatus,
    
    // Actions
    setShowOptionsModal,
    setShowImagePickerModal,
    setShowQuizOptionsModal,
    setShowLimitAlert,
    showImagePickerForQuickGeneration,
    showImagePickerForManualSelection,
    processImageAndGenerateQuiz,
    openCamera,
    openGallery,
    handleQuizGeneration,
    handleShowQuizOptions,
    clearAll,
    refreshRecentQuizzes,
    loadRecentQuizzes,
  };
}; 