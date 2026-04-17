/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */

import './src/i18n'; // Initialize i18n FIRST!

import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { View, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import CameraScreen from './src/screens/CameraScreen.jsx';
import QuizScreen from './src/screens/QuizScreen.jsx';
import QuizCompleteScreen from './src/screens/QuizCompleteScreen.jsx';
import ReviewAnswersScreen from './src/screens/ReviewAnswersScreen.jsx';
import ProfileScreen from './src/screens/ProfileScreen.jsx';
import PerformanceScreen from './src/screens/PerformanceScreen.jsx';
import QuizHistoryScreen from './src/screens/QuizHistoryScreen.jsx';
import HelpSupportScreen from './src/screens/HelpSupportScreen.jsx';
import AboutScreen from './src/screens/AboutScreen.jsx';
import DeleteAccountScreen from './src/screens/DeleteAccountScreen.jsx';
import NotificationScreen from './src/screens/NotificationScreen.jsx';
import WalletScreen from './src/screens/WalletScreen.jsx';
import SubscriptionScreen from './src/screens/SubscriptionScreen.jsx';
import SpinWheelScreen from './src/screens/SpinWheelScreen.jsx';
import CustomTabNavigator from './src/components/CustomTabNavigator.jsx';
import CustomHomeAppBar from './src/components/CustomHomeAppBar.jsx';
import CustomAppBar from './src/components/CustomAppBar.jsx';

// Import Auth Screens
import { LoginScreen, RegisterScreen } from './src/screens/auth';
import { AuthService } from './src/services/AuthService';
import DatabaseInitService from './src/services/DatabaseInitService';
import pushNotificationService from './src/services/PushNotificationService';
import adsService from './src/services/AdsService';
import { AppStatusProvider } from './src/context/AppStatusContext';
import { COLORS } from './src/constants/theme';
import { initializeApp as initializeFirebaseApp } from '@react-native-firebase/app';

// Import Ganitgya AI
import { GanitgyaaiScreen } from './src/components/ganitagyaai';
import GanitgyaaiResultScreen from './src/components/ganitagyaai/GanitgyaaiResultScreen';

// Import Ad Management Components
import { BannerAd } from './src/components/admanagement';

// Import Alert Provider
import AlertProvider from './src/components/ui/AlertProvider';

const Stack = createStackNavigator();

function MainTabs({ navigation }: any) {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState('Home');

  const tabs = [
    { name: 'Home', label: t('navigation.home'), icon: 'home' },
    { name: 'History', label: t('navigation.history'), icon: 'history' },
    { name: 'Performance', label: t('navigation.quiz'), icon: 'analytics' },
    { name: 'Subscription', label: t('navigation.subscription'), icon: '👑', isEmoji: true },
    { name: 'Profile', label: t('navigation.profile'), icon: 'person' },
  ];

  const handleTabPress = (tab: any) => {
    setActiveTab(tab.name);
  };

  const handleSettingsPress = () => {
    Alert.alert(
      '⚙️ Settings',
      'Settings feature is coming soon! Stay tuned for updates.',
      [{ text: 'OK', style: 'default' }]
    );
  };

  const handleNotificationPress = () => {
    navigation.navigate('Notifications');
  };

  const handleProfilePress = () => {
    setActiveTab('Profile');
  };

  const getAppBarTitle = () => {
    switch (activeTab) {
      case 'History':
        return t('navigation.history');
      case 'Performance':
        return t('navigation.quiz');
      case 'Subscription':
        return t('navigation.subscription');
      case 'Profile':
        return t('navigation.profile');
      default:
        return '';
    }
  };

  const getAppBarRightActions = (): any[] => {
    switch (activeTab) {
      case 'History':
        return [
          {
            icon: 'refresh',
            onPress: () => {},
          },
        ];
      case 'Performance':
        return [
          {
            icon: 'share',
            onPress: () => {},
          },
        ];
      // case 'Profile':
      //   return [
      //     {
      //       icon: 'edit',
      //       onPress: () => {},
      //     },
      //     {
      //       icon: 'logout',
      //       onPress: async () => {
      //         try {
      //           await AuthService.logout();
      //           navigation.reset({
      //             index: 0,
      //             routes: [{ name: 'Auth' }],
      //           });
      //         } catch (error) {
      //           // Error handled silently
      //         }
      //       },
      //     },
      //   ];
      default:
        return [];
    }
  };

  const renderCurrentScreen = () => {
    switch (activeTab) {
      case 'Home':
        return <CameraScreen navigation={navigation} />;
      case 'History':
        return <QuizHistoryScreen navigation={navigation} onNavigateToHome={() => setActiveTab('Home')} />;
      case 'Performance':
        return <PerformanceScreen navigation={navigation} />;
      case 'Subscription':
        return <SubscriptionScreen navigation={navigation} hideAppBar={true} />;
      case 'Profile':
        return <ProfileScreen navigation={navigation} />;
      default:
        return <CameraScreen navigation={navigation} />;
    }
  };

  return (
    <View style={styles.container}>
      {/* Custom App Bar for Home */}
      {activeTab === 'Home' && (
        <CustomHomeAppBar
          onSettingsPress={handleSettingsPress}
          onNotificationPress={handleNotificationPress}
          onProfilePress={handleProfilePress}
          navigation={navigation}
        />
      )}
      
      {/* Custom App Bar for Other Screens */}
      {activeTab !== 'Home' && (
        <CustomAppBar
          title={getAppBarTitle()}
          onBackPress={() => {}}
          rightActions={getAppBarRightActions() as any}
          showBackButton={false}
        />
      )}
      
      {/* Screen Content */}
      <View style={styles.screenContainer}>
        {renderCurrentScreen()}
      </View>
      
      {/* Banner Ad above Tab Navigator */}
      <BannerAd position="bottom" enabled={true} />
      
      {/* Custom Tab Navigator */}
      <CustomTabNavigator
        tabs={tabs}
        activeTab={activeTab}
        onTabPress={handleTabPress}
      />
    </View>
  );
}

// Auth Stack Navigator
function AuthStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        cardStyle: { backgroundColor: '#FFFFFF' },
      }}
    >
      <Stack.Screen 
        name="Login" 
        component={LoginScreen}
      />
      <Stack.Screen 
        name="Register" 
        component={RegisterScreen}
      />
    </Stack.Navigator>
  );
}

