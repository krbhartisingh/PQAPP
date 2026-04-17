import DatabaseService from './DatabaseService';

class DatabaseInitService {
  static isInitialized = false;

  /**
   * Initialize database on app start
   */
  static async initializeDatabase() {
    try {
      if (this.isInitialized) {        return { success: true, message: 'Database already initialized' };
      }      // Initialize database with better error handling
      await DatabaseService.init();
      
      // Check if database is in fallback mode
      if (DatabaseService.fallbackMode) {        this.isInitialized = true;
        return {
          success: true,
          message: 'Database initialized in fallback mode',
          fallback: true
        };
      }
      
      // Verify database is working
      const dbInfo = await DatabaseService.getDatabaseInfo();      this.isInitialized = true;      return {
        success: true,
        message: 'Database initialized successfully',
        info: dbInfo
      };
    } catch (error) {      // Even if initialization fails, mark as initialized to prevent infinite loading
      this.isInitialized = true;      return {
        success: false,
        error: error.message,
        message: 'Failed to initialize database'
      };
    }
  }

  /**
   * Reset database (for testing/development)
   */
  static async resetDatabase() {
    try {      await DatabaseService.clearAllData();
      this.isInitialized = false;
      
      return {
        success: true,
        message: 'Database reset successfully'
      };
    } catch (error) {      return {
        success: false,
        error: error.message,
        message: 'Failed to reset database'
      };
    }
  }

  /**
   * Check if database is ready
   */
  static isDatabaseReady() {
    return this.isInitialized;
  }
}

export default DatabaseInitService;
