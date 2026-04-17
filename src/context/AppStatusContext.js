import React, { createContext, useContext, useState, useEffect } from 'react';
import AppStatusService from '../services/AppStatusService';

const AppStatusContext = createContext(null);

export const useAppStatus = () => {
  const context = useContext(AppStatusContext);
  if (!context) {
    throw new Error('useAppStatus must be used within an AppStatusProvider');
  }
  return context;
};

export const AppStatusProvider = ({ children }) => {
  const [appStatus, setAppStatus] = useState({
    maintenanceMode: false,
    maintenanceMessage: '',
    updateRequired: false,
    updateMessage: '',
    storeUrl: '',
    currentVersion: '',
    availableVersion: '',
    bugsFixed: '',
    improvements: '',
    isLoading: true,
    error: null
  });

  /**
   * Check app status on app startup - always fetches fresh from server
   */
  useEffect(() => {
    checkStatus();
  }, []);

  /**
   * Check app status (always fetches fresh from server)
   */
  const checkStatus = async () => {
    try {
      setAppStatus(prev => ({ ...prev, isLoading: true, error: null }));

      const result = await AppStatusService.checkAppStatus();

      setAppStatus({
        maintenanceMode: result.maintenanceMode || false,
        maintenanceMessage: result.maintenanceMessage || '',
        updateRequired: result.updateRequired || false,
        updateMessage: result.updateMessage || '',
        storeUrl: result.storeUrl || '',
        currentVersion: result.currentVersion || '',
        availableVersion: result.availableVersion || '',
        bugsFixed: result.bugsFixed || '',
        improvements: result.improvements || '',
        isLoading: false,
        error: result.error || null
      });
    } catch (error) {
      setAppStatus(prev => ({
        ...prev,
        isLoading: false,
        error: error.message
      }));
    }
  };

  /**
   * Open app store for update
   */
  const openStore = async () => {
    if (appStatus.storeUrl) {
      await AppStatusService.openStore(appStatus.storeUrl);
    }
  };

  const contextValue = {
    // State
    maintenanceMode: appStatus.maintenanceMode,
    maintenanceMessage: appStatus.maintenanceMessage,
    updateRequired: appStatus.updateRequired,
    updateMessage: appStatus.updateMessage,
    storeUrl: appStatus.storeUrl,
    currentVersion: appStatus.currentVersion,
    availableVersion: appStatus.availableVersion,
    bugsFixed: appStatus.bugsFixed,
    improvements: appStatus.improvements,
    isLoading: appStatus.isLoading,
    error: appStatus.error,

    // Actions
    checkStatus,
    openStore,
    refreshStatus: () => checkStatus()
  };

  return (
    <AppStatusContext.Provider value={contextValue}>
      {children}
    </AppStatusContext.Provider>
  );
};

