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

const SubjectSelectionBottomSheet = ({ 
  isVisible, 
  onClose, 
  onSelectSubject, 
  selectedSubject, 
  selectedExam 
}) => {
  const { t } = useTranslation();
  const [searchText, setSearchText] = useState('');
  
  const translatedExamData = useMemo(() => getTranslatedExamData(t), [t]);
  
  const subjects = useMemo(() => {
    if (!selectedExam) return [];
    return translatedExamData.subjects[selectedExam.id] || [];
  }, [selectedExam, translatedExamData]);

  const filteredSubjects = subjects.filter(subject =>
    subject.name.toLowerCase().includes(searchText.toLowerCase())
  );

  const renderSubjectItem = ({ item }) => (
    <TouchableOpacity
      style={[
        styles.subjectItem,
        selectedSubject?.id === item.id && styles.selectedSubjectItem
      ]}
      onPress={() => {
        onSelectSubject(item);
        onClose();
      }}
    >
      <View style={styles.subjectIconContainer}>
        <Text style={styles.subjectIcon}>{item.icon}</Text>
      </View>
      <Text style={[
        styles.subjectName,
        selectedSubject?.id === item.id && styles.selectedSubjectName
      ]}>
        {item.name}
      </Text>
      {selectedSubject?.id === item.id && (
        <Icon name="checkmark-circle" size={24} color={COLORS.primary} />
      )}
    </TouchableOpacity>
  );

  if (!selectedExam) {
    return (
      <Modal
        visible={isVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={onClose}
      >
        <View style={styles.overlay}>
          <TouchableOpacity style={styles.backdropTouch} activeOpacity={1} onPress={onClose} />
          <View style={styles.bottomSheet}>
            <View style={styles.handle} />
            <View style={styles.emptyContainer}>
              <Icon name="warning-outline" size={48} color="#FFA500" />
              <Text style={styles.emptyTitle}>No Exam Selected</Text>
              <Text style={styles.emptyMessage}>Please select an exam first to view subjects</Text>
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
        <TouchableOpacity style={styles.backdropTouch} activeOpacity={1} onPress={onClose} />
        <View style={styles.bottomSheet}>
        {/* Handle */}
        <View style={styles.handle} />
        
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Select Subject</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Icon name="close" size={24} color="#666" />
          </TouchableOpacity>
        </View>

        {/* Exam Info */}
        <View style={styles.examInfo}>
          <Text style={styles.examInfoLabel}>For: </Text>
          <Text style={styles.examInfoName}>{selectedExam.name}</Text>
        </View>

        {/* Search */}
        <View style={styles.searchContainer}>
          <Icon name="search" size={20} color="#666" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search subjects..."
            value={searchText}
            onChangeText={setSearchText}
            placeholderTextColor="#999"
          />
        </View>

        {/* Subject List */}
        <FlatList
          data={filteredSubjects}
          renderItem={renderSubjectItem}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          style={styles.subjectList}
          ListEmptyComponent={() => (
            <View style={styles.emptyContainer}>
              <Icon name="library-outline" size={48} color="#DDD" />
              <Text style={styles.emptyTitle}>No Subjects Found</Text>
              <Text style={styles.emptyMessage}>Try adjusting your search</Text>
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
  backdropTouch: {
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
  examInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 8,
    backgroundColor: `${COLORS.primary}10`,
    marginHorizontal: 20,
    borderRadius: 8,
    marginBottom: 16,
  },
  examInfoLabel: {
    fontSize: 14,
    color: '#666',
  },
  examInfoName: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.primary,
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
  subjectList: {
    paddingHorizontal: 20,
  },
  subjectItem: {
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
  selectedSubjectItem: {
    backgroundColor: `${COLORS.primary}10`,
    borderColor: COLORS.primary,
  },
  subjectIconContainer: {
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
  subjectIcon: {
    fontSize: 20,
  },
  subjectName: {
    flex: 1,
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
  },
  selectedSubjectName: {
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

export default SubjectSelectionBottomSheet; 