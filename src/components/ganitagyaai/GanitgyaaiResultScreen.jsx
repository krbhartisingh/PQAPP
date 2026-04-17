import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useTranslation } from 'react-i18next';
import CustomAppBar from '../CustomAppBar';
import SolutionCard from './SolutionCard';
import { COLORS } from '../../constants/theme';

// Ganitgya AI Theme Colors
const GANITGYA_COLORS = {
  primary: '#ff6b35', // Orange
  primaryLight: '#fff4f0',
  primaryDark: '#e85a28',
};

const GanitgyaaiResultScreen = ({ route, navigation }) => {
  const { t } = useTranslation();
  const { solution, question } = route.params;
  const [copied, setCopied] = React.useState(false);

  const copyToClipboard = (text) => {
    const Clipboard = require('react-native').Clipboard;
    Clipboard.setString(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleNewProblem = () => {
    navigation.goBack();
  };

  return (
    <View style={styles.container}>
      <CustomAppBar
        title={t('ganitgya.stepByStepLogic')}
        onBackPress={() => navigation.goBack()}
        showBackButton={true}
        backgroundColor={GANITGYA_COLORS.primary}
      />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Question Display */}
        <View style={styles.questionCard}>
          <Text style={styles.questionLabel}>{t('ganitgya.yourProblem')}</Text>
          <Text style={styles.questionText}>{question}</Text>
        </View>

        {/* Solution Card */}
        <SolutionCard
          solution={solution}
          onCopy={copyToClipboard}
          copied={copied}
        />

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={styles.newProblemButton}
            onPress={handleNewProblem}
            activeOpacity={0.8}
          >
            <Icon name="add-circle-outline" size={20} color={GANITGYA_COLORS.primary} />
            <Text style={styles.newProblemButtonText}>
              {t('ganitgya.solveNewProblem')}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingVertical: 20,
    paddingBottom: 40,
  },
  questionCard: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginBottom: 20,
    padding: 20,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#e0e7ff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  questionLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: '#818cf8',
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    marginBottom: 12,
  },
  questionText: {
    fontSize: 16,
    color: '#1e293b',
    lineHeight: 24,
    fontWeight: '500',
  },
  actionButtons: {
    marginHorizontal: 16,
    marginTop: 20,
  },
  newProblemButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#fff',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: GANITGYA_COLORS.primary,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  newProblemButtonText: {
    color: GANITGYA_COLORS.primary,
    fontSize: 16,
    fontWeight: '700',
  },
});

export default GanitgyaaiResultScreen;

