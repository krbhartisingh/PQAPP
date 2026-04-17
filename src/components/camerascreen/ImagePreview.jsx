import React from 'react';
import { View, Image, TouchableOpacity, Text, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useTranslation } from 'react-i18next';

const ImagePreview = ({ 
  selectedImage, 
  onSelectImage, 
  isProcessing 
}) => {
  const { t } = useTranslation();
  return (
    <View style={styles.imageArea}>
      {selectedImage ? (
        <View style={styles.imageContainer}>
          <Image source={{ uri: selectedImage.uri }} style={styles.selectedImage} />
          <TouchableOpacity 
            style={styles.changeImageButton} 
            onPress={onSelectImage}
            disabled={Boolean(isProcessing)}
            accessible={true}
            accessibilityRole="button"
            accessibilityLabel="Change image"
            accessibilityState={{ disabled: Boolean(isProcessing) }}
          >
            <Icon name="edit" size={16} color="#fff" />
          </TouchableOpacity>
        </View>
      ) : (
        <TouchableOpacity 
          style={styles.imagePlaceholder} 
          onPress={onSelectImage}
          disabled={Boolean(isProcessing)}
          accessible={true}
          accessibilityRole="button"
          accessibilityLabel="Select image from camera or gallery"
          accessibilityState={{ disabled: Boolean(isProcessing) }}
        >
          <Icon name="image" size={48} color="#ccc" />
          <Text style={styles.placeholderText}>{t('quiz.tapToSelectImage')}</Text>
          <Text style={styles.placeholderSubtext}>{t('quiz.cameraOrGallery')}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  imageArea: {
    // Main container for image area
  },
  imageContainer: {
    position: 'relative',
    alignItems: 'center',
  },
  selectedImage: {
    width: '100%',
    height: 200,
    borderRadius: 12,
    resizeMode: 'cover',
  },
  imagePlaceholder: {
    width: '100%',
    height: 200,
    borderRadius: 12,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#ccc',
    backgroundColor: '#fafafa',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
  },
  placeholderText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
    marginTop: 12,
  },
  placeholderSubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: 4,
  },
  changeImageButton: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    borderRadius: 20,
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default ImagePreview; 