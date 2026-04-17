// Utility Functions

/**
 * Generate a unique quiz ID
 */
export const generateQuizId = () => {
  return `quiz_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

/**
 * Generate a unique question ID
 */
export const generateQuestionId = () => {
  return `question_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

/**
 * Handle API errors and return user-friendly messages
 */
export const handleApiError = (error) => {
  if (error.message) {
    return error.message;
  }
  
  if (typeof error === 'string') {
    return error;
  }
  
  return 'An unexpected error occurred. Please try again.';
};

/**
 * Validate text quality for quiz generation
 */
export const validateTextQuality = (text) => {
  if (!text || typeof text !== 'string') {
    return { isValid: false, message: 'No text provided' };
  }
  
  const trimmedText = text.trim();
  
  // More lenient validation - allow shorter text
  if (trimmedText.length < 20) {
    return { isValid: false, message: 'Text is too short to generate meaningful questions' };
  }
  
  if (trimmedText.length > 5000) {
    return { isValid: false, message: 'Text is too long. Please provide a shorter text' };
  }
  
  // Check if text contains meaningful content (not just symbols or numbers)
  const wordCount = trimmedText.split(/\s+/).filter(word => /[a-zA-Z]/.test(word)).length;
  if (wordCount < 5) {
    return { isValid: false, message: 'Text does not contain enough meaningful words' };
  }
  
  return { isValid: true, message: 'Text is valid for quiz generation' };
};

/**
 * Format time duration
 */
export const formatTime = (seconds) => {
  if (seconds < 60) {
    return `${seconds}s`;
  } else {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}m ${remainingSeconds}s`;
  }
};

/**
 * Calculate quiz score percentage
 */
export const calculateScore = (correctAnswers, totalQuestions) => {
  if (totalQuestions === 0) return 0;
  return Math.round((correctAnswers / totalQuestions) * 100);
};

/**
 * Shuffle array elements
 */
export const shuffleArray = (array) => {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}; 