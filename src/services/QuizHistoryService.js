import DatabaseService from './DatabaseService';
import { generateQuizId } from '../utils';

// Generate quiz title in QUIZ0001 format
const generateQuizTitle = async () => {
  try {
    await DatabaseService.init();
    const query = `SELECT COUNT(*) as count FROM quiz_attempts`;
    const result = await DatabaseService.executeQuery(query, []);
    const count = result.rows.length > 0 ? result.rows.item(0).count : 0;
    return `QUIZ${String(count + 1).padStart(4, '0')}`;
  } catch (error) {    return `QUIZ${String(Date.now()).slice(-4)}`;
  }
};

class QuizHistoryService {
  /**
   * Store a quiz attempt in the database
   */
  static async storeQuizAttempt(attemptData) {
    try {
      await DatabaseService.init();
      
      const attemptId = attemptData.id || generateQuizId();
      const quizTitle = attemptData.quizTitle || await generateQuizTitle();
      const answersJson = JSON.stringify(attemptData.answers || {});
      
      const query = `
        INSERT INTO quiz_attempts (
          id, quiz_id, user_id, quiz_title, subject, topic, difficulty, language,
          score, total_questions, correct_answers, incorrect_answers, skipped_questions,
          time_taken, answers, accuracy, completion_rate, started_at, completed_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
      `;
      
      const params = [
        attemptId,
        attemptData.quizId,
        attemptData.userId || 'anonymous',
        quizTitle,
        attemptData.subject || 'General',
        attemptData.topic || 'Mixed',
        attemptData.difficulty || 'Medium',
        attemptData.language || 'English',
        attemptData.score || 0,
        attemptData.totalQuestions || 0,
        attemptData.correctAnswers || 0,
        attemptData.incorrectAnswers || 0,
        attemptData.skippedQuestions || 0,
        attemptData.timeTaken || 0,
        answersJson,
        attemptData.accuracy || 0.0,
        attemptData.completionRate || 0.0,
        attemptData.startedAt || new Date().toISOString()
      ];
      
      await DatabaseService.executeQuery(query, params);
      
      // Store detailed question statistics
      if (attemptData.questionStats && attemptData.questionStats.length > 0) {
        await this.storeQuestionStatistics(attemptId, attemptData.quizId, attemptData.questionStats);
      }      return {
        success: true,
        attemptId,
        quizTitle,
        message: 'Quiz attempt stored successfully'
      };
    } catch (error) {      return {
        success: false,
        error: error.message,
        message: 'Failed to store quiz attempt'
      };
    }
  }

  /**
   * Store detailed question statistics
   */
  static async storeQuestionStatistics(attemptId, quizId, questionStats) {
    try {
      const queries = questionStats.map(stat => ({
        query: `
          INSERT INTO quiz_statistics (
            quiz_id, user_id, question_id, question_text, user_answer,
            correct_answer, is_correct, time_spent, difficulty_level,
            subject, topic, attempted_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
        `,
        params: [
          quizId,
          stat.userId || 'anonymous',
          stat.questionId,
          stat.questionText,
          stat.userAnswer,
          stat.correctAnswer,
          stat.isCorrect ? 1 : 0,
          stat.timeSpent || 0,
          stat.difficultyLevel || 'Medium',
          stat.subject || 'General',
          stat.topic || 'Mixed'
        ]
      }));
      
      await DatabaseService.executeTransaction(queries);
    } catch (error) {    }
  }

  /**
   * Get quiz attempt by ID
   */
  static async getQuizAttemptById(attemptId) {
    try {
      await DatabaseService.init();
      
      const query = 'SELECT * FROM quiz_attempts WHERE id = ?';
      const results = await DatabaseService.executeQuery(query, [attemptId]);
      
      if (results.rows.length === 0) {
        return {
          success: false,
          message: 'Quiz attempt not found'
        };
      }
      
      const attempt = results.rows.item(0);
      attempt.answers = JSON.parse(attempt.answers || '{}');
      
      return {
        success: true,
        attempt,
        message: 'Quiz attempt retrieved successfully'
      };
    } catch (error) {      return {
        success: false,
        error: error.message,
        message: 'Failed to retrieve quiz attempt'
      };
    }
  }

  /**
   * Get all quiz attempts for a user
   */
  static async getUserQuizAttempts(userId = 'anonymous', limit = 50, offset = 0) {
    try {
      await DatabaseService.init();
      
      const query = `
        SELECT 
          qa.*,
          q.title as quiz_title,
          q.subject,
          q.topic,
          q.difficulty,
          q.language
        FROM quiz_attempts qa
        LEFT JOIN quizzes q ON qa.quiz_id = q.id
        WHERE qa.user_id = ?
        ORDER BY qa.completed_at DESC
        LIMIT ? OFFSET ?
      `;
      
      const results = await DatabaseService.executeQuery(query, [userId, limit, offset]);
      
      const attempts = [];
      for (let i = 0; i < results.rows.length; i++) {
        const attempt = results.rows.item(i);
        attempt.answers = JSON.parse(attempt.answers || '{}');
        attempts.push(attempt);
      }
      
      return {
        success: true,
        attempts,
        message: 'Quiz attempts retrieved successfully'
      };
    } catch (error) {      return {
        success: false,
        error: error.message,
        message: 'Failed to retrieve quiz attempts'
      };
    }
  }

