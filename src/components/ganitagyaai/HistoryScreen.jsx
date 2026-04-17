import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { COLORS } from '../../constants/theme';

// Ganitgya AI Theme Colors
const GANITGYA_COLORS = {
  primary: '#ff6b35', // Orange
  primaryLight: '#fff4f0',
  primaryDark: '#e85a28',
};

const HistoryScreen = ({ history, onClearHistory, navigation }) => {
  const { t } = useTranslation();

  const handleClearHistory = () => {
    Alert.alert(
      t('ganitgya.clearHistory'),
      t('ganitgya.clearHistoryConfirm'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        { 
          text: t('common.clear'), 
          onPress: onClearHistory,
          style: 'destructive' 
        },
      ]
    );
  };

  const formatDate = (date) => {
    const d = new Date(date);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (d.toDateString() === today.toDateString()) {
      return t('common.today');
    } else if (d.toDateString() === yesterday.toDateString()) {
      return t('common.yesterday');
    } else {
      return d.toLocaleDateString();
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Icon name="history" size={24} color={GANITGYA_COLORS.primary} />
          <Text style={styles.headerTitle}>{t('ganitgya.computationLog')}</Text>
        </View>
        {history.length > 0 && (
          <TouchableOpacity onPress={handleClearHistory} style={styles.clearButton}>
            <Icon name="delete-outline" size={20} color="#ef4444" />
            <Text style={styles.clearButtonText}>{t('common.clear')}</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* History List */}
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {history.length === 0 ? (
          <View style={styles.emptyState}>
            <Icon name="history" size={64} color="#cbd5e1" />
            <Text style={styles.emptyStateText}>{t('ganitgya.noEntriesFound')}</Text>
            <Text style={styles.emptyStateSubtext}>
              {t('ganitgya.historyWillAppearHere')}
            </Text>
          </View>
        ) : (
          history.map((item, index) => (
            <View key={index} style={styles.historyCard}>
              <View style={styles.historyHeader}>
                <Text style={styles.historyDate}>{formatDate(item.date)}</Text>
                <View style={styles.historyBadge}>
                  <Icon name="check-circle" size={14} color="#10b981" />
                  <Text style={styles.historyBadgeText}>{t('ganitgya.solved')}</Text>
                </View>
              </View>
              
              <View style={styles.historyContent}>
                <Text style={styles.historyQuestion} numberOfLines={2}>
                  {item.q}
                </Text>
                <View style={styles.historyDivider} />
                <View style={styles.historyAnswer}>
                  <Icon name="calculate" size={16} color={GANITGYA_COLORS.primary} />
                  <Text style={styles.historyAnswerText} numberOfLines={2}>
                    {item.a}
                  </Text>
                </View>
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1e293b',
  },
  clearButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#fef2f2',
  },
  clearButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#ef4444',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    gap: 16,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
  },
  emptyStateText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#64748b',
    marginTop: 16,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: '#94a3b8',
    marginTop: 8,
  },
  historyCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  historyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  historyDate: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748b',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  historyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: '#f0fdf4',
  },
  historyBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#10b981',
  },
  historyContent: {
    gap: 12,
  },
  historyQuestion: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1e293b',
    lineHeight: 22,
  },
  historyDivider: {
    height: 1,
    backgroundColor: '#e2e8f0',
  },
  historyAnswer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  historyAnswerText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
    color: GANITGYA_COLORS.primary,
    lineHeight: 20,
  },
});

export default HistoryScreen;

