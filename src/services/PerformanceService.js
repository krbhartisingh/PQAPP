import DatabaseService from './DatabaseService';

class PerformanceService {
  /**
   * Update user performance metrics after a quiz attempt
   */
  static async updateUserPerformance(performanceData) {
    try {
      await DatabaseService.init();
      
      const { userId, subject, topic, score, totalQuestions, correctAnswers, timeSpent } = performanceData;
      
      // Check if performance record exists
      const checkQuery = `
        SELECT * FROM user_performance 
        WHERE user_id = ? AND subject = ? AND topic = ?
      `;
      
      const checkResults = await DatabaseService.executeQuery(checkQuery, [userId, subject, topic]);
      
      if (checkResults.rows.length > 0) {
        // Update existing record
        const updateQuery = `
          UPDATE user_performance SET
            total_quizzes = total_quizzes + 1,
            total_questions = total_questions + ?,
            correct_answers = correct_answers + ?,
            total_time_spent = total_time_spent + ?,
            average_score = (average_score * (total_quizzes - 1) + ?) / total_quizzes,
            average_accuracy = (average_accuracy * (total_quizzes - 1) + ?) / total_quizzes,
            best_score = CASE WHEN ? > best_score THEN ? ELSE best_score END,
            last_attempt_at = CURRENT_TIMESTAMP,
            updated_at = CURRENT_TIMESTAMP
          WHERE user_id = ? AND subject = ? AND topic = ?
        `;
        
        const accuracy = totalQuestions > 0 ? (correctAnswers / totalQuestions) * 100 : 0;
        
        await DatabaseService.executeQuery(updateQuery, [
          totalQuestions,
          correctAnswers,
          timeSpent,
          score,
          accuracy,
          score,
          score,
          userId,
          subject,
          topic
        ]);
      } else {
        // Create new record
        const insertQuery = `
          INSERT INTO user_performance (
            user_id, subject, topic, total_quizzes, total_questions,
            correct_answers, total_time_spent, average_score, average_accuracy,
            best_score, last_attempt_at, created_at, updated_at
          ) VALUES (?, ?, ?, 1, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
        `;
        
        const accuracy = totalQuestions > 0 ? (correctAnswers / totalQuestions) * 100 : 0;
        
        await DatabaseService.executeQuery(insertQuery, [
          userId,
          subject,
          topic,
          totalQuestions,
          correctAnswers,
          timeSpent,
          score,
          accuracy,
          score
        ]);
      }      return {
        success: true,
        message: 'Performance updated successfully'
      };
    } catch (error) {      return {
        success: false,
        error: error.message,
        message: 'Failed to update performance'
      };
    }
  }

  /**
   * Get user performance summary
   */
  static async getUserPerformanceSummary(userId = 'anonymous') {
    try {
      await DatabaseService.init();
      
      // Calculate performance from actual quiz attempts
      const query = `
        SELECT 
          COUNT(*) as total_quizzes,
          AVG(score) as average_score,
          MAX(score) as best_score,
          MIN(score) as worst_score,
          SUM(time_taken) as total_time_spent,
          AVG(time_taken) as average_time_per_quiz
        FROM quiz_attempts 
        WHERE user_id = ?
      `;
      
      const results = await DatabaseService.executeQuery(query, [userId]);
      
      if (results.rows.length > 0) {
        const summary = results.rows.item(0);
        const totalQuizzes = summary.total_quizzes || 0;
        
        return {
          success: true,
          performance: {
            totalQuizzes: totalQuizzes,
            averageScore: Math.round(summary.average_score || 0),
            bestScore: Math.round(summary.best_score || 0),
            worstScore: Math.round(summary.worst_score || 0),
            totalTimeSpent: summary.total_time_spent || 0,
            averageTimePerQuiz: Math.round(summary.average_time_per_quiz || 0)
          },
          message: 'Performance summary retrieved successfully'
        };
      } else {
        return {
          success: true,
          performance: {
            totalQuizzes: 0,
            averageScore: 0,
            bestScore: 0,
            worstScore: 0,
            totalTimeSpent: 0,
            averageTimePerQuiz: 0
          },
          message: 'No performance data found'
        };
      }
    } catch (error) {      return {
        success: false,
        error: error.message,
        message: 'Failed to retrieve performance summary'
      };
    }
  }

