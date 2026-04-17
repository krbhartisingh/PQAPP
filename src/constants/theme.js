// Theme Constants

export const COLORS = {
  // Primary colors
  primary: '#1800ad',
  primaryDark: '#1800ad',
  primaryLight: '#1800ad05',
  
  // Secondary colors
  secondary: '#4CAF50',
  secondaryDark: '#388E3C',
  secondaryLight: '#C8E6C9',
  
  // Status colors
  success: '#4CAF50',
  error: '#f44336',
  warning: '#FF9800',
  info: '#2196F3',
  
  // Text colors
  textPrimary: '#333333',
  textSecondary: '#666666',
  textLight: '#888888',
  textWhite: '#FFFFFF',
  
  // Background colors
  background: '#f5f5f5',
  backgroundLight: '#FAFAFA',
  backgroundDark: '#E0E0E0',
  surface: '#FFFFFF',
  
  // Border colors
  border: '#E0E0E0',
  borderLight: '#F0F0F0',
  borderDark: '#CCCCCC',
  
  // Shadow colors
  shadow: 'rgba(0, 0, 0, 0.1)',
  shadowDark: 'rgba(0, 0, 0, 0.2)',
};

export const SIZES = {
  // Font sizes
  fontTiny: 12,
  fontSmall: 14,
  fontMedium: 16,
  fontLarge: 18,
  fontXLarge: 20,
  fontXXLarge: 24,
  fontHuge: 28,
  
  // Spacing
  spacingTiny: 4,
  spacingSmall: 8,
  spacingMedium: 12,
  spacingLarge: 16,
  spacingXLarge: 20,
  spacingXXLarge: 24,
  spacingHuge: 32,
  
  // Border radius
  radiusSmall: 4,
  radiusMedium: 8,
  radiusLarge: 12,
  radiusXLarge: 16,
  radiusRound: 50,
  
  // Border width
  borderThin: 1,
  borderMedium: 2,
  borderThick: 3,
  
  // Icon sizes
  iconSmall: 16,
  iconMedium: 20,
  iconLarge: 24,
  iconXLarge: 32,
  iconHuge: 48,
};

export const FONTS = {
  regular: 'System',
  medium: 'System',
  semiBold: 'System',
  bold: 'System',
};

export const SHADOWS = {
  light: {
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  medium: {
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  heavy: {
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
};

export const THEME = {
  colors: COLORS,
  sizes: SIZES,
  fonts: FONTS,
  shadows: SHADOWS,
}; 