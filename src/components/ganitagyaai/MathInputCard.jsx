import React, { useState } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  StyleSheet, 
  Image,
  ActivityIndicator 
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useTranslation } from 'react-i18next';
import { COLORS } from '../../constants/theme';

// Ganitgya AI Theme Colors
const GANITGYA_COLORS = {
  primary: '#ff6b35', // Orange
  primaryLight: '#fff4f0',
  primaryDark: '#e85a28',
};

const MathInputCard = ({ 
  mathText, 
  onMathTextChange, 
  imagePreview, 
  onImageSelect, 
  onImageRemove,
  onSolve,
  loading,
  loadingMessage
}) => {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState('scan');

  return (
    <View style={styles.container}>
      {/* Tab Header */}
      <View style={styles.tabHeader}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'scan' && styles.activeTab]}
          onPress={() => setActiveTab('scan')}
          activeOpacity={0.7}
        >
          <View style={[styles.iconCircle, activeTab === 'scan' && styles.iconCircleActive]}>
            <Icon name="camera-alt" size={18} color={activeTab === 'scan' ? GANITGYA_COLORS.primary : '#94a3b8'} />
          </View>
          <Text style={[styles.tabText, activeTab === 'scan' && styles.activeTabText]}>
            {t('ganitgya.scan')}
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.tab, activeTab === 'keyboard' && styles.activeTab]}
          onPress={() => setActiveTab('keyboard')}
          activeOpacity={0.7}
        >
          <View style={[styles.iconCircle, activeTab === 'keyboard' && styles.iconCircleActive]}>
            <Icon name="keyboard" size={18} color={activeTab === 'keyboard' ? GANITGYA_COLORS.primary : '#94a3b8'} />
          </View>
          <Text style={[styles.tabText, activeTab === 'keyboard' && styles.activeTabText]}>
            {t('ganitgya.keyboard')}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Input Content */}
      <View style={styles.content}>
        {activeTab === 'scan' ? (
          // Scan Tab Content
          <>
            {imagePreview ? (
              <View style={styles.imagePreviewContainer}>
                <Image 
                  source={{ uri: imagePreview }} 
                  style={styles.imagePreview}
                  resizeMode="contain"
                />
                <TouchableOpacity 
                  style={styles.removeImageButton}
                  onPress={onImageRemove}
                  activeOpacity={0.7}
                >
                  <Icon name="close" size={18} color="#ef4444" />
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity 
                style={styles.imagePlaceholder}
                onPress={onImageSelect}
                activeOpacity={0.7}
              >
                <Icon name="image" size={48} color="#cbd5e1" />
                <Text style={styles.placeholderMainText}>
                  {t('quiz.tapToSelectImage')}
                </Text>
                <Text style={styles.placeholderSubText}>
                  {t('quiz.cameraOrGallery')}
                </Text>
              </TouchableOpacity>
            )}
          </>
        ) : (
          // Keyboard Tab Content
          <>
            {/* Math Input */}
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                placeholder=""
                placeholderTextColor="#cbd5e1"
                value={mathText}
                onChangeText={onMathTextChange}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
              />
              {!mathText && (
                <View style={styles.placeholderHelper}>
                  <Text style={styles.placeholderMainText}>
                    {t('ganitgya.inputProblemHere')}
                  </Text>
                  <Text style={styles.placeholderSubText}>
                    {t('ganitgya.algebraCalculusGeometry')}
                  </Text>
                </View>
              )}
            </View>
          </>
        )}

        {/* Solve Button - Show when either image or text is present */}
        {(imagePreview || mathText) && (
          <TouchableOpacity
            style={[
              styles.solveButton, 
              (!mathText && !imagePreview) && styles.solveButtonDisabled
            ]}
            onPress={onSolve}
            disabled={loading || (!mathText && !imagePreview)}
            activeOpacity={0.9}
          >
            {loading ? (
              <>
                <ActivityIndicator color="#fff" size="small" />
                <Text style={styles.solveButtonText}>
                  {loadingMessage || t('ganitgya.processing')}
                </Text>
              </>
            ) : (
              <>
                <Icon name="psychology" size={20} color="#fff" />
                <Text style={styles.solveButtonText}>
                  {t('ganitgya.computeSolution')}
                </Text>
              </>
            )}
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderRadius: 32,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    shadowColor: GANITGYA_COLORS.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
    overflow: 'hidden',
    marginHorizontal: 16,
  },
  tabHeader: {
    flexDirection: 'row',
    backgroundColor: '#f8fafc',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    gap: 10,
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: GANITGYA_COLORS.primary,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#e2e8f0',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
  },
  iconCircleActive: {
    borderColor: GANITGYA_COLORS.primary,
    backgroundColor: GANITGYA_COLORS.primaryLight,
  },
  tabText: {
    fontSize: 13,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    color: '#94a3b8',
  },
  activeTabText: {
    color: GANITGYA_COLORS.primary,
  },
  content: {
    padding: 24,
  },
  imagePreviewContainer: {
    position: 'relative',
    height: 180,
    backgroundColor: '#f1f5f9',
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#e0e7ff',
    overflow: 'hidden',
    marginBottom: 20,
  },
  imagePreview: {
    width: '100%',
    height: '100%',
  },
  removeImageButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 12,
    padding: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  imagePlaceholder: {
    height: 180,
    backgroundColor: '#f1f5f9',
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#e0e7ff',
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  inputContainer: {
    backgroundColor: '#f8fafc',
    borderRadius: 24,
    borderWidth: 2,
    borderColor: 'transparent',
    minHeight: 140,
    padding: 20,
    justifyContent: 'center',
    marginBottom: 20,
  },
  input: {
    fontSize: 18,
    color: '#1e293b',
    fontWeight: '500',
    minHeight: 100,
  },
  placeholderHelper: {
    position: 'absolute',
    alignSelf: 'center',
    alignItems: 'center',
    opacity: 0.3,
    pointerEvents: 'none',
  },
  placeholderMainText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#64748b',
    marginBottom: 8,
  },
  placeholderSubText: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    color: '#94a3b8',
  },
  solveButton: {
    backgroundColor: GANITGYA_COLORS.primary,
    borderRadius: 28,
    paddingVertical: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    shadowColor: GANITGYA_COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  solveButtonDisabled: {
    backgroundColor: '#e2e8f0',
    shadowOpacity: 0,
    elevation: 0,
  },
  solveButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 1.5,
  },
});

export default MathInputCard;

