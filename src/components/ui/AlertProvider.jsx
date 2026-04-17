/**
 * AlertProvider - Global alert provider component
 * Wraps the app and provides alert functionality
 */

import React, { useState, useEffect } from 'react';
import { View } from 'react-native';
import CustomAlert from './CustomAlert';
import alertService from '../../services/AlertService';

const AlertProvider = ({ children }) => {
  const [alert, setAlert] = useState({
    visible: false,
    title: '',
    message: '',
    type: 'info',
    buttons: [],
  });

  useEffect(() => {
    const handleShow = (alertData) => {
      setAlert({
        ...alertData,
        visible: true,
      });
    };

    const handleHide = () => {
      setAlert((prev) => ({
        ...prev,
        visible: false,
      }));
    };

    alertService.on('show', handleShow);
    alertService.on('hide', handleHide);

    return () => {
      alertService.off('show', handleShow);
      alertService.off('hide', handleHide);
    };
  }, []);

  const handleDismiss = () => {
    alertService.hide();
  };

  return (
    <View style={{ flex: 1 }}>
      {children}
      <CustomAlert
        visible={alert.visible}
        title={alert.title}
        message={alert.message}
        type={alert.type}
        buttons={alert.buttons}
        onDismiss={handleDismiss}
      />
    </View>
  );
};

export default AlertProvider;

