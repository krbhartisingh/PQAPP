import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, SIZES, FONTS } from '../constants/theme';

const NotificationBadge = ({ count, size = 'small', style }) => {
  if (!count || count === 0) return null;

  const badgeSize = size === 'large' ? 24 : 18;
  const textSize = size === 'large' ? 12 : 10;

  return (
    <View style={[
      styles.badge,
      {
        width: badgeSize,
        height: badgeSize,
        borderRadius: badgeSize / 2,
      },
      style
    ]}>
      <Text style={[
        styles.badgeText,
        {
          fontSize: textSize,
        }
      ]}>
        {count > 99 ? '99+' : count.toString()}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    backgroundColor: COLORS.error,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'absolute',
    top: 8,
    right: 8,
    minWidth: 18,
    paddingHorizontal: 4,
  },
  badgeText: {
    color: '#FFFFFF',
    fontFamily: FONTS.bold,
    textAlign: 'center',
  },
});

export default NotificationBadge;
