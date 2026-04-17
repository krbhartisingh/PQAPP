import React from 'react';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';

const ProcessingOverlay = ({ isProcessing, processingStep }) => {
  if (!isProcessing) return null;

  return (
    <View style={styles.processingContainer}>
      <ActivityIndicator size="large" color="#2196F3" />
      <Text style={styles.processingText}>{processingStep}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  processingContainer: {
    alignItems: 'center',
    marginVertical: 20,
  },
  processingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
});

export default ProcessingOverlay; 