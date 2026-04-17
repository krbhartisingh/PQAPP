import React from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  ScrollView, 
  StyleSheet 
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';

const ExtractedTextSection = ({ 
  extractedText, 
  selectedImage, 
  onClearAll 
}) => {
  if (!extractedText && !selectedImage) return null;

  return (
    <>
      {/* Extracted Text */}
      {extractedText && (
        <View style={styles.textContainer}>
          <Text style={styles.textLabel}>Extracted Text:</Text>
          <ScrollView style={styles.textScroll}>
            <Text style={styles.extractedText}>{extractedText}</Text>
          </ScrollView>
        </View>
      )}

      {/* Clear Button */}
      {(selectedImage || extractedText) && (
        <TouchableOpacity 
          style={styles.clearButton} 
          onPress={onClearAll}
          accessible={true}
          accessibilityRole="button"
          accessibilityLabel="Clear all selected images and extracted text"
        >
          <Icon name="clear" size={20} color="#f44336" />
          <Text style={styles.clearButtonText}>Clear All</Text>
        </TouchableOpacity>
      )}
    </>
  );
};

const styles = StyleSheet.create({
  textContainer: {
    marginVertical: 20,
  },
  textLabel: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 10,
  },
  textScroll: {
    maxHeight: 150,
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 15,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  extractedText: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
  },
  clearButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    marginTop: 20,
  },
  clearButtonText: {
    color: '#f44336',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
});

export default ExtractedTextSection; 