  /**
   * Get quiz attempts for a specific quiz
   */
  static async getQuizAttemptsByQuizId(quizId, limit = 20) {
    try {
      await DatabaseService.init();
      
      const query = `
        SELECT * FROM quiz_attempts 
        WHERE quiz_id = ? 
        ORDER BY completed_at DESC 
        LIMIT ?
      `;
      
      const results = await DatabaseService.executeQuery(query, [quizId, limit]);
      
      const attempts = [];
      for (let i = 0; i < results.rows.length; i++) {
        const attempt = results.rows.item(i);
        attempt.answers = JSON.parse(attempt.answers || '{}');
        attempts.push(attempt);
      }
      
      return {
        success: true,
        attempts,
        message: 'Quiz attempts retrieved successfully'
      };
    } catch (error) {      return {
        success: false,
        error: error.message,
        message: 'Failed to retrieve quiz attempts'
      };
    }
  }

  /**
   * Get recent quiz attempts
   */
  static async getRecentQuizAttempts(limit = 10) {
    try {
      await DatabaseService.init();
      
      const query = `
        SELECT 
          qa.*,
          q.title as quiz_title,
          q.subject,
          q.topic,
          q.difficulty
        FROM quiz_attempts qa
        LEFT JOIN quizzes q ON qa.quiz_id = q.id
        ORDER BY qa.completed_at DESC
        LIMIT ?
      `;
      
      const results = await DatabaseService.executeQuery(query, [limit]);
      
      const attempts = [];
      for (let i = 0; i < results.rows.length; i++) {
        const attempt = results.rows.item(i);
        attempt.answers = JSON.parse(attempt.answers || '{}');
        attempts.push(attempt);
      }
      
      return {
        success: true,
        attempts,
        message: 'Recent quiz attempts retrieved successfully'
      };
    } catch (error) {      return {
        success: false,
        error: error.message,
        message: 'Failed to retrieve recent quiz attempts'
      };
    }
  }

  /**
   * Get quiz history with pagination
   */
  static async getQuizHistory(userId = 'anonymous', page = 1, pageSize = 20) {
    try {
      const offset = (page - 1) * pageSize;
      const result = await this.getUserQuizAttempts(userId, pageSize, offset);
      
      if (result.success) {
        // Get total count for pagination
        const countQuery = 'SELECT COUNT(*) as total FROM quiz_attempts WHERE user_id = ?';
        const countResults = await DatabaseService.executeQuery(countQuery, [userId]);
        const total = countResults.rows.item(0).total;
        
        return {
          ...result,
          pagination: {
            page,
            pageSize,
            total,
            totalPages: Math.ceil(total / pageSize),
            hasNext: page * pageSize < total,
            hasPrev: page > 1
          }
        };
      }
      
      return result;
    } catch (error) {      return {
        success: false,
        error: error.message,
        message: 'Failed to retrieve quiz history'
      };
    }
  }

  /**
   * Get quiz attempt statistics
   */
  static async getQuizAttemptStats(attemptId) {
    try {
      await DatabaseService.init();
      
      const query = `
        SELECT 
          qs.question_id,
          qs.question_text,
          qs.user_answer,
          qs.correct_answer,
          qs.is_correct,
          qs.time_spent,
          qs.difficulty_level
        FROM quiz_statistics qs
        WHERE qs.quiz_id = (
          SELECT quiz_id FROM quiz_attempts WHERE id = ?
        )
        ORDER BY qs.attempted_at
      `;
      
      const results = await DatabaseService.executeQuery(query, [attemptId]);
      
      const stats = [];
      for (let i = 0; i < results.rows.length; i++) {
        stats.push(results.rows.item(i));
      }
      
      return {
        success: true,
        stats,
        message: 'Quiz attempt statistics retrieved successfully'
      };
    } catch (error) {      return {
        success: false,
        error: error.message,
        message: 'Failed to retrieve quiz attempt statistics'
      };
    }
  }

  /**
   * Delete a quiz attempt
   */
  static async deleteQuizAttempt(attemptId) {
    try {
      await DatabaseService.init();
      
      // Delete question statistics first
      const deleteStatsQuery = `
        DELETE FROM quiz_statistics 
        WHERE quiz_id = (SELECT quiz_id FROM quiz_attempts WHERE id = ?)
      `;
      await DatabaseService.executeQuery(deleteStatsQuery, [attemptId]);
      
      // Delete the attempt
      const deleteAttemptQuery = 'DELETE FROM quiz_attempts WHERE id = ?';
      const results = await DatabaseService.executeQuery(deleteAttemptQuery, [attemptId]);
      
      if (results.rowsAffected > 0) {
        return {
          success: true,
          message: 'Quiz attempt deleted successfully'
        };
      } else {
        return {
          success: false,
          message: 'Quiz attempt not found'
        };
      }
    } catch (error) {      return {
        success: false,
        error: error.message,
        message: 'Failed to delete quiz attempt'
      };
    }
  }