  /**
   * Get performance by time periods (today, week, month) with individual quiz data
   */
  static async getPerformanceByTime(userId = 'anonymous') {
    try {
      await DatabaseService.init();
      
      // Get today's individual quiz attempts
      const todayQuery = `
        SELECT 
          score,
          time_taken,
          completed_at,
          quiz_title
        FROM quiz_attempts 
        WHERE user_id = ? AND DATE(completed_at) = DATE('now')
        ORDER BY completed_at ASC
      `;
      
      // Get this week's individual quiz attempts
      const weekQuery = `
        SELECT 
          score,
          time_taken,
          completed_at,
          quiz_title,
          strftime('%w', completed_at) as day_of_week
        FROM quiz_attempts 
        WHERE user_id = ? AND completed_at >= DATE('now', '-7 days')
        ORDER BY completed_at ASC
      `;
      
      // Get this month's individual quiz attempts
      const monthQuery = `
        SELECT 
          score,
          time_taken,
          completed_at,
          quiz_title,
          strftime('%d', completed_at) as day_of_month
        FROM quiz_attempts 
        WHERE user_id = ? AND completed_at >= DATE('now', '-30 days')
        ORDER BY completed_at ASC
      `;
      
      const [todayResults, weekResults, monthResults] = await Promise.all([
        DatabaseService.executeQuery(todayQuery, [userId]),
        DatabaseService.executeQuery(weekQuery, [userId]),
        DatabaseService.executeQuery(monthQuery, [userId])
      ]);
      
      // Process today's data
      const todayQuizzes = [];
      for (let i = 0; i < todayResults.rows.length; i++) {
        const row = todayResults.rows.item(i);
        todayQuizzes.push({
          score: row.score,
          timeTaken: row.time_taken,
          completedAt: row.completed_at,
          title: row.quiz_title || `Quiz ${i + 1}`
        });
      }
      
      // Process week's data - group by day
      const weekData = {};
      const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      for (let i = 0; i < weekResults.rows.length; i++) {
        const row = weekResults.rows.item(i);
        const dayOfWeek = parseInt(row.day_of_week);
        const dayName = dayNames[dayOfWeek];
        
        if (!weekData[dayName]) {
          weekData[dayName] = [];
        }
        weekData[dayName].push({
          score: row.score,
          timeTaken: row.time_taken,
          completedAt: row.completed_at,
          title: row.quiz_title || `Quiz ${weekData[dayName].length + 1}`
        });
      }
      
      // Process month's data - group by day
      const monthData = {};
      for (let i = 0; i < monthResults.rows.length; i++) {
        const row = monthResults.rows.item(i);
        const dayOfMonth = row.day_of_month;
        
        if (!monthData[dayOfMonth]) {
          monthData[dayOfMonth] = [];
        }
        monthData[dayOfMonth].push({
          score: row.score,
          timeTaken: row.time_taken,
          completedAt: row.completed_at,
          title: row.quiz_title || `Quiz ${monthData[dayOfMonth].length + 1}`
        });
      }
      
      const performanceByTime = {
        today: {
          quizzes: todayQuizzes,
          totalQuizzes: todayQuizzes.length,
          averageScore: todayQuizzes.length > 0 ? Math.round(todayQuizzes.reduce((sum, q) => sum + q.score, 0) / todayQuizzes.length) : 0,
          bestScore: todayQuizzes.length > 0 ? Math.max(...todayQuizzes.map(q => q.score)) : 0
        },
        week: {
          data: weekData,
          totalQuizzes: weekResults.rows.length,
          averageScore: weekResults.rows.length > 0 ? Math.round(weekResults.rows.length > 0 ? Array.from({length: weekResults.rows.length}, (_, i) => weekResults.rows.item(i).score).reduce((sum, score) => sum + score, 0) / weekResults.rows.length : 0) : 0,
          bestScore: weekResults.rows.length > 0 ? Math.max(...Array.from({length: weekResults.rows.length}, (_, i) => weekResults.rows.item(i).score)) : 0
        },
        month: {
          data: monthData,
          totalQuizzes: monthResults.rows.length,
          averageScore: monthResults.rows.length > 0 ? Math.round(monthResults.rows.length > 0 ? Array.from({length: monthResults.rows.length}, (_, i) => monthResults.rows.item(i).score).reduce((sum, score) => sum + score, 0) / monthResults.rows.length : 0) : 0,
          bestScore: monthResults.rows.length > 0 ? Math.max(...Array.from({length: monthResults.rows.length}, (_, i) => monthResults.rows.item(i).score)) : 0
        }
      };
      
      return {
        success: true,
        performanceByTime,
        message: 'Performance by time retrieved successfully'
      };
    } catch (error) {      return {
        success: false,
        error: error.message,
        message: 'Failed to retrieve performance by time'
      };
    }
  }

