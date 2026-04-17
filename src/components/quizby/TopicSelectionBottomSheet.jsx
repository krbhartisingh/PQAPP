import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  TextInput,
  Dimensions,
  Modal,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useTranslation } from 'react-i18next';
import { COLORS } from '../../constants/theme';
import { getTranslatedExamData } from '../../data/examData';

const { height: screenHeight } = Dimensions.get('window');

const TopicSelectionBottomSheet = ({ 
  isVisible, 
  onClose, 
  onSelectTopic, 
  selectedTopic, 
  selectedSubject,
  selectedExam
}) => {
  const { t } = useTranslation();
  const [searchText, setSearchText] = useState('');
  
  const translatedExamData = useMemo(() => getTranslatedExamData(t), [t]);
  
  const topics = useMemo(() => {
    if (!selectedSubject) return [];
    return translatedExamData.topics[selectedSubject.id] || [];
  }, [selectedSubject, translatedExamData]);

  const filteredTopics = topics.filter(topic =>
    topic.name.toLowerCase().includes(searchText.toLowerCase())
  );

  const renderTopicItem = ({ item }) => (
    <TouchableOpacity
      style={[
        styles.topicItem,
        selectedTopic?.id === item.id && styles.selectedTopicItem
      ]}
      onPress={() => {
        onSelectTopic(item);
        onClose();
      }}
    >
      <View style={styles.topicIconContainer}>
        <Icon name="book-outline" size={20} color={COLORS.primary} />
      </View>
      <Text style={[
        styles.topicName,
        selectedTopic?.id === item.id && styles.selectedTopicName
      ]}>
        {item.name}
      </Text>
      {selectedTopic?.id === item.id && (
        <Icon name="checkmark-circle" size={24} color={COLORS.primary} />
      )}
    </TouchableOpacity>
  );

  if (!selectedSubject) {
    return (
      <Modal
        visible={isVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={onClose}
      >
        <View style={styles.overlay}>
          <TouchableOpacity style={styles.backdrop} activeOpacity={1} onPress={onClose} />
          <View style={styles.bottomSheet}>
            <View style={styles.handle} />
            <View style={styles.emptyContainer}>
              <Icon name="warning-outline" size={48} color="#FFA500" />
              <Text style={styles.emptyTitle}>No Subject Selected</Text>
              <Text style={styles.emptyMessage}>Please select a subject first to view topics</Text>
              <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
                <Text style={styles.closeBtnText}>Close</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    );
  }

  return (
    <Modal
      visible={isVisible}
      transparent={true}
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <TouchableOpacity style={styles.backdrop} activeOpacity={1} onPress={onClose} />
        <View style={styles.bottomSheet}>
        {/* Handle */}
        <View style={styles.handle} />
        
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Select Topic (Optional)</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Icon name="close" size={24} color="#666" />
          </TouchableOpacity>
        </View>

        {/* Subject Info */}
        <View style={styles.subjectInfo}>
          <Text style={styles.subjectInfoLabel}>For: </Text>
          <Text style={styles.subjectInfoName}>{selectedSubject.name}</Text>
          {selectedExam && (
            <>
              <Text style={styles.subjectInfoSeparator}> • </Text>
              <Text style={styles.examInfoName}>{selectedExam.name}</Text>
            </>
          )}
        </View>

        {/* Skip Option */}
        <TouchableOpacity 
          style={styles.skipOption}
          onPress={() => {
            onSelectTopic(null);
            onClose();
          }}
        >
          <Icon name="shuffle-outline" size={20} color={COLORS.primary} />
          <Text style={styles.skipText}>All Topics (Skip Selection)</Text>
        </TouchableOpacity>

        {/* Search */}
        <View style={styles.searchContainer}>
          <Icon name="search" size={20} color="#666" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search topics..."
            value={searchText}
            onChangeText={setSearchText}
            placeholderTextColor="#999"
          />
        </View>

        {/* Topic List */}
        <FlatList
          data={filteredTopics}
          renderItem={renderTopicItem}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          style={styles.topicList}
          ListEmptyComponent={() => (
            <View style={styles.emptyContainer}>
              <Icon name="file-tray-outline" size={48} color="#DDD" />
              <Text style={styles.emptyTitle}>No Topics Available</Text>
              <Text style={styles.emptyMessage}>
                {topics.length === 0 
                  ? "No topics configured for this subject" 
                  : "Try adjusting your search"
                }
              </Text>
            </View>
          )}
        />
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  bottomSheet: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: screenHeight * 0.7,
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
  subjectInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 8,
    backgroundColor: `${COLORS.primary}10`,
    marginHorizontal: 20,
    borderRadius: 8,
    marginBottom: 16,
    flexWrap: 'wrap',
  },
  subjectInfoLabel: {
    fontSize: 14,
    color: '#666',
  },
  subjectInfoName: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.primary,
  },
  subjectInfoSeparator: {
    fontSize: 14,
    color: '#666',
    marginHorizontal: 4,
  },
  examInfoName: {
    fontSize: 14,
    color: '#666',
  },
  skipOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 20,
    backgroundColor: '#F8F9FA',
    marginHorizontal: 20,
    borderRadius: 8,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: `${COLORS.primary}30`,
  },
  skipText: {
    fontSize: 16,
    fontWeight: '500',
    color: COLORS.primary,
    marginLeft: 8,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    marginHorizontal: 20,
    paddingHorizontal: 12,
    marginBottom: 16,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 16,
    color: '#333',
  },
  topicList: {
    paddingHorizontal: 20,
  },
  topicItem: {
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
  selectedTopicItem: {
    backgroundColor: `${COLORS.primary}10`,
    borderColor: COLORS.primary,
  },
  topicIconContainer: {
    width: 40,
    height: 40,
    backgroundColor: '#FFF',
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  topicName: {
    flex: 1,
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
  },
  selectedTopicName: {
    color: COLORS.primary,
    fontWeight: '600',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 40,
    paddingHorizontal: 20,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#666',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyMessage: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    lineHeight: 20,
  },
  closeBtn: {
    backgroundColor: COLORS.primary,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    marginTop: 20,
  },
  closeBtnText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default TopicSelectionBottomSheet; 