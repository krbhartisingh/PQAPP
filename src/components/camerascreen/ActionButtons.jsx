import React from 'react';
import { View, TouchableOpacity, Text, Animated, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useTranslation } from 'react-i18next';
import { COLORS } from '../../constants/theme';

const ActionButtons = ({ 
  selectedImage,
  isProcessing,
  onQuickGeneration,
  onGenerateFromSelected,
  animations
}) => {
  const { t } = useTranslation();
  const {
    blueButtonOpacity,
    blueButtonScale,
    greenButtonOpacity,
    greenButtonScale,
    dividerOpacity,
    dividerHeight,
    buttonContainerHeight,
  } = animations;

  return (
    <>
      {/* OR Divider */}
      <Animated.View 
        style={[
          styles.dividerContainer,
          {
            opacity: dividerOpacity,
            height: dividerHeight,
            overflow: 'hidden',
          }
        ]}
      >
        <View style={styles.dividerLine} />
        <Text style={styles.dividerText}>{t('common.or')}</Text>
        <View style={styles.dividerLine} />
      </Animated.View>

      {/* Button Container - Both buttons in same position */}
      <Animated.View 
        style={[
          styles.buttonContainer,
          {
            height: buttonContainerHeight,
            overflow: 'hidden',
          }
        ]}
      >
        {/* Blue Button - Take Photo & Generate Quiz */}
        <Animated.View 
          style={[
            styles.absoluteButton,
            {
              opacity: blueButtonOpacity,
              transform: [{ scale: blueButtonScale }],
            }
          ]}
          pointerEvents={selectedImage || isProcessing ? 'none' : 'auto'}
        >
          <TouchableOpacity
            style={[styles.button, styles.primaryButton, styles.mainButton]}
            onPress={onQuickGeneration}
            disabled={Boolean(isProcessing || selectedImage)}
            accessible={true}
            accessibilityRole="button"
            accessibilityState={{ disabled: Boolean(isProcessing || selectedImage) }}
          >
            <Icon name="camera-alt" size={24} color="#fff" />
            <Text style={styles.buttonText}>{t('quiz.takePhotoGenerateQuiz')}</Text>
          </TouchableOpacity>
        </Animated.View>

        {/* Green Button - Generate Quiz from Selected Image */}
        <Animated.View 
          style={[
            styles.absoluteButton,
            {
              opacity: greenButtonOpacity,
              transform: [{ scale: greenButtonScale }],
            }
          ]}
          pointerEvents={selectedImage && !isProcessing ? 'auto' : 'none'}
        >
          <TouchableOpacity
            style={[styles.button, styles.secondaryButton, styles.generateButton]}
            onPress={onGenerateFromSelected}
            disabled={Boolean(isProcessing || !selectedImage)}
            accessible={true}
            accessibilityRole="button"
            accessibilityState={{ disabled: Boolean(isProcessing || !selectedImage) }}
          >
            <Icon name="auto-awesome" size={20} color="#fff" />
            <Text style={styles.buttonText}>{t('quiz.generateQuizFromImage')}</Text>
          </TouchableOpacity>
        </Animated.View>
      </Animated.View>
    </>
  );
};

const styles = StyleSheet.create({
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 0,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#ddd',
  },
  dividerText: {
    marginHorizontal: 5,
    fontSize: 14,
    color: '#999',
    fontWeight: '600',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
    position: 'relative',
    paddingHorizontal: 0,
  },
  absoluteButton: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    width: '100%',
    height: '100%',
  },
  button: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: 8,
    marginHorizontal: 0,
    minHeight: 60,
  },
  primaryButton: {
    backgroundColor: COLORS.primary,
  },
  secondaryButton: {
    backgroundColor: '#4CAF50',
  },
  mainButton: {
    paddingVertical: 20,
    paddingHorizontal: 20,
    marginHorizontal: 0,
    marginTop: 10,
    marginBottom: 10,
    minHeight: 70,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  generateButton: {
    paddingVertical: 20,
    paddingHorizontal: 20,
    marginHorizontal: 0,
    marginTop: 10,
    marginBottom: 30,
    minHeight: 70,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
    textAlign: 'center',
    flexShrink: 1,
  },
});

export default ActionButtons; 