  /**
   * Get user's best performance
   */
  static async getUserBestPerformance(userId = 'anonymous') {
    try {
      await DatabaseService.init();
      
      const query = `
        SELECT 
          qa.*,
          q.title as quiz_title,
          q.subject,
          q.topic
        FROM quiz_attempts qa
        LEFT JOIN quizzes q ON qa.quiz_id = q.id
        WHERE qa.user_id = ?
        ORDER BY qa.score DESC, qa.accuracy DESC
        LIMIT 1
      `;
      
      const results = await DatabaseService.executeQuery(query, [userId]);
      
      if (results.rows.length > 0) {
        const attempt = results.rows.item(0);
        attempt.answers = JSON.parse(attempt.answers || '{}');
        
        return {
          success: true,
          bestAttempt: attempt,
          message: 'Best performance retrieved successfully'
        };
      } else {
        return {
          success: true,
          bestAttempt: null,
          message: 'No attempts found'
        };
      }
    } catch (error) {      return {
        success: false,
        error: error.message,
        message: 'Failed to retrieve best performance'
      };
    }
  }

  /**
   * Get performance trends over time
   */
  static async getPerformanceTrends(userId = 'anonymous', days = 30) {
    try {
      await DatabaseService.init();
      
      const query = `
        SELECT 
          DATE(completed_at) as date,
          COUNT(*) as attempts,
          AVG(score) as avg_score,
          AVG(accuracy) as avg_accuracy,
          AVG(time_taken) as avg_time
        FROM quiz_attempts 
        WHERE user_id = ? 
          AND completed_at >= datetime('now', '-${days} days')
        GROUP BY DATE(completed_at)
        ORDER BY date DESC
      `;
      
      const results = await DatabaseService.executeQuery(query, [userId]);
      
      const trends = [];
      for (let i = 0; i < results.rows.length; i++) {
        const trend = results.rows.item(i);
        trends.push({
          date: trend.date,
          attempts: trend.attempts,
          averageScore: Math.round(trend.avg_score || 0),
          averageAccuracy: Math.round(trend.avg_accuracy || 0),
          averageTime: Math.round(trend.avg_time || 0)
        });
      }
      
      return {
        success: true,
        trends,
        message: 'Performance trends retrieved successfully'
      };
    } catch (error) {      return {
        success: false,
        error: error.message,
        message: 'Failed to retrieve performance trends'
      };
    }
  }

  /**
   * Delete a quiz attempt
   */
  static async deleteQuizAttempt(attemptId) {
    try {
      await DatabaseService.init();
      
      // First, delete related question statistics
      const deleteStatsQuery = 'DELETE FROM quiz_statistics WHERE quiz_id = ?';
      await DatabaseService.executeQuery(deleteStatsQuery, [attemptId]);
      
      // Then delete the quiz attempt
      const deleteAttemptQuery = 'DELETE FROM quiz_attempts WHERE id = ?';
      const result = await DatabaseService.executeQuery(deleteAttemptQuery, [attemptId]);      return {
        success: true,
        message: 'Quiz attempt deleted successfully'
      };
    } catch (error) {      return {
        success: false,
        error: error.message,
        message: 'Failed to delete quiz attempt'
      };
    }
  }

  /**
   * Delete all quiz attempts for a user
   */
  static async deleteAllQuizAttempts(userId = 'anonymous') {
    try {
      await DatabaseService.init();
      
      // Get all quiz attempt IDs for the user
      const getAttemptsQuery = 'SELECT id FROM quiz_attempts WHERE user_id = ?';
      const attemptsResult = await DatabaseService.executeQuery(getAttemptsQuery, [userId]);
      
      const attemptIds = [];
      for (let i = 0; i < attemptsResult.rows.length; i++) {
        attemptIds.push(attemptsResult.rows.item(i).id);
      }
      
      if (attemptIds.length === 0) {
        return {
          success: true,
          message: 'No quiz attempts found to delete'
        };
      }
      
      // Delete question statistics for all attempts
      const deleteStatsQuery = `DELETE FROM quiz_statistics WHERE quiz_id IN (${attemptIds.map(() => '?').join(',')})`;
      await DatabaseService.executeQuery(deleteStatsQuery, attemptIds);
      
      // Delete all quiz attempts
      const deleteAttemptsQuery = 'DELETE FROM quiz_attempts WHERE user_id = ?';
      await DatabaseService.executeQuery(deleteAttemptsQuery, [userId]);      return {
        success: true,
        deletedCount: attemptIds.length,
        message: `Deleted ${attemptIds.length} quiz attempts successfully`
      };
    } catch (error) {      return {
        success: false,
        error: error.message,
        message: 'Failed to delete quiz attempts'
      };
    }
  }
}

export default QuizHistoryService;
