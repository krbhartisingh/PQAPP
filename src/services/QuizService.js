import DatabaseService from './DatabaseService';
import { generateQuizId } from '../utils';

class QuizService {
  /**
   * Store a generated quiz in the database
   */
  static async storeQuiz(quizData) {
    try {
      await DatabaseService.init();
      
      const quizId = quizData.id || generateQuizId();
      const questionsJson = JSON.stringify(quizData.questions);
      
      const query = `
        INSERT OR REPLACE INTO quizzes (
          id, title, subject, topic, difficulty, language,
          questions, total_questions, time_per_question,
          created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
      `;
      
      const params = [
        quizId,
        quizData.title || 'Generated Quiz',
        quizData.subject || 'General',
        quizData.topic || 'Mixed',
        quizData.difficulty || 'Medium',
        quizData.language || 'English',
        questionsJson,
        quizData.questions?.length || 0,
        quizData.timePerQuestion || 60
      ];
      
      await DatabaseService.executeQuery(query, params);      return {
        success: true,
        quizId,
        message: 'Quiz stored successfully'
      };
    } catch (error) {      return {
        success: false,
        error: error.message,
        message: 'Failed to store quiz'
      };
    }
  }

  /**
   * Get a quiz by ID
   */
  static async getQuizById(quizId) {
    try {
      await DatabaseService.init();
      
      const query = 'SELECT * FROM quizzes WHERE id = ?';
      const results = await DatabaseService.executeQuery(query, [quizId]);
      
      if (results.rows.length === 0) {
        return {
          success: false,
          message: 'Quiz not found'
        };
      }
      
      const quiz = results.rows.item(0);
      quiz.questions = JSON.parse(quiz.questions);
      
      return {
        success: true,
        quiz,
        message: 'Quiz retrieved successfully'
      };
    } catch (error) {      return {
        success: false,
        error: error.message,
        message: 'Failed to retrieve quiz'
      };
    }
  }

  /**
   * Get all stored quizzes
   */
  static async getAllQuizzes(limit = 50, offset = 0) {
    try {
      await DatabaseService.init();
      
      const query = `
        SELECT * FROM quizzes 
        ORDER BY created_at DESC 
        LIMIT ? OFFSET ?
      `;
      
      const results = await DatabaseService.executeQuery(query, [limit, offset]);
      
      const quizzes = [];
      for (let i = 0; i < results.rows.length; i++) {
        const quiz = results.rows.item(i);
        quiz.questions = JSON.parse(quiz.questions);
        quizzes.push(quiz);
      }
      
      return {
        success: true,
        quizzes,
        message: 'Quizzes retrieved successfully'
      };
    } catch (error) {      return {
        success: false,
        error: error.message,
        message: 'Failed to retrieve quizzes'
      };
    }
  }

  /**
   * Get quizzes by subject
   */
  static async getQuizzesBySubject(subject, limit = 20) {
    try {
      await DatabaseService.init();
      
      const query = `
        SELECT * FROM quizzes 
        WHERE subject = ? 
        ORDER BY created_at DESC 
        LIMIT ?
      `;
      
      const results = await DatabaseService.executeQuery(query, [subject, limit]);
      
      const quizzes = [];
      for (let i = 0; i < results.rows.length; i++) {
        const quiz = results.rows.item(i);
        quiz.questions = JSON.parse(quiz.questions);
        quizzes.push(quiz);
      }
      
      return {
        success: true,
        quizzes,
        message: 'Quizzes retrieved successfully'
      };
    } catch (error) {      return {
        success: false,
        error: error.message,
        message: 'Failed to retrieve quizzes'
      };
    }
  }

  /**
   * Get recent quizzes
   */
  static async getRecentQuizzes(limit = 10) {
    try {
      await DatabaseService.init();
      
      const query = `
        SELECT * FROM quizzes 
        ORDER BY created_at DESC 
        LIMIT ?
      `;
      
      const results = await DatabaseService.executeQuery(query, [limit]);
      
      const quizzes = [];
      for (let i = 0; i < results.rows.length; i++) {
        const quiz = results.rows.item(i);
        quiz.questions = JSON.parse(quiz.questions);
        quizzes.push(quiz);
      }
      
      return {
        success: true,
        quizzes,
        message: 'Recent quizzes retrieved successfully'
      };
    } catch (error) {      return {
        success: false,
        error: error.message,
        message: 'Failed to retrieve recent quizzes'
      };
    }
  }

