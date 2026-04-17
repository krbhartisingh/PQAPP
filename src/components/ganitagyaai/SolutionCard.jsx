import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useTranslation } from 'react-i18next';
import { COLORS } from '../../constants/theme';
import LatexRenderer from './LatexRenderer';

// Ganitgya AI Theme Colors
const GANITGYA_COLORS = {
  primary: '#ff6b35', // Orange
  primaryLight: '#fff4f0',
  primaryDark: '#e85a28',
};

const SolutionCard = ({ solution, onCopy, copied }) => {
  const { t } = useTranslation();

  if (solution?.error) {
    return (
      <View style={styles.errorContainer}>
        <Icon name="error-outline" size={32} color="#ef4444" />
        <Text style={styles.errorText}>{solution.error}</Text>
      </View>
    );
  }

  if (!solution) return null;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Icon name="lightbulb" size={16} color="#fff" />
          <Text style={styles.headerTitle}>{t('ganitgya.stepByStepLogic')}</Text>
        </View>
        <TouchableOpacity 
          style={styles.copyButton}
          onPress={() => onCopy(solution.answer)}
          activeOpacity={0.8}
        >
          <Icon 
            name={copied ? "check" : "content-copy"} 
            size={12} 
            color={GANITGYA_COLORS.primary} 
          />
          <Text style={styles.copyButtonText}>
            {t(copied ? 'common.copied' : 'ganitgya.copyOutput')}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Final Answer */}
        <View style={styles.answerSection}>
          <Text style={styles.answerLabel}>{t('ganitgya.finalResult')}</Text>
          <View style={styles.answerBox}>
            <LatexRenderer 
              content={solution.answer} 
              fontSize={24}
              color="#1e1b4b"
            />
          </View>
        </View>

        {/* Steps */}
        <View style={styles.stepsContainer}>
          {solution.steps?.map((step, index) => (
            <View key={index} style={styles.stepItem}>
              <View style={styles.stepIndicator}>
                <View style={styles.stepDot} />
                {index < solution.steps.length - 1 && (
                  <View style={styles.stepLine} />
                )}
              </View>
              <View style={styles.stepContent}>
                <Text style={styles.stepTitle}>
                  {t('ganitgya.step')} {index + 1}: {step.title}
                </Text>
                <View style={styles.stepBox}>
                  <LatexRenderer 
                    content={step.content} 
                    fontSize={14}
                    color="#475569"
                  />
                </View>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderRadius: 32,
    borderWidth: 1,
    borderColor: '#ffd4c0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 1,
    overflow: 'hidden',
    marginHorizontal: 16,
    marginBottom: 20,
  },
  header: {
    backgroundColor: GANITGYA_COLORS.primary,
    paddingHorizontal: 24,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerTitle: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 1.5,
  },
  copyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#fff',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  copyButtonText: {
    color: GANITGYA_COLORS.primary,
    fontSize: 9,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 1.2,
  },
  content: {
    padding: 24,
  },
  answerSection: {
    alignItems: 'center',
    backgroundColor: GANITGYA_COLORS.primaryLight,
    paddingVertical: 32,
    paddingHorizontal: 24,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#ffd4c0',
    marginBottom: 32,
  },
  answerLabel: {
    fontSize: 9,
    fontWeight: '800',
    color: GANITGYA_COLORS.primaryDark,
    textTransform: 'uppercase',
    letterSpacing: 2,
    marginBottom: 16,
  },
  answerBox: {
    paddingHorizontal: 20,
    width: '100%',
    maxWidth: '100%',
  },
  answerText: {
    fontSize: 28,
    fontWeight: '600',
    color: '#1e1b4b',
    textAlign: 'center',
  },
  stepsContainer: {
    marginTop: 8,
  },
  stepItem: {
    flexDirection: 'row',
    marginBottom: 24,
  },
  stepIndicator: {
    alignItems: 'center',
    marginRight: 16,
    paddingTop: 4,
  },
  stepDot: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#fff',
    borderWidth: 4,
    borderColor: GANITGYA_COLORS.primary,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
    zIndex: 1,
  },
  stepLine: {
    position: 'absolute',
    top: 18,
    bottom: -24,
    width: 2,
    backgroundColor: '#ffd4c0',
  },
  stepContent: {
    flex: 1,
  },
  stepTitle: {
    fontSize: 10,
    fontWeight: '800',
    color: '#64748b',
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    marginBottom: 12,
  },
  stepBox: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
    width: '100%',
    maxWidth: '100%',
    overflow: 'hidden',
  },
  stepText: {
    fontSize: 14,
    color: '#475569',
    lineHeight: 22,
  },
  errorContainer: {
    backgroundColor: '#fef2f2',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#fecaca',
    padding: 24,
    alignItems: 'center',
    marginHorizontal: 16,
    marginBottom: 20,
  },
  errorText: {
    color: '#ef4444',
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
    marginTop: 12,
  },
});

export default SolutionCard;

