import React from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  FlatList, 
  ActivityIndicator, 
  StyleSheet 
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { COLORS } from '../../constants/theme';
import QuizCard from '../ui/QuizCard';

const RecentQuizzesSection = ({ 
  recentQuizzes, 
  loadingRecent, 
  navigation 
}) => {
  const RecentQuizItem = ({ item }) => (
    <QuizCard
      item={item}
      variant="simple"
      onPress={() => navigation.navigate('History')}
    />
  );

  return (
    <View style={styles.recentSection}>
      <View style={styles.recentHeader}>
        <Text style={styles.recentTitle}>Recent Quizzes</Text>
        <TouchableOpacity 
          style={styles.viewAllButton}
          onPress={() => navigation.navigate('History')}
        >
          <Text style={styles.viewAllText}>View All</Text>
          <Icon name="arrow-forward" size={16} color={COLORS.primary} />
        </TouchableOpacity>
      </View>
      
      {loadingRecent ? (
        <View style={styles.recentLoading}>
          <ActivityIndicator size="small" color={COLORS.primary} />
          <Text style={styles.recentLoadingText}>Loading recent quizzes...</Text>
        </View>
      ) : recentQuizzes.length === 0 ? (
        <View style={styles.recentEmpty}>
          <Icon name="quiz" size={32} color={COLORS.textLight} />
          <Text style={styles.recentEmptyText}>No recent quizzes</Text>
          <Text style={styles.recentEmptySubtext}>Take your first quiz to see it here</Text>
        </View>
      ) : (
        <FlatList
          data={recentQuizzes}
          renderItem={RecentQuizItem}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          scrollEnabled={false}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  recentSection: {
    marginTop: 10,
  },
  recentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  recentTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
  },
  viewAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  viewAllText: {
    fontSize: 14,
    color: COLORS.primary,
    marginRight: 5,
    fontWeight: '500',
  },
  recentLoading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  recentLoadingText: {
    marginLeft: 10,
    fontSize: 14,
    color: '#666',
  },
  recentEmpty: {
    alignItems: 'center',
    padding: 30,
  },
  recentEmptyText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
    marginTop: 10,
  },
  recentEmptySubtext: {
    fontSize: 14,
    color: '#888',
    marginTop: 5,
  },
});

export default RecentQuizzesSection; 