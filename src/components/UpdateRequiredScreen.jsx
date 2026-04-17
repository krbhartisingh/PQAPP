import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform, Linking, ScrollView } from 'react-native';
import { COLORS } from '../constants/theme';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const UpdateRequiredScreen = ({ 
  message, 
  storeUrl, 
  onUpdate,
  currentVersion = '',
  availableVersion = '',
  bugsFixed = '',
  improvements = ''
}) => {
  const handleUpdate = async () => {
    if (onUpdate) {
      await onUpdate();
    } else if (storeUrl) {
      // Fallback: open store URL directly
      try {
        const canOpen = await Linking.canOpenURL(storeUrl);
        if (canOpen) {
          await Linking.openURL(storeUrl);
        }
      } catch (error) {
        // Silent fail
      }
    }
  };

  // Handle bugs fixed and improvements (can be array or string for backward compatibility)
  const parseList = (data) => {
    if (!data) return [];
    if (Array.isArray(data)) {
      return data
        .filter(item => item && item.trim().length > 0)
        .map(item => {
          const trimmed = item.trim();
          return trimmed.startsWith('•') || trimmed.startsWith('-') ? trimmed : `• ${trimmed}`;
        });
    }
    // Backward compatibility: handle string format
    return data
      .split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0)
      .map(line => line.startsWith('•') || line.startsWith('-') ? line : `• ${line}`);
  };

  const bugsList = parseList(bugsFixed);
  const improvementsList = parseList(improvements);

  return (
    <ScrollView 
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.content}>
        <View style={styles.iconContainer}>
          <Icon name="update" size={80} color={COLORS.primary} />
        </View>
        <Text style={styles.title}>Update Required</Text>
        
        {/* Version Info */}
        {(currentVersion || availableVersion) && (
          <View style={styles.versionContainer}>
            {currentVersion && (
              <View style={styles.versionRow}>
                <Text style={styles.versionLabel}>Your App Version:</Text>
                <Text style={styles.versionValue}>{currentVersion}</Text>
              </View>
            )}
            {availableVersion && (
              <View style={styles.versionRow}>
                <Text style={styles.versionLabel}>Available Version:</Text>
                <Text style={styles.versionValue}>{availableVersion}</Text>
              </View>
            )}
          </View>
        )}

        <Text style={styles.message}>
          {message || 'A new version of the app is available. Please update to continue.'}
        </Text>

        {/* Bugs Fixed Section */}
        {bugsList.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Icon name="bug" size={20} color="#FF6B6B" />
              <Text style={styles.sectionTitle}>Bugs Fixed</Text>
            </View>
            {bugsList.map((bug, index) => (
              <Text key={index} style={styles.listItem}>{bug}</Text>
            ))}
          </View>
        )}

        {/* Improvements Section */}
        {improvementsList.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Icon name="rocket-launch" size={20} color="#4ECDC4" />
              <Text style={styles.sectionTitle}>Improvements</Text>
            </View>
            {improvementsList.map((improvement, index) => (
              <Text key={index} style={styles.listItem}>{improvement}</Text>
            ))}
          </View>
        )}

        <TouchableOpacity 
          style={styles.updateButton} 
          onPress={handleUpdate}
          activeOpacity={0.8}
        >
          <Icon name={Platform.OS === 'ios' ? 'apple' : 'google-play'} size={24} color="#FFFFFF" style={styles.buttonIcon} />
          <Text style={styles.updateButtonText}>
            Update from {Platform.OS === 'ios' ? 'App Store' : 'Play Store'}
          </Text>
        </TouchableOpacity>
        <Text style={styles.footerText}>
          Please update the app to access all features
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  content: {
    alignItems: 'center',
    maxWidth: 400,
    width: '100%',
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
  versionContainer: {
    width: '100%',
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#E8E8E8',
  },
  versionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  versionLabel: {
    fontSize: 14,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  versionValue: {
    fontSize: 16,
    color: COLORS.text,
    fontWeight: '700',
  },
  message: {
    fontSize: 16,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 24,
  },
  section: {
    width: '100%',
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E8E8E8',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
    marginLeft: 8,
  },
  listItem: {
    fontSize: 14,
    color: COLORS.textSecondary,
    lineHeight: 22,
    marginBottom: 8,
    paddingLeft: 4,
  },
  updateButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 200,
    marginTop: 8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  buttonIcon: {
    marginRight: 8,
  },
  updateButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
  footerText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 24,
    textAlign: 'center',
  },
});

export default UpdateRequiredScreen;

