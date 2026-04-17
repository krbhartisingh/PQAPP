import { AuthService } from '../services/AuthService';
import { AsyncStorageService } from '../services/AsyncStorageService';

export class AuthHelpers {
  /**
   * Check if user session is valid and refresh if needed
   */
  static async validateSession() {
    try {
      const user = await AsyncStorageService.getUser();
      const token = await AsyncStorageService.getToken();

      if (!user || !token) {
        return { isValid: false, user: null };
      }

      // In a real implementation, you might want to validate the token with the server
      // For now, we'll assume the token is valid if it exists
      return { isValid: true, user };
    } catch (error) {return { isValid: false, user: null };
    }
  }

  /**
   * Attempt to refresh the user session
   */
  static async refreshSession() {
    try {
      const response = await AuthService.refreshToken();
      return response.success;
    } catch (error) {return false;
    }
  }

  /**
   * Check if user needs to verify email/phone
   */
  static async getVerificationStatus() {
    try {
      const user = await AsyncStorageService.getUser();
      
      if (!user) {
        return { needsEmailVerification: false, needsPhoneVerification: false };
      }

      return {
        needsEmailVerification: !user.isEmailVerified,
        needsPhoneVerification: !user.isPhoneVerified && !!user.phone,
      };
    } catch (error) {return { needsEmailVerification: false, needsPhoneVerification: false };
    }
  }

  /**
   * Get user initials for avatar placeholder
   */
  static getUserInitials(name) {
    return name
      .split(' ')
      .map(word => word.charAt(0).toUpperCase())
      .slice(0, 2)
      .join('');
  }

  /**
   * Format user display name
   */
  static formatDisplayName(user) {
    if (user.name) {
      return user.name;
    }
    
    // Fallback to email local part
    return user.email.split('@')[0];
  }

  /**
   * Check if user has completed profile setup
   */
  static isProfileComplete(user) {
    return !!(
      user.name &&
      user.email &&
      user.isEmailVerified
    );
  }

  /**
   * Get user's primary contact method
   */
  static getPrimaryContact(user) {
    if (user.phone && user.isPhoneVerified) {
      return { type: 'phone', value: user.phone };
    }
    return { type: 'email', value: user.email };
  }

  /**
   * Check if a feature requires authentication
   */
  static async requiresAuth(feature) {
    const protectedFeatures = [
      'create_quiz',
      'save_quiz',
      'view_history',
      'performance_analytics',
      'profile_settings',
    ];

    if (!protectedFeatures.includes(feature)) {
      return false;
    }

    const isAuthenticated = await AuthService.isAuthenticated();
    return !isAuthenticated;
  }

  /**
   * Generate a secure password suggestion
   */
  static generatePasswordSuggestion() {
    const lowercase = 'abcdefghijklmnopqrstuvwxyz';
    const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const numbers = '0123456789';
    const symbols = '!@#$%^&*';
    
    let password = '';
    
    // Ensure at least one of each type
    password += lowercase.charAt(Math.floor(Math.random() * lowercase.length));
    password += uppercase.charAt(Math.floor(Math.random() * uppercase.length));
    password += numbers.charAt(Math.floor(Math.random() * numbers.length));
    password += symbols.charAt(Math.floor(Math.random() * symbols.length));
    
    // Fill the rest randomly
    const allChars = lowercase + uppercase + numbers + symbols;
    for (let i = 4; i < 12; i++) {
      password += allChars.charAt(Math.floor(Math.random() * allChars.length));
    }
    
    // Shuffle the password
    return password.split('').sort(() => 0.5 - Math.random()).join('');
  }

  /**
   * Get time-based greeting
   */
  static getTimeBasedGreeting(name) {
    const hour = new Date().getHours();
    let greeting = '';
    
    if (hour < 12) {
      greeting = 'Good morning';
    } else if (hour < 17) {
      greeting = 'Good afternoon';
    } else {
      greeting = 'Good evening';
    }
    
    return name ? `${greeting}, ${name.split(' ')[0]}!` : `${greeting}!`;
  }

  /**
   * Check if it's a new user (registered within last 7 days)
   */
  static isNewUser(user) {
    const createdAt = new Date(user.createdAt);
    const now = new Date();
    const daysDiff = Math.floor((now.getTime() - createdAt.getTime()) / (1000 * 60 * 60 * 24));
    return daysDiff <= 7;
  }

  /**
   * Get account age in days
   */
  static getAccountAge(user) {
    const createdAt = new Date(user.createdAt);
    const now = new Date();
    return Math.floor((now.getTime() - createdAt.getTime()) / (1000 * 60 * 60 * 24));
  }

  /**
   * Format last login time
   */
  static formatLastLogin(lastLoginAt) {
    if (!lastLoginAt) {
      return 'Never';
    }
    
    const lastLogin = new Date(lastLoginAt);
    const now = new Date();
    const diffMs = now.getTime() - lastLogin.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMinutes = Math.floor(diffMs / (1000 * 60));
    
    if (diffDays > 0) {
      return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    } else if (diffHours > 0) {
      return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    } else if (diffMinutes > 0) {
      return `${diffMinutes} minute${diffMinutes > 1 ? 's' : ''} ago`;
    } else {
      return 'Just now';
    }
  }

  /**
   * Clean up expired sessions and data
   */
  static async cleanupExpiredData() {
    try {
      // This would typically involve checking token expiration
      // For now, we'll just ensure the user session is valid
      const { isValid } = await this.validateSession();
      
      if (!isValid) {
        await AsyncStorageService.clearAllAuthData();
      }
    } catch (error) {}
  }
} 