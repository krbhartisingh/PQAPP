export class ValidationUtils {
  // Email validation
  static validateEmail(email) {
    if (!email) {
      return { field: 'email', message: 'Email is required' };
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return { field: 'email', message: 'Please enter a valid email address' };
    }
    
    return null;
  }

  // Password validation
  static validatePassword(password) {
    if (!password) {
      return { field: 'password', message: 'Password is required' };
    }
    
    if (password.length < 8) {
      return { field: 'password', message: 'Password must be at least 8 characters long' };
    }
    
    // Check for at least one uppercase letter
    if (!/[A-Z]/.test(password)) {
      return { field: 'password', message: 'Password must contain at least one uppercase letter' };
    }
    
    // Check for at least one lowercase letter
    if (!/[a-z]/.test(password)) {
      return { field: 'password', message: 'Password must contain at least one lowercase letter' };
    }
    
    // Check for at least one number
    if (!/\d/.test(password)) {
      return { field: 'password', message: 'Password must contain at least one number' };
    }
    
    return null;
  }

  // Confirm password validation
  static validateConfirmPassword(password, confirmPassword) {
    if (!confirmPassword) {
      return { field: 'confirmPassword', message: 'Please confirm your password' };
    }
    
    if (password !== confirmPassword) {
      return { field: 'confirmPassword', message: 'Passwords do not match' };
    }
    
    return null;
  }

  // Name validation
  static validateName(name) {
    if (!name) {
      return { field: 'name', message: 'Name is required' };
    }
    
    if (name.length < 2) {
      return { field: 'name', message: 'Name must be at least 2 characters long' };
    }
    
    if (name.length > 50) {
      return { field: 'name', message: 'Name must be less than 50 characters' };
    }
    
    // Check for invalid characters
    if (!/^[a-zA-Z\s'-]+$/.test(name)) {
      return { field: 'name', message: 'Name can only contain letters, spaces, hyphens, and apostrophes' };
    }
    
    return null;
  }

  // Phone validation
  static validatePhone(phone) {
    if (!phone || typeof phone !== 'string') {
      return {
        isValid: false,
        message: 'Phone number is required'
      };
    }

    // Remove all non-digit characters for validation
    const cleanPhone = phone.replace(/\D/g, '');
    
    // If phone starts with country code, validate accordingly
    if (phone.startsWith('+')) {
      // For international format with country code
      if (cleanPhone.length < 10 || cleanPhone.length > 15) {
        return {
          isValid: false,
          message: 'Invalid international phone number format'
        };
      }
      
      // For Indian numbers (+91XXXXXXXXXX)
      if (phone.startsWith('+91') && cleanPhone.length !== 12) {
        return {
          isValid: false,
          message: 'Indian phone number must be 10 digits after +91'
        };
      }
      
      return {
        isValid: true,
        message: 'Valid phone number'
      };
    }
    
    // For local format (assume Indian 10-digit numbers)
    if (cleanPhone.length !== 10) {
      return {
        isValid: false,
        message: 'Phone number must be exactly 10 digits'
      };
    }

    // Check that it starts with a valid digit (not 0 or 1)
    if (cleanPhone[0] === '0' || cleanPhone[0] === '1') {
      return {
        isValid: false,
        message: 'Phone number cannot start with 0 or 1'
      };
    }

    return {
      isValid: true,
      message: 'Valid phone number'
    };
  }

  // OTP validation
  static validateOTP(otp) {
    if (!otp) {
      return {
        isValid: false,
        message: 'Verification code is required'
      };
    }
    
    if (!/^\d{4}$/.test(otp)) {
      return {
        isValid: false,
        message: 'Verification code must be 4 digits'
      };
    }
    
    return {
      isValid: true,
      message: 'Valid verification code'
    };
  }

  // Form validation for login
  static validateLoginForm(email, password) {
    const errors = [];
    
    const emailError = this.validateEmail(email);
    if (emailError) errors.push(emailError);
    
    if (!password) {
      errors.push({ field: 'password', message: 'Password is required' });
    }
    
    return {
      isValid: errors.length === 0,
      errors
    };
  }

  // Form validation for registration
  static validateRegisterForm(name, email, phone, password, confirmPassword) {
    const errors = [];
    
    const nameError = this.validateName(name);
    if (nameError) errors.push(nameError);
    
    const emailError = this.validateEmail(email);
    if (emailError) errors.push(emailError);
    
    const phoneError = this.validatePhone(phone);
    if (phoneError) errors.push(phoneError);
    
    const passwordError = this.validatePassword(password);
    if (passwordError) errors.push(passwordError);
    
    const confirmPasswordError = this.validateConfirmPassword(password, confirmPassword);
    if (confirmPasswordError) errors.push(confirmPasswordError);
    
    return {
      isValid: errors.length === 0,
      errors
    };
  }

  // Utility functions
  static formatPhoneNumber(phone) {
    // Remove all non-digit characters
    const digitsOnly = phone.replace(/\D/g, '');
    
    // Format as (XXX) XXX-XXXX for US numbers
    if (digitsOnly.length === 10) {
      return `(${digitsOnly.slice(0, 3)}) ${digitsOnly.slice(3, 6)}-${digitsOnly.slice(6)}`;
    }
    
    // Format international numbers with country code
    if (digitsOnly.length > 10) {
      const countryCode = digitsOnly.slice(0, -10);
      const number = digitsOnly.slice(-10);
      return `+${countryCode} (${number.slice(0, 3)}) ${number.slice(3, 6)}-${number.slice(6)}`;
    }
    
    return phone;
  }

  static capitalizeWords(str) {
    return str.replace(/\w\S*/g, (txt) => 
      txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase()
    );
  }

  static isValidEmailDomain(email) {
    const domain = email.split('@')[1];
    if (!domain) return false;
    
    // List of common email domains (you can expand this)
    const commonDomains = [
      'gmail.com', 'yahoo.com', 'outlook.com', 'hotmail.com',
      'icloud.com', 'aol.com', 'protonmail.com', 'mail.com'
    ];
    
    return commonDomains.includes(domain.toLowerCase());
  }

  static getPasswordStrength(password) {
    let score = 0;
    
    // Length
    if (password.length >= 8) score++;
    if (password.length >= 12) score++;
    
    // Character types
    if (/[a-z]/.test(password)) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/\d/.test(password)) score++;
    if (/[^a-zA-Z\d]/.test(password)) score++;
    
    if (score <= 2) return 'weak';
    if (score <= 4) return 'medium';
    return 'strong';
  }

  static sanitizeInput(input) {
    return input.trim().replace(/[<>]/g, '');
  }
} 