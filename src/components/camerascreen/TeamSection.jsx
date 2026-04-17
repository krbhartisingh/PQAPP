import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome';
import ankurImage from '../../../assets/images/ankur.jpg';
import manteshImage from '../../../assets/images/mantesh.jpeg';
import roushanImage from '../../../assets/images/roushan.jpeg';
import shivamImage from '../../../assets/images/shivam.jpg';
import simpiImage from '../../../assets/images/simpi.jpg';
import bhartiImage from '../../../assets/images/bharti.jpg';


const TeamSection = () => {
  const founders = [
    {
      name: 'Ankur Kumar',
      role: 'Software Developer',
      title: 'Founder',
      profileImage: ankurImage,
    },
    {
      name: 'Mantesh Kumar',
      role: 'SEO and Digital Marketer',
      title: 'Co-founder',
      subtitle: 'Founder of homeopathyupchar',
      profileImage: manteshImage,
    },
  ];

  const team = [
    {
      name: 'Roushan Kumar',
      role: 'Software Developer',
      title: 'CTO at codequery',
      profileImage: roushanImage,
    },
    {
      name: 'Shivam Kumar',
      role: 'DevOps Engineer',
      title: 'Founder of wizzyweb',
      profileImage: shivamImage,
    },
    {
      name: 'Simpi Kumari',
      role: 'AI Content Writer and Researcher',
      profileImage: simpiImage,
    },
    {
      name: 'Bharti Kumar',
      role: 'Data Scientist/AI Engineer',
      title: 'Founder of Ganitgya AI',
      profileImage: bhartiImage,
    },
  ];

  const TeamCard = ({ member, isFounder = false }) => (
    <View style={[styles.card, isFounder && styles.founderCard]}>
      {/* Profile Picture */}
      <View style={styles.profileImageWrapper}>
        <View style={styles.profileImageContainer}>
          {member.profileImage ? (
            <Image 
              source={typeof member.profileImage === 'string' ? { uri: member.profileImage } : member.profileImage}
              style={styles.profileImage}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.defaultProfileImage}>
              <Icon 
                name="user" 
                size={32} 
                color={isFounder ? "#FFD700" : "#4A90E2"} 
              />
            </View>
          )}
        </View>
        {isFounder && (
          <View style={styles.founderBadge}>
            <Icon name="star" size={12} color="#FFD700" />
          </View>
        )}
      </View>

      {/* Member Info */}
      <View style={styles.memberInfo}>
        {member.title && (
          <View style={styles.titleBadge}>
            <Text style={styles.cardTitle}>{member.title}</Text>
          </View>
        )}
        <Text style={styles.memberName} numberOfLines={2}>{member.name}</Text>
        <Text style={styles.memberRole} numberOfLines={2}>{member.role}</Text>
        {member.subtitle && (
          <Text style={styles.memberSubtitle} numberOfLines={2}>{member.subtitle}</Text>
        )}
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Icon name="users" size={20} color="#333333" style={styles.headerIcon} />
        <Text style={styles.headerText}>Meet Our Team</Text>
      </View>

      {/* Founders Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Founders</Text>
        <View style={styles.cardsContainer}>
          {founders.map((founder, index) => (
            <TeamCard key={index} member={founder} isFounder={true} />
          ))}
        </View>
      </View>

      {/* Team Section */}
      <View style={styles.lastSection}>
        <Text style={styles.sectionTitle}>Team</Text>
        <View style={styles.cardsContainer}>
          {team.map((member, index) => (
            <TeamCard key={index} member={member} isFounder={false} />
          ))}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: 10,
    marginBottom: 10,
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E8E8E8',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: '#FAFAFA',
  },
  headerIcon: {
    marginRight: 8,
  },
  headerText: {
    fontSize: 18,
    color: '#333333',
    fontWeight: '700',
  },
  section: {
    marginBottom: 20,
  },
  lastSection: {
    marginBottom: 0,
  },
  sectionTitle: {
    fontSize: 15,
    color: '#333333',
    fontWeight: '700',
    marginBottom: 16,
    paddingLeft: 4,
  },
  cardsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  card: {
    width: '48%',
    padding: 16,
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E8E8E8',
    marginBottom: 12,
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  founderCard: {
    backgroundColor: '#FFF9E6',
    borderColor: '#FFD700',
    borderWidth: 2,
  },
  profileImageWrapper: {
    position: 'relative',
    marginBottom: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileImageContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    overflow: 'hidden',
    backgroundColor: '#E8E8E8',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  profileImage: {
    width: '100%',
    height: '100%',
  },
  defaultProfileImage: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#E8E8E8',
  },
  founderBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFD700',
  },
  memberInfo: {
    width: '100%',
    alignItems: 'center',
  },
  titleBadge: {
    backgroundColor: '#E8E8E8',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 12,
    marginBottom: 10,
  },
  cardTitle: {
    fontSize: 10,
    color: '#666666',
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  memberName: {
    fontSize: 16,
    color: '#333333',
    fontWeight: '700',
    marginBottom: 6,
    textAlign: 'center',
    lineHeight: 20,
  },
  memberRole: {
    fontSize: 13,
    color: '#555555',
    marginBottom: 4,
    textAlign: 'center',
    lineHeight: 18,
  },
  memberSubtitle: {
    fontSize: 11,
    color: '#888888',
    fontStyle: 'italic',
    marginTop: 4,
    textAlign: 'center',
    lineHeight: 16,
  },
});

export default TeamSection;

