import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { COLORS } from '../constants/theme';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useAppStatus } from '../context/AppStatusContext';

const MaintenanceScreen = ({ message }) => {
  const { refreshStatus, isLoading } = useAppStatus();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refreshStatus();
    setIsRefreshing(false);
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <View style={styles.iconContainer}>
          <Icon name="cog-outline" size={80} color={COLORS.primary} />
        </View>
        <Text style={styles.title}>Under Maintenance</Text>
        <Text style={styles.message}>
          {message || 'The app is currently under maintenance. Please try again later.'}
        </Text>
        <TouchableOpacity 
          style={[styles.refreshButton, (isLoading || isRefreshing) && styles.refreshButtonDisabled]} 
          onPress={handleRefresh}
          disabled={isLoading || isRefreshing}
          activeOpacity={0.8}
        >
          <Icon 
            name={isLoading || isRefreshing ? "refresh" : "refresh"} 
            size={20} 
            color="#FFFFFF" 
            style={[(isLoading || isRefreshing) && styles.rotatingIcon]} 
          />
          <Text style={styles.refreshButtonText}>
            {isLoading || isRefreshing ? 'Checking...' : 'Check Again'}
          </Text>
        </TouchableOpacity>
        <Text style={styles.footerText}>We'll be back soon!</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  content: {
    alignItems: 'center',
    maxWidth: 400,
  },
  iconContainer: {
    marginBottom: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.text,
    marginTop: 20,
    marginBottom: 16,
    textAlign: 'center',
  },
  message: {
    fontSize: 16,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 24,
  },
  refreshButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
    marginBottom: 8,
    minWidth: 150,
  },
  refreshButtonDisabled: {
    opacity: 0.6,
  },
  rotatingIcon: {
    transform: [{ rotate: '180deg' }],
  },
  refreshButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  footerText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 16,
    fontStyle: 'italic',
  },
});

export default MaintenanceScreen;

