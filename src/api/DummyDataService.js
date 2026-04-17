// Dummy Data Service for Mock Data

// Note: User profile functionality moved to ProfileService

// Mock Quiz History
const mockQuizHistory = [
  {
    id: 'quiz_001',
    title: 'Science Quiz',
    subject: 'Physics',
    date: '2024-01-20',
    score: 85,
    totalQuestions: 10,
    correctAnswers: 8,
    timeTaken: 120,
    difficulty: 'medium',
    language: 'english'
  },
  {
    id: 'quiz_002',
    title: 'History Quiz',
    subject: 'World History',
    date: '2024-01-19',
    score: 92,
    totalQuestions: 8,
    correctAnswers: 7,
    timeTaken: 95,
    difficulty: 'hard',
    language: 'english'
  },
  {
    id: 'quiz_003',
    title: 'Math Quiz',
    subject: 'Algebra',
    date: '2024-01-18',
    score: 67,
    totalQuestions: 12,
    correctAnswers: 8,
    timeTaken: 180,
    difficulty: 'medium',
    language: 'english'
  },
  {
    id: 'quiz_004',
    title: 'Literature Quiz',
    subject: 'English Literature',
    date: '2024-01-17',
    score: 78,
    totalQuestions: 10,
    correctAnswers: 8,
    timeTaken: 150,
    difficulty: 'easy',
    language: 'english'
  },
  {
    id: 'quiz_005',
    title: 'Geography Quiz',
    subject: 'World Geography',
    date: '2024-01-16',
    score: 89,
    totalQuestions: 15,
    correctAnswers: 13,
    timeTaken: 200,
    difficulty: 'medium',
    language: 'hindi'
  }
];

// Mock Performance Data
const mockPerformanceData = {
  totalQuizzes: 25,
  averageScore: 78,
  bestScore: 95,
  worstScore: 45,
  totalTimeSpent: 3600, // in seconds
  averageTimePerQuiz: 144,
  streak: 5,
  weeklyProgress: [
    { day: 'Mon', score: 85, quizzes: 2 },
    { day: 'Tue', score: 78, quizzes: 1 },
    { day: 'Wed', score: 92, quizzes: 3 },
    { day: 'Thu', score: 67, quizzes: 1 },
    { day: 'Fri', score: 81, quizzes: 2 },
    { day: 'Sat', score: 89, quizzes: 1 },
    { day: 'Sun', score: 73, quizzes: 1 }
  ],
  monthlyProgress: [
    { month: 'Jan', averageScore: 78, totalQuizzes: 8 },
    { month: 'Feb', averageScore: 82, totalQuizzes: 12 },
    { month: 'Mar', averageScore: 75, totalQuizzes: 5 }
  ],
  subjectPerformance: [
    { subject: 'Science', averageScore: 85, totalQuizzes: 8 },
    { subject: 'History', averageScore: 82, totalQuizzes: 5 },
    { subject: 'Math', averageScore: 70, totalQuizzes: 7 },
    { subject: 'Literature', averageScore: 78, totalQuizzes: 3 },
    { subject: 'Geography', averageScore: 89, totalQuizzes: 2 }
  ]
};

// Mock Recent Quizzes (for home screen)
const mockRecentQuizzes = mockQuizHistory.slice(0, 3);

export class DummyDataService {
  static instance = null;
  
  constructor() {
    if (DummyDataService.instance) {
      return DummyDataService.instance;
    }
    DummyDataService.instance = this;
  }
  
  static getInstance() {
    if (!DummyDataService.instance) {
      DummyDataService.instance = new DummyDataService();
    }
    return DummyDataService.instance;
  }

  // User Profile Methods - DEPRECATED
  // Use ProfileService instead for real API integration
  async getUserProfile() {
    throw new Error('getUserProfile is deprecated. Use ProfileService.getProfile() instead.');
  }

  async updateUserProfile(updatedProfile) {
    throw new Error('updateUserProfile is deprecated. Use ProfileService.updateProfile() instead.');
  }

  // Quiz History Methods
  async getQuizHistory() {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(mockQuizHistory);
      }, 500);
    });
  }

  async getRecentQuizzes() {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(mockRecentQuizzes);
      }, 300);
    });
  }

  async getQuizById(quizId) {
    return new Promise((resolve) => {
      setTimeout(() => {
        const quiz = mockQuizHistory.find(q => q.id === quizId);
        resolve(quiz);
      }, 300);
    });
  }

  // Performance Methods
  async getPerformanceData() {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(mockPerformanceData);
      }, 500);
    });
  }

  async getWeeklyProgress() {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(mockPerformanceData.weeklyProgress);
      }, 400);
    });
  }

  async getMonthlyProgress() {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(mockPerformanceData.monthlyProgress);
      }, 400);
    });
  }

  async getSubjectPerformance() {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(mockPerformanceData.subjectPerformance);
      }, 400);
    });
  }

  // Add new quiz to history
  async addQuizToHistory(quizResult) {
    return new Promise((resolve) => {
      setTimeout(() => {
        const newQuiz = {
          id: `quiz_${Date.now()}`,
          title: quizResult.title || 'Generated Quiz',
          subject: quizResult.subject || 'General',
          date: new Date().toISOString().split('T')[0],
          score: quizResult.score,
          totalQuestions: quizResult.totalQuestions,
          correctAnswers: quizResult.correctAnswers,
          timeTaken: quizResult.timeTaken,
          difficulty: quizResult.difficulty || 'medium',
          language: quizResult.language || 'english'
        };
        
        mockQuizHistory.unshift(newQuiz);
        mockRecentQuizzes.unshift(newQuiz);
        if (mockRecentQuizzes.length > 3) {
          mockRecentQuizzes.pop();
        }
        
        // Note: User stats updates should be handled by the backend API
        
        resolve(newQuiz);
      }, 300);
    });
  }

  // Clear all data (for testing)
  async clearAllData() {
    return new Promise((resolve) => {
      setTimeout(() => {
        mockQuizHistory.length = 0;
        mockRecentQuizzes.length = 0;
        // Note: User profile clearing should be handled by ProfileService
        resolve(true);
      }, 200);
    });
  }
}

// Export singleton instance
export const dummyDataService = DummyDataService.getInstance(); 