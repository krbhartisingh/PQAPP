import React from 'react';
import { View, Text, TouchableOpacity, Image, StyleSheet } from 'react-native';
import { COLORS, SIZES, FONTS } from '../constants/theme';

const NotificationCard = ({ 
  notification, 
  onPress, 
  onMarkAsRead,
  style 
}) => {
  const { title, body, type, image, sentAt, isRead, sentBy } = notification;

  // Format date
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = (now - date) / (1000 * 60 * 60);
    
    if (diffInHours < 1) {
      return 'Just now';
    } else if (diffInHours < 24) {
      return `${Math.floor(diffInHours)}h ago`;
    } else if (diffInHours < 168) { // 7 days
      return `${Math.floor(diffInHours / 24)}d ago`;
    } else {
      return date.toLocaleDateString();
    }
  };

  // Get notification type color
  const getTypeColor = (type) => {
    switch (type) {
      case 'success': return COLORS.success;
      case 'warning': return COLORS.warning;
      case 'error': return COLORS.error;
      default: return COLORS.primary;
    }
  };

  // Get notification type icon
  const getTypeIcon = (type) => {
    switch (type) {
      case 'success': return '✅';
      case 'warning': return '⚠️';
      case 'error': return '❌';
      default: return 'ℹ️';
    }
  };

  const handlePress = () => {
    if (onPress) {
      onPress(notification);
    }
    if (!isRead && onMarkAsRead) {
      onMarkAsRead(notification._id);
    }
  };

  return (
    <TouchableOpacity
      style={[
        styles.container,
        !isRead && styles.unreadContainer,
        style
      ]}
      onPress={handlePress}
      activeOpacity={0.7}
    >
      <View style={styles.content}>
        <View style={styles.header}>
          <View style={styles.typeIndicator}>
            <Text style={styles.typeIcon}>{getTypeIcon(type)}</Text>
          </View>
          
          <View style={styles.textContent}>
            <Text style={[
              styles.title,
              !isRead && styles.unreadTitle
            ]} numberOfLines={2}>
              {title}
            </Text>
            <Text style={styles.body} numberOfLines={3}>
              {body}
            </Text>
          </View>
          
          <View style={styles.meta}>
            <Text style={styles.time}>
              {formatDate(sentAt)}
            </Text>
            {!isRead && (
              <View style={styles.unreadDot} />
            )}
          </View>
        </View>
        
        {image && (
          <Image
            source={{ uri: image }}
            style={styles.image}
            resizeMode="cover"
          />
        )}
        
        {sentBy && (
          <View style={styles.senderInfo}>
            <Text style={styles.senderText}>
              From: {sentBy.name}
            </Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    marginBottom: SIZES.base,
    padding: SIZES.padding,
    shadowColor: COLORS.black,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  unreadContainer: {
    borderLeftWidth: 4,
    borderLeftColor: COLORS.primary,
  },
  content: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  typeIndicator: {
    marginRight: 12,
    marginTop: 2,
  },
  typeIcon: {
    fontSize: 20,
  },
  textContent: {
    flex: 1,
    marginRight: 12,
  },
  title: {
    fontSize: 16,
    fontFamily: FONTS.medium,
    color: COLORS.text,
    marginBottom: 4,
    lineHeight: 22,
  },
  unreadTitle: {
    fontFamily: FONTS.bold,
  },
  body: {
    fontSize: 14,
    fontFamily: FONTS.regular,
    color: COLORS.gray,
    lineHeight: 20,
  },
  meta: {
    alignItems: 'flex-end',
  },
  time: {
    fontSize: 12,
    fontFamily: FONTS.regular,
    color: COLORS.gray,
    marginBottom: 4,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.primary,
  },
  image: {
    width: '100%',
    height: 120,
    borderRadius: 8,
    marginTop: 12,
  },
  senderInfo: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.lightGray,
  },
  senderText: {
    fontSize: 12,
    fontFamily: FONTS.regular,
    color: COLORS.gray,
    fontStyle: 'italic',
  },
});

export default NotificationCard;
