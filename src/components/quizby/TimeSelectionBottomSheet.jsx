import React, { useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Dimensions,
  Modal,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useTranslation } from 'react-i18next';
import { COLORS } from '../../constants/theme';
import { getTranslatedExamData } from '../../data/examData';

const { height: screenHeight } = Dimensions.get('window');

const TimeSelectionBottomSheet = ({ 
  isVisible, 
  onClose, 
  onSelectTime, 
  selectedTime 
}) => {
  const { t } = useTranslation();
  const translatedExamData = useMemo(() => getTranslatedExamData(t), [t]);
  const getTimeIcon = (timeOption) => {
    if (timeOption.value <= 15) return 'flash-outline';
    if (timeOption.value <= 45) return 'time-outline';
    return 'timer-outline';
  };

  const getTimeColor = (timeOption) => {
    if (timeOption.value <= 15) return '#4CAF50'; // Green for quick
    if (timeOption.value <= 45) return '#FF9800'; // Orange for medium
    return '#F44336'; // Red for long
  };

  const renderTimeItem = ({ item }) => (
    <TouchableOpacity
      style={[
        styles.timeItem,
        selectedTime?.id === item.id && styles.selectedTimeItem
      ]}
      onPress={() => {
        onSelectTime(item);
        onClose();
      }}
    >
      <View style={[
        styles.timeIconContainer,
        { backgroundColor: `${getTimeColor(item)}20` }
      ]}>
        <Icon 
          name={getTimeIcon(item)} 
          size={20} 
          color={getTimeColor(item)} 
        />
      </View>
      <View style={styles.timeInfo}>
        <Text style={[
          styles.timeName,
          selectedTime?.id === item.id && styles.selectedTimeName
        ]}>
          {item.name}
        </Text>
        <Text style={styles.timeDescription}>{item.description}</Text>
      </View>
      {selectedTime?.id === item.id && (
        <Icon name="checkmark-circle" size={24} color={COLORS.primary} />
      )}
    </TouchableOpacity>
  );

  return (
    <Modal
      visible={isVisible}
      transparent={true}
      animationType="slide"
      onRequestClose={onClose}
    >
      <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={onClose}>
        <View style={styles.bottomSheet}>
        {/* Handle */}
        <View style={styles.handle} />
        
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Select Duration</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Icon name="close" size={24} color="#666" />
          </TouchableOpacity>
        </View>

        {/* Info */}
        <View style={styles.infoContainer}>
          <Icon name="information-circle-outline" size={20} color={COLORS.primary} />
          <Text style={styles.infoText}>
            Choose how long you want to spend on this quiz or exam
          </Text>
        </View>

        {/* Time Categories */}
        <View style={styles.categoriesContainer}>
          <View style={styles.categoryItem}>
            <Icon name="flash-outline" size={16} color="#4CAF50" />
            <Text style={styles.categoryText}>Quick (≤15m)</Text>
          </View>
          <View style={styles.categoryItem}>
            <Icon name="time-outline" size={16} color="#FF9800" />
            <Text style={styles.categoryText}>Medium (16-45m)</Text>
          </View>
          <View style={styles.categoryItem}>
            <Icon name="timer-outline" size={16} color="#F44336" />
            <Text style={styles.categoryText}>Extended (45m+)</Text>
          </View>
        </View>

        {/* Time List */}
        <FlatList
          data={translatedExamData.timeOptions}
          renderItem={renderTimeItem}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          style={styles.timeList}
        />
      </View>
      </TouchableOpacity>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  bottomSheet: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: screenHeight * 0.8,
    paddingBottom: 20,
  },
  handle: {
    width: 40,
    height: 4,
    backgroundColor: '#DDD',
    borderRadius: 2,
    alignSelf: 'center',
    marginTop: 8,
    marginBottom: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  closeButton: {
    padding: 4,
  },
  infoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: `${COLORS.primary}10`,
    marginHorizontal: 20,
    borderRadius: 8,
    marginBottom: 16,
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
    flex: 1,
    lineHeight: 18,
  },
  categoriesContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  categoryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 16,
  },
  categoryText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 4,
    fontWeight: '500',
  },
  timeList: {
    paddingHorizontal: 20,
  },
  timeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
    backgroundColor: '#FAFAFA',
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  selectedTimeItem: {
    backgroundColor: `${COLORS.primary}10`,
    borderColor: COLORS.primary,
  },
  timeIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  timeInfo: {
    flex: 1,
  },
  timeName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  selectedTimeName: {
    color: COLORS.primary,
  },
  timeDescription: {
    fontSize: 14,
    color: '#666',
  },
});

export default TimeSelectionBottomSheet; 