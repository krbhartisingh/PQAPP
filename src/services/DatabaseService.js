import SQLite from 'react-native-sqlite-storage';

// Enable promise support
SQLite.enablePromise(true);

class DatabaseService {
  static db = null;
  static isInitialized = false;
  static fallbackMode = false; // Use in-memory storage if database fails

  // Database configuration
  static DB_CONFIG = {
    name: 'PadhaQ.db',
    location: 'default',
  };

  /**
   * Initialize database connection and create tables
   */
  static async init() {
    try {
      if (this.isInitialized) {
        return this.db;
      }

      // Try to open database with error handling
      this.db = await SQLite.openDatabase(this.DB_CONFIG);

      // Create tables with error handling
      await this.createTables();
      this.isInitialized = true;
      
      return this.db;
    } catch (error) {
      // Enable fallback mode for in-memory storage
      this.fallbackMode = true;
      this.isInitialized = true; // Mark as initialized to prevent retries
      return null;
    }
  }

  /**
   * Create all required tables
   */
  static async createTables() {
    const tables = [
      // Quizzes table - stores generated quiz data
      `CREATE TABLE IF NOT EXISTS quizzes (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        subject TEXT,
        topic TEXT,
        difficulty TEXT,
        language TEXT,
        questions TEXT NOT NULL, -- JSON string of questions array
        total_questions INTEGER NOT NULL,
        time_per_question INTEGER DEFAULT 60,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )`,

      // Quiz attempts table - stores user quiz attempts
      `CREATE TABLE IF NOT EXISTS quiz_attempts (
        id TEXT PRIMARY KEY,
        quiz_id TEXT NOT NULL,
        user_id TEXT,
        quiz_title TEXT,
        subject TEXT,
        topic TEXT,
        difficulty TEXT,
        language TEXT,
        score INTEGER NOT NULL DEFAULT 0,
        total_questions INTEGER NOT NULL,
        correct_answers INTEGER NOT NULL DEFAULT 0,
        incorrect_answers INTEGER NOT NULL DEFAULT 0,
        skipped_questions INTEGER NOT NULL DEFAULT 0,
        time_taken INTEGER NOT NULL, -- in seconds
        answers TEXT, -- JSON string of user answers
        accuracy REAL NOT NULL DEFAULT 0.0,
        completion_rate REAL NOT NULL DEFAULT 0.0,
        started_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        completed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (quiz_id) REFERENCES quizzes (id) ON DELETE CASCADE
      )`,

      // User performance table - tracks overall performance metrics
      `CREATE TABLE IF NOT EXISTS user_performance (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id TEXT,
        subject TEXT,
        topic TEXT,
        total_quizzes INTEGER DEFAULT 0,
        total_questions INTEGER DEFAULT 0,
        correct_answers INTEGER DEFAULT 0,
        total_time_spent INTEGER DEFAULT 0, -- in seconds
        average_score REAL DEFAULT 0.0,
        average_accuracy REAL DEFAULT 0.0,
        best_score REAL DEFAULT 0.0,
        last_attempt_at DATETIME,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )`,

      // Quiz statistics table - detailed analytics
      `CREATE TABLE IF NOT EXISTS quiz_statistics (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        quiz_id TEXT NOT NULL,
        user_id TEXT,
        question_id TEXT,
        question_text TEXT,
        user_answer TEXT,
        correct_answer TEXT,
        is_correct BOOLEAN NOT NULL DEFAULT 0,
        time_spent INTEGER, -- time spent on this question in seconds
        difficulty_level TEXT,
        subject TEXT,
        topic TEXT,
        attempted_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (quiz_id) REFERENCES quizzes (id) ON DELETE CASCADE
      )`
    ];

    try {
      for (const tableQuery of tables) {
        await this.db.executeSql(tableQuery);
      }
      // Run migrations to add missing columns
      await this.runMigrations();
    } catch (error) {
      throw error;
    }
  }

  /**
   * Run database migrations to add missing columns
   */
  static async runMigrations() {
    try {
      const migrations = [
        // Add missing columns to quiz_attempts table
        `ALTER TABLE quiz_attempts ADD COLUMN quiz_title TEXT`,
        `ALTER TABLE quiz_attempts ADD COLUMN subject TEXT`,
        `ALTER TABLE quiz_attempts ADD COLUMN topic TEXT`,
        `ALTER TABLE quiz_attempts ADD COLUMN difficulty TEXT`,
        `ALTER TABLE quiz_attempts ADD COLUMN language TEXT`
      ];

      for (const migration of migrations) {
        try {
          await this.db.executeSql(migration);
        } catch (error) {
          // Ignore "duplicate column name" errors - column already exists
        }
      }
    } catch (error) {
      // Don't throw error for migrations - they might fail if columns already exist
    }
  }

  /**
   * Get database instance
   */
  static getDatabase() {
    if (!this.isInitialized) {
      throw new Error('Database not initialized. Call init() first.');
    }
    return this.db;
  }

  /**
   * Execute a SQL query with parameters
   */
  static async executeQuery(query, params = []) {
    try {
      const db = this.getDatabase();
      const [results] = await db.executeSql(query, params);
      return results;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Execute a transaction
   */
  static async executeTransaction(queries) {
    try {
      const db = this.getDatabase();
      return new Promise((resolve, reject) => {
        db.transaction((tx) => {
          queries.forEach(({ query, params = [] }) => {
            tx.executeSql(query, params);
          });
        }, reject, resolve);
      });
    } catch (error) {
      throw error;
    }
  }

  /**
   * Close database connection
   */
  static async close() {
    try {
      if (this.db) {
        await this.db.close();
        this.db = null;
        this.isInitialized = false;
      }
    } catch (error) {
      // Silent fail
    }
  }

  /**
   * Clear all data (for testing/reset purposes)
   */
  static async clearAllData() {
    try {
      const tables = ['quiz_statistics', 'user_performance', 'quiz_attempts', 'quizzes'];
      
      for (const table of tables) {
        await this.executeQuery(`DELETE FROM ${table}`);
      }
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get database info
   */
  static async getDatabaseInfo() {
    try {
      const db = this.getDatabase();
      const tables = await this.executeQuery(
        "SELECT name FROM sqlite_master WHERE type='table'"
      );
      
      const tableNames = [];
      for (let i = 0; i < tables.rows.length; i++) {
        tableNames.push(tables.rows.item(i).name);
      }
      
      return {
        isInitialized: this.isInitialized,
        tables: tableNames,
        version: '1.0.0'
      };
    } catch (error) {
      return null;
    }
  }
}

export default DatabaseService;