  /**
   * Update quiz data
   */
  static async updateQuiz(quizId, updateData) {
    try {
      await DatabaseService.init();
      
      const setClause = [];
      const params = [];
      
      if (updateData.title) {
        setClause.push('title = ?');
        params.push(updateData.title);
      }
      
      if (updateData.subject) {
        setClause.push('subject = ?');
        params.push(updateData.subject);
      }
      
      if (updateData.topic) {
        setClause.push('topic = ?');
        params.push(updateData.topic);
      }
      
      if (updateData.difficulty) {
        setClause.push('difficulty = ?');
        params.push(updateData.difficulty);
      }
      
      if (updateData.language) {
        setClause.push('language = ?');
        params.push(updateData.language);
      }
      
      if (updateData.questions) {
        setClause.push('questions = ?');
        setClause.push('total_questions = ?');
        params.push(JSON.stringify(updateData.questions));
        params.push(updateData.questions.length);
      }
      
      if (updateData.timePerQuestion) {
        setClause.push('time_per_question = ?');
        params.push(updateData.timePerQuestion);
      }
      
      setClause.push('updated_at = CURRENT_TIMESTAMP');
      params.push(quizId);
      
      const query = `UPDATE quizzes SET ${setClause.join(', ')} WHERE id = ?`;
      
      const results = await DatabaseService.executeQuery(query, params);
      
      if (results.rowsAffected > 0) {
        return {
          success: true,
          message: 'Quiz updated successfully'
        };
      } else {
        return {
          success: false,
          message: 'Quiz not found or no changes made'
        };
      }
    } catch (error) {      return {
        success: false,
        error: error.message,
        message: 'Failed to update quiz'
      };
    }
  }

  /**
   * Delete a quiz
   */
  static async deleteQuiz(quizId) {
    try {
      await DatabaseService.init();
      
      const query = 'DELETE FROM quizzes WHERE id = ?';
      const results = await DatabaseService.executeQuery(query, [quizId]);
      
      if (results.rowsAffected > 0) {
        return {
          success: true,
          message: 'Quiz deleted successfully'
        };
      } else {
        return {
          success: false,
          message: 'Quiz not found'
        };
      }
    } catch (error) {      return {
        success: false,
        error: error.message,
        message: 'Failed to delete quiz'
      };
    }
  }

  /**
   * Search quizzes by title or topic
   */
  static async searchQuizzes(searchTerm, limit = 20) {
    try {
      await DatabaseService.init();
      
      const query = `
        SELECT * FROM quizzes 
        WHERE title LIKE ? OR topic LIKE ? OR subject LIKE ?
        ORDER BY created_at DESC 
        LIMIT ?
      `;
      
      const searchPattern = `%${searchTerm}%`;
      const results = await DatabaseService.executeQuery(query, [
        searchPattern, searchPattern, searchPattern, limit
      ]);
      
      const quizzes = [];
      for (let i = 0; i < results.rows.length; i++) {
        const quiz = results.rows.item(i);
        quiz.questions = JSON.parse(quiz.questions);
        quizzes.push(quiz);
      }
      
      return {
        success: true,
        quizzes,
        message: 'Search completed successfully'
      };
    } catch (error) {      return {
        success: false,
        error: error.message,
        message: 'Failed to search quizzes'
      };
    }
  }

  /**
   * Get quiz statistics
   */
  static async getQuizStats(quizId) {
    try {
      await DatabaseService.init();
      
      const query = `
        SELECT 
          COUNT(qa.id) as total_attempts,
          AVG(qa.score) as average_score,
          AVG(qa.accuracy) as average_accuracy,
          AVG(qa.time_taken) as average_time,
          MAX(qa.score) as best_score
        FROM quiz_attempts qa
        WHERE qa.quiz_id = ?
      `;
      
      const results = await DatabaseService.executeQuery(query, [quizId]);
      
      if (results.rows.length > 0) {
        const stats = results.rows.item(0);
        return {
          success: true,
          stats: {
            totalAttempts: stats.total_attempts || 0,
            averageScore: Math.round(stats.average_score || 0),
            averageAccuracy: Math.round(stats.average_accuracy || 0),
            averageTime: Math.round(stats.average_time || 0),
            bestScore: Math.round(stats.best_score || 0)
          },
          message: 'Quiz statistics retrieved successfully'
        };
      } else {
        return {
          success: true,
          stats: {
            totalAttempts: 0,
            averageScore: 0,
            averageAccuracy: 0,
            averageTime: 0,
            bestScore: 0
          },
          message: 'No attempts found for this quiz'
        };
      }
    } catch (error) {      return {
        success: false,
        error: error.message,
        message: 'Failed to retrieve quiz statistics'
      };
    }
  }
}

export default QuizService;
