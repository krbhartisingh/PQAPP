import React from 'react';
import { View, ScrollView, Animated, StyleSheet, Text, TouchableOpacity } from 'react-native';
import { useTranslation } from 'react-i18next';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import { useCameraLogic } from './hooks/useCameraLogic';
import { useCameraAnimation } from './hooks/useCameraAnimation';
import ImagePreview from './ImagePreview';
import ActionButtons from './ActionButtons';
import ProcessingOverlay from './ProcessingOverlay';
import ExtractedTextSection from './ExtractedTextSection';
import RecentQuizzesSection from './RecentQuizzesSection';
import ImagePickerModal from './ImagePickerModal';
import QuizOptionsModal from '../QuizOptionsModal';
import QuizByTopicContent from '../quizby/QuizByTopicContent';
import MaintenanceScreen from '../MaintenanceScreen';
import UpdateRequiredScreen from '../UpdateRequiredScreen';
import QuizLimitBanner from '../QuizLimitBanner';
import DailyLimitAlert from '../DailyLimitAlert';
import FloatingActionButton from '../FloatingActionButton';
import LanguageSwitcher from '../LanguageSwitcher';
import { useAppStatus } from '../../context/AppStatusContext';
import Icon from 'react-native-vector-icons/FontAwesome';
import { COLORS } from '../../constants/theme';
import TeamSection from './TeamSection';
import SupportedBySection from './SupportedBySection';
import InterstitialAdManager from '../../ads/InterstitialAdManager';

const LANGUAGE_SELECTED_KEY = '@padhaq_language_selected';