  /**
   * Get performance by topic
   */
  static async getPerformanceByTopic(userId = 'anonymous', subject = null) {
    try {
      await DatabaseService.init();
      
      let query = `
        SELECT 
          subject,
          topic,
          total_quizzes,
          total_questions,
          correct_answers,
          total_time_spent,
          average_score,
          average_accuracy,
          best_score,
          last_attempt_at
        FROM user_performance 
        WHERE user_id = ?
      `;
      
      const params = [userId];
      
      if (subject) {
        query += ' AND subject = ?';
        params.push(subject);
      }
      
      query += ' ORDER BY total_quizzes DESC, average_score DESC';
      
      const results = await DatabaseService.executeQuery(query, params);
      
      const performanceByTopic = [];
      for (let i = 0; i < results.rows.length; i++) {
        const row = results.rows.item(i);
        const totalQuestions = row.total_questions || 0;
        const totalCorrect = row.correct_answers || 0;
        
        performanceByTopic.push({
          subject: row.subject,
          topic: row.topic,
          totalQuizzes: row.total_quizzes || 0,
          totalQuestions: totalQuestions,
          totalCorrect: totalCorrect,
          totalTimeSpent: row.total_time_spent || 0,
          averageScore: Math.round(row.average_score || 0),
          averageAccuracy: Math.round(row.average_accuracy || 0),
          bestScore: Math.round(row.best_score || 0),
          lastAttempt: row.last_attempt_at,
          accuracy: totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0
        });
      }
      
      return {
        success: true,
        performanceByTopic,
        message: 'Performance by topic retrieved successfully'
      };
    } catch (error) {      return {
        success: false,
        error: error.message,
        message: 'Failed to retrieve performance by topic'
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
          DATE(qa.completed_at) as date,
          COUNT(*) as attempts,
          AVG(qa.score) as avg_score,
          AVG(qa.accuracy) as avg_accuracy,
          AVG(qa.time_taken) as avg_time,
          COUNT(DISTINCT q.subject) as subjects_attempted
        FROM quiz_attempts qa
        LEFT JOIN quizzes q ON qa.quiz_id = q.id
        WHERE qa.user_id = ? 
          AND qa.completed_at >= datetime('now', '-${days} days')
        GROUP BY DATE(qa.completed_at)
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
          averageTime: Math.round(trend.avg_time || 0),
          subjectsAttempted: trend.subjects_attempted || 0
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
   * Get weak areas (topics with low performance)
   */
  static async getWeakAreas(userId = 'anonymous', threshold = 60) {
    try {
      await DatabaseService.init();
      
      const query = `
        SELECT 
          subject,
          topic,
          total_quizzes,
          average_score,
          average_accuracy,
          total_questions,
          correct_answers
        FROM user_performance 
        WHERE user_id = ? 
          AND (average_score < ? OR average_accuracy < ?)
          AND total_quizzes >= 2
        ORDER BY average_score ASC, average_accuracy ASC
      `;
      
      const results = await DatabaseService.executeQuery(query, [userId, threshold, threshold]);
      
      const weakAreas = [];
      for (let i = 0; i < results.rows.length; i++) {
        const row = results.rows.item(i);
        const totalQuestions = row.total_questions || 0;
        const totalCorrect = row.correct_answers || 0;
        
        weakAreas.push({
          subject: row.subject,
          topic: row.topic,
          totalQuizzes: row.total_quizzes || 0,
          averageScore: Math.round(row.average_score || 0),
          averageAccuracy: Math.round(row.average_accuracy || 0),
          totalQuestions: totalQuestions,
          totalCorrect: totalCorrect,
          accuracy: totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0,
          improvementNeeded: Math.max(0, threshold - (row.average_score || 0))
        });
      }
      
      return {
        success: true,
        weakAreas,
        message: 'Weak areas retrieved successfully'
      };
    } catch (error) {      return {
        success: false,
        error: error.message,
        message: 'Failed to retrieve weak areas'
      };
    }
  }

  /**
   * Get strong areas (topics with high performance)
   */
  static async getStrongAreas(userId = 'anonymous', threshold = 80) {
    try {
      await DatabaseService.init();
      
      const query = `
        SELECT 
          subject,
          topic,
          total_quizzes,
          average_score,
          average_accuracy,
          total_questions,
          correct_answers
        FROM user_performance 
        WHERE user_id = ? 
          AND average_score >= ? 
          AND average_accuracy >= ?
          AND total_quizzes >= 2
        ORDER BY average_score DESC, average_accuracy DESC
      `;
      
      const results = await DatabaseService.executeQuery(query, [userId, threshold, threshold]);
      
      const strongAreas = [];
      for (let i = 0; i < results.rows.length; i++) {
        const row = results.rows.item(i);
        const totalQuestions = row.total_questions || 0;
        const totalCorrect = row.correct_answers || 0;
        
        strongAreas.push({
          subject: row.subject,
          topic: row.topic,
          totalQuizzes: row.total_quizzes || 0,
          averageScore: Math.round(row.average_score || 0),
          averageAccuracy: Math.round(row.average_accuracy || 0),
          totalQuestions: totalQuestions,
          totalCorrect: totalCorrect,
          accuracy: totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0
        });
      }
      
      return {
        success: true,
        strongAreas,
        message: 'Strong areas retrieved successfully'
      };
    } catch (error) {      return {
        success: false,
        error: error.message,
        message: 'Failed to retrieve strong areas'
      };
    }
  }

  /**
   * Get performance insights and recommendations
   */
  static async getPerformanceInsights(userId = 'anonymous') {
    try {
      const [summaryResult, weakAreasResult, strongAreasResult, trendsResult] = await Promise.all([
        this.getUserPerformanceSummary(userId),
        this.getWeakAreas(userId),
        this.getStrongAreas(userId),
        this.getPerformanceTrends(userId, 7) // Last 7 days
      ]);
      
      const insights = {
        summary: summaryResult.success ? summaryResult.summary : null,
        weakAreas: weakAreasResult.success ? weakAreasResult.weakAreas : [],
        strongAreas: strongAreasResult.success ? strongAreasResult.strongAreas : [],
        recentTrends: trendsResult.success ? trendsResult.trends : [],
        recommendations: []
      };
      
      // Generate recommendations based on data
      if (insights.summary) {
        if (insights.summary.overallAverageScore < 60) {
          insights.recommendations.push({
            type: 'improvement',
            message: 'Your overall performance is below average. Focus on fundamental concepts.',
            priority: 'high'
          });
        }
        
        if (insights.weakAreas.length > 0) {
          insights.recommendations.push({
            type: 'focus',
            message: `Focus on improving ${insights.weakAreas[0].subject} - ${insights.weakAreas[0].topic}`,
            priority: 'medium'
          });
        }
        
        if (insights.strongAreas.length > 0) {
          insights.recommendations.push({
            type: 'encouragement',
            message: `Great job in ${insights.strongAreas[0].subject}! Keep up the excellent work.`,
            priority: 'low'
          });
        }
        
        if (insights.recentTrends.length > 0) {
          const recentScore = insights.recentTrends[0].averageScore;
          const previousScore = insights.recentTrends.length > 1 ? insights.recentTrends[1].averageScore : recentScore;
          
          if (recentScore > previousScore) {
            insights.recommendations.push({
              type: 'progress',
              message: 'Your performance is improving! Keep practicing regularly.',
              priority: 'low'
            });
          }
        }
      }
      
      return {
        success: true,
        insights,
        message: 'Performance insights retrieved successfully'
      };
    } catch (error) {      return {
        success: false,
        error: error.message,
        message: 'Failed to retrieve performance insights'
      };
    }
  }
}

export default PerformanceService;
