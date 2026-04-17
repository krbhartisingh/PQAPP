import React from 'react';
import { TouchableOpacity, StyleSheet, View, Text } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { COLORS } from '../constants/theme';

/**
 * Floating Action Button (FAB) Component
 * A reusable circular button that floats over content
 * 
 * @param {string} icon - MaterialIcons icon name
 * @param {function} onPress - Function to call when pressed
 * @param {string} backgroundColor - Button background color (default: COLORS.primary)
 * @param {string} iconColor - Icon color (default: '#fff')
 * @param {number} size - Button size (default: 64)
 * @param {number} iconSize - Icon size (default: 28)
 * @param {number} bottom - Bottom position (default: 24)
 * @param {number} right - Right position (default: 24)
 * @param {number} left - Left position (optional)
 * @param {string} borderColor - Border color (optional)
 * @param {number} borderWidth - Border width (default: 0)
 * @param {boolean} glowing - Enable RGB glowing animation (default: false)
 * @param {string} label - Text label below button (optional)
 * @param {string} labelColor - Label text color (default: '#666')
 * @param {boolean} chip - Display as chip with icon and text in row (default: false)
 * @param {object} style - Additional custom styles
 */
const FloatingActionButton = ({
  icon = 'add',
  onPress,
  backgroundColor = COLORS.primary,
  iconColor = '#fff',
  size = 64,
  iconSize = 28,
  bottom = 24,
  right = 24,
  left,
  borderColor,
  borderWidth = 0,
  glowing = false,
  label,
  labelColor = '#666',
  chip = false,
  style = {},
}) => {
  return (
    <View
      style={[
        styles.fabContainer,
        chip ? styles.chipContainer : {},
        {
          width: chip ? 'auto' : size,
          bottom,
          ...(left !== undefined ? { left, right: undefined } : { right }),
        },
      ]}
    >
      <TouchableOpacity
        style={[
          chip ? styles.chipButton : styles.fabButton,
          {
            backgroundColor,
            ...(chip ? {
              borderRadius: 28,
              borderColor: borderColor || '#ff6b35',
              borderWidth: borderWidth || 0,
            } : {
              width: size,
              height: size,
              borderRadius: size / 2,
              borderColor: borderColor || '#ff6b35',
              borderWidth: borderWidth || 0,
            }),
            ...(glowing && styles.glowingShadow),
          },
          style,
        ]}
        onPress={onPress}
        activeOpacity={0.8}
        accessible={true}
        accessibilityRole="button"
        accessibilityLabel={`${icon} button`}
      >
        <Icon name={icon} size={chip ? 20 : iconSize} color={iconColor} />
        {chip && label && (
          <Text style={[styles.chipLabel, { color: labelColor }]}>
            {label}
          </Text>
        )}
      </TouchableOpacity>
      
      {!chip && label && (
        <Text style={[styles.label, { color: labelColor }]}>
          {label}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  fabContainer: {
    position: 'absolute',
    zIndex: 999,
    alignItems: 'center',
  },
  chipContainer: {
    alignItems: 'flex-end',
  },
  fabButton: {
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  chipButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    gap: 8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  glowingShadow: {
    shadowColor: '#ff6b35',
    shadowOpacity: 0.6,
    shadowRadius: 12,
    elevation: 12,
  },
  chipLabel: {
    fontSize: 14,
    fontWeight: '700',
  },
  label: {
    marginTop: 6,
    fontSize: 11,
    fontWeight: '700',
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
});

export default FloatingActionButton;