const CameraScreen = ({ navigation }) => {
  const { t } = useTranslation();
  
  // Ref for refreshing quiz limit banner
  const quizLimitBannerRef = React.useRef(null);
  
  // State for language switcher modal
  const [showLanguageSwitcher, setShowLanguageSwitcher] = React.useState(false);

  // Check app status
  const { 
    maintenanceMode, 
    maintenanceMessage, 
    updateRequired, 
    updateMessage, 
    storeUrl,
    currentVersion,
    availableVersion,
    bugsFixed,
    improvements,
    openStore, 
    isLoading: statusLoading 
  } = useAppStatus();
  const {
    // State
    selectedImage,
    extractedText,
    isProcessing,
    processingStep,
    showOptionsModal,
    showImagePickerModal,
    showQuizOptionsModal,
    showLimitAlert,
    limitAlertData,
    recentQuizzes,
    loadingRecent,
    
    // Actions
    setShowOptionsModal,
    setShowImagePickerModal,
    setShowQuizOptionsModal,
    setShowLimitAlert,
    showImagePickerForQuickGeneration,
    showImagePickerForManualSelection,
    processImageAndGenerateQuiz,
    openCamera,
    openGallery,
    handleQuizGeneration,
    handleShowQuizOptions,
    clearAll,
  } = useCameraLogic(navigation, quizLimitBannerRef);

  const animations = useCameraAnimation(selectedImage, isProcessing);

  // Tab state
  const [activeTab, setActiveTab] = React.useState('scanNotes');

  // Check if language has been selected on first visit
  useFocusEffect(
    React.useCallback(() => {
      const checkLanguageSelection = async () => {
        try {
          const languageSelected = await AsyncStorage.getItem(LANGUAGE_SELECTED_KEY);
          if (!languageSelected) {
            // Show language switcher on first visit
            setShowLanguageSwitcher(true);
          }
        } catch (error) {
          console.error('Error checking language selection:', error);
        }
      };
      
      checkLanguageSelection();
    }, [])
  );

  // Handle language selection
  const handleLanguageChange = async () => {
    try {
      // Mark language as selected
      await AsyncStorage.setItem(LANGUAGE_SELECTED_KEY, 'true');
      setShowLanguageSwitcher(false);
    } catch (error) {
      console.error('Error saving language selection:', error);
    }
  };

  // Priority: Maintenance mode first, then update required
  // Show maintenance screen if maintenance mode is enabled (even while loading)
  if (maintenanceMode) {
    return <MaintenanceScreen message={maintenanceMessage} />;
  }

  // Show update required screen if update is required (even while loading)
  if (updateRequired) {
    return <UpdateRequiredScreen 
      message={updateMessage} 
      onUpdate={openStore} 
      storeUrl={storeUrl}
      currentVersion={currentVersion}
      availableVersion={availableVersion}
      bugsFixed={bugsFixed}
      improvements={improvements}
    />;
  }

  // Show loading only if we're still checking and no blocking conditions
  if (statusLoading) {
    return (
      <View style={styles.container}>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <Text style={{ fontSize: 16, color: COLORS.textSecondary }}>{t('common.loading')}</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>

        {/* Two tab area - Scan Notes and Quiz By Topic */}
        <View style={styles.tabContainer}>
          <TouchableOpacity
            style={[
              styles.tab,
              activeTab === 'scanNotes' && styles.activeTab
            ]}
            onPress={() => setActiveTab('scanNotes')}
          >
            <Text style={[
              styles.tabText,
              activeTab === 'scanNotes' && styles.activeTabText
            ]}>
              {t('quiz.scanNotes')}
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[
              styles.tab,
              activeTab === 'quizByTopic' && styles.activeTab
            ]}
            onPress={() => setActiveTab('quizByTopic')}
          >
            <Text style={[
              styles.tabText,
              activeTab === 'quizByTopic' && styles.activeTabText
            ]}>
              {t('quiz.quizBy')}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Tab Content */}
        {activeTab === 'scanNotes' ? (
          <>
            {/* Quiz Limit Banner */}
            <QuizLimitBanner ref={quizLimitBannerRef} />

            {/* Image Area */}
            <Animated.View 
              style={[
                styles.imageArea,
                {
                  marginBottom: animations.imageAreaMarginBottom,
                }
              ]}
            >
              <ImagePreview
                selectedImage={selectedImage}
                onSelectImage={showImagePickerForManualSelection}
                isProcessing={isProcessing}
              />
            </Animated.View>

            {/* Action Buttons */}
            <ActionButtons
              selectedImage={selectedImage}
              isProcessing={isProcessing}
              onQuickGeneration={showImagePickerForQuickGeneration}
              onGenerateFromSelected={handleShowQuizOptions}
              animations={animations}
            />

            {/* Processing Overlay */}
            <ProcessingOverlay
              isProcessing={isProcessing}
              processingStep={processingStep}
            />

            {/* Extracted Text Section */}
            {/* <ExtractedTextSection
              extractedText={extractedText}
              selectedImage={selectedImage}
              onClearAll={clearAll}
            /> */}

            {/* <View style={styles.bannerContainer}>
              <Image source={require('../../../assets/images/banner-transparent.png')} style={styles.bannerImage} />
            </View> */}

            {/* Team Section */}
            <TeamSection />

            {/* Supported by Wizzy Web */}
            <SupportedBySection />

            
            
            <View style={{ height: 60 }} />
          </>
        ) : (
          <QuizByTopicContent navigation={navigation} />
        )}

        {/* Recent Quizzes Section */}
        {/* <RecentQuizzesSection
          recentQuizzes={recentQuizzes}
          loadingRecent={loadingRecent}
          navigation={navigation}
        /> */}
      </ScrollView>
      
      {/* Modals */}
      <ImagePickerModal
        isVisible={showImagePickerModal}
        onClose={() => setShowImagePickerModal(false)}
        onOpenCamera={openCamera}
        onOpenGallery={openGallery}
      />

      <QuizOptionsModal
        isVisible={showQuizOptionsModal}
        onClose={() => setShowQuizOptionsModal(false)}
        onGenerate={handleQuizGeneration}
        isLoading={isProcessing}
      />

      <DailyLimitAlert
        visible={showLimitAlert}
        onClose={() => setShowLimitAlert(false)}
        currentCount={limitAlertData.currentCount}
        limit={limitAlertData.limit}
        navigation={navigation}
      />

      <LanguageSwitcher
        isVisible={showLanguageSwitcher}
        onClose={() => {
          // Even if user closes without selecting, mark as shown
          AsyncStorage.setItem(LANGUAGE_SELECTED_KEY, 'true');
          setShowLanguageSwitcher(false);
        }}
        onLanguageChange={handleLanguageChange}
      />

      {/* FAB Button for Ganitgya AI */}
      <FloatingActionButton
        icon="calculate"
        onPress={async () => {
          // Show interstitial ad first, then navigate to Ganitgya screen
          const interstitialManager = InterstitialAdManager.getInstance();
          
          if (interstitialManager.isReady()) {
            // Register callback for when ad closes
            const unsubscribeClose = interstitialManager.onAdClosed(() => {
              // Navigate to Ganitgya screen after ad closes
              navigation.navigate('Ganitgya');
              unsubscribeClose();
            });
            
            // Show interstitial ad
            interstitialManager.show().catch((error) => {
              console.error('Error showing interstitial ad:', error);
              // If error, navigate directly
              unsubscribeClose();
              navigation.navigate('Ganitgya');
            });
          } else {
            // If ad is not ready, navigate directly
            navigation.navigate('Ganitgya');
          }
        }}
        backgroundColor="#ffffff"
        iconColor="#ff6b35"
        borderColor="#ff6b35"
        borderWidth={3}
        glowing={true}
        label="Try Ganitgya AI"
        labelColor="#ff6b35"
        chip={true}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 20,
    backgroundColor: '#f5f5f5',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 4,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeTab: {
    backgroundColor: COLORS.primary,
  },
  tabText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666666',
  },
  activeTabText: {
    color: '#ffffff',
  },
  imageArea: {
    // Image area styles - margin bottom is animated
  },

  bannerContainer: {
    marginTop: -20,
    alignItems: 'center',
    width: '100%',
  },
  bannerImage: {
    width: '100%',
    resizeMode: 'contain',
    height: 200,
  },
});

export default CameraScreen; 