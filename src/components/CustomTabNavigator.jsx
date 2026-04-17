import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
  Animated,
  Dimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { COLORS } from '../constants/theme';

const { width } = Dimensions.get('window');

const CustomTabNavigator = ({ 
  tabs,
  activeTab,
  onTabPress,
  backgroundColor = '#fff',
  activeColor = COLORS.primary,
  inactiveColor = '#666',
  showLabels = true,
  showBadge = true
}) => {
  const insets = useSafeAreaInsets();
  const [indicatorPosition] = useState(new Animated.Value(0));

  const tabWidth = width / tabs.length;

  const animateIndicator = (index) => {
    Animated.spring(indicatorPosition, {
      toValue: index * tabWidth,
      useNativeDriver: true,
      tension: 100,
      friction: 8,
    }).start();
  };

  const handleTabPress = (tab, index) => {
    animateIndicator(index);
    onTabPress(tab, index);
  };

  return (
    <View style={[styles.container, { backgroundColor, paddingBottom: insets.bottom }]}>
      {/* Tab Indicator */}
      <Animated.View
        style={[
          styles.indicator,
          {
            width: tabWidth,
            backgroundColor: activeColor,
            transform: [{ translateX: indicatorPosition }],
          },
        ]}
      />
      
      {/* Tab Buttons */}
      <View style={styles.tabsContainer}>
        {tabs.map((tab, index) => {
          const isActive = activeTab === tab.name;
          
          return (
            <TouchableOpacity
              key={tab.name}
              style={[styles.tab, { width: tabWidth }]}
              onPress={() => handleTabPress(tab, index)}
              activeOpacity={0.7}
            >
              <View style={styles.tabContent}>
                <View style={styles.iconContainer}>
                  {tab.isEmoji ? (
                    <Text style={[styles.emojiIcon, { fontSize: isActive ? 26 : 24 }]}>
                      {tab.icon}
                    </Text>
                  ) : (
                    <Icon
                      name={tab.icon}
                      size={isActive ? 26 : 24}
                      color={isActive ? activeColor : inactiveColor}
                    />
                  )}
                  {showBadge && tab.badge && (
                    <View style={styles.badge}>
                      <Text style={styles.badgeText}>{tab.badge}</Text>
                    </View>
                  )}
                </View>
                
                {showLabels && (
                  <Text
                    style={[
                      styles.tabLabel,
                      {
                        color: isActive ? activeColor : inactiveColor,
                        fontWeight: isActive ? 'bold' : '500',
                        fontSize: isActive ? 12 : 11,
                      },
                    ]}
                  >
                    {tab.label}
                  </Text>
                )}
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  indicator: {
    height: 6,
    borderBottomLeftRadius: 50,
    borderBottomRightRadius: 50,
    position: 'absolute',
    top: 0,
    left: 0,
  },
  tabsContainer: {
    flexDirection: 'row',
    paddingVertical: 8,
  },
  tab: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
  },
  tabContent: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconContainer: {
    position: 'relative',
    marginBottom: 4,
  },
  badge: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: COLORS.primary,
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },
  badgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  tabLabel: {
    fontSize: 11,
    textAlign: 'center',
  },
  emojiIcon: {
    textAlign: 'center',
  },
});

export default CustomTabNavigator; 