// Main App Stack Navigator
function AppStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        cardStyle: { backgroundColor: '#f5f5f5' },
      }}
    >
      <Stack.Screen 
        name="MainTabs" 
        component={MainTabs}
      />
      <Stack.Screen 
        name="QuizScreen" 
        component={QuizScreen}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen 
        name="QuizCompleteScreen" 
        component={QuizCompleteScreen}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen 
        name="ReviewAnswersScreen" 
        component={ReviewAnswersScreen}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen 
        name="HelpSupport" 
        component={HelpSupportScreen}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen 
        name="About" 
        component={AboutScreen}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen 
        name="DeleteAccount" 
        component={DeleteAccountScreen}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen 
        name="Notifications" 
        component={NotificationScreen}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen 
        name="Wallet" 
        component={WalletScreen}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen 
        name="Subscription" 
        component={SubscriptionScreen}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen 
        name="SpinWheelScreen" 
        component={SpinWheelScreen}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen 
        name="Ganitgya" 
        component={GanitgyaaiScreen}
        options={{
          headerShown: false,
          title: 'Ganitgya AI',
        }}
      />
      <Stack.Screen 
        name="GanitgyaaiResult" 
        component={GanitgyaaiResultScreen}
        options={{
          headerShown: false,
          title: 'Solution',
        }}
      />
    </Stack.Navigator>
  );
}

// Loading Screen Component
function LoadingScreen() {
  return (
    <View style={styles.loadingContainer}>
      <ActivityIndicator size="large" color={COLORS.primary} />
    </View>
  );
}

function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isDatabaseReady, setIsDatabaseReady] = useState(false);
  const [isInitializing, setIsInitializing] = useState(false);

  useEffect(() => {
    // Initialize Firebase first (only if not already initialized)
    const initializeFirebase = async () => {
      try {
        // Firebase auto-initializes from google-services.json
        // Just verify it's ready
      } catch (error) {
        // Silent fail
      }
    };

    // Start with a simple auth check first
    const quickStart = async () => {
      try {
        await initializeFirebase();
        await checkAuthStatus(true); // Use server validation on startup
        setIsLoading(false);
      } catch (error) {
        setIsLoading(false);
      }
    };

    quickStart();
    
    // Initialize database in background (non-blocking) - only once
    setTimeout(() => {
      initializeApp();
    }, 1000);
    
    // Check auth status periodically to detect login/logout - less frequent
    let checkCount = 0;
    const interval = setInterval(() => {
      if (!isLoading) {
        checkCount++;
        // Every 5th check (25 seconds), validate with server
        const validateWithServer = checkCount % 5 === 0;
        checkAuthStatus(validateWithServer);
      }
    }, 5000); // Check every 5 seconds instead of 1 second
    
    return () => clearInterval(interval);
  }, []);

  const initializeApp = async () => {
    if (isInitializing) {
      return;
    }
    
    try {
      setIsInitializing(true);
      
      // Initialize database without timeout - let it take as long as needed
      const dbResult = await DatabaseInitService.initializeDatabase();
      
      // Initialize push notifications
      await pushNotificationService.initialize();
      
      // Initialize Google Mobile Ads
      await adsService.initialize();
      
      if (dbResult.success) {
        setIsDatabaseReady(true);
      } else {
        // Continue anyway, database will be initialized when needed
        setIsDatabaseReady(true);
      }
    } catch (error) {
      setIsDatabaseReady(true); // Continue anyway
    } finally {
      setIsInitializing(false);
    }
  };

  const checkAuthStatus = async (validateWithServer = false) => {
    try {
      let authenticated;
      
      if (validateWithServer) {
        // Use server validation for more thorough check
        authenticated = await AuthService.isAuthenticatedWithValidation();
      } else {
        // Use local check for regular intervals (faster)
        authenticated = await AuthService.isAuthenticated();
      }
      
      setIsAuthenticated(authenticated);
    } catch (error) {
      setIsAuthenticated(false);
    }
  };

  // Expose auth check function globally for immediate triggers
  (global as any).triggerAuthCheck = checkAuthStatus;

  if (isLoading) {
    return (
      <SafeAreaProvider>
        <LoadingScreen />
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <AlertProvider>
        <AppStatusProvider>
          <NavigationContainer>
            <Stack.Navigator
              screenOptions={{
                headerShown: false,
                cardStyle: { backgroundColor: isAuthenticated ? '#f5f5f5' : '#FFFFFF' },
              }}
            >
              {isAuthenticated ? (
                <>
                  <Stack.Screen 
                    name="App" 
                    component={AppStack}
                  />
                </>
              ) : (
                <>
                  <Stack.Screen 
                    name="Auth" 
                    component={AuthStack}
                  />
                </>
              )}
            </Stack.Navigator>
          </NavigationContainer>
        </AppStatusProvider>
      </AlertProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  screenContainer: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
});

export default App;
