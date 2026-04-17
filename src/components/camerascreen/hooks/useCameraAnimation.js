import { useRef, useEffect } from 'react';
import { Animated } from 'react-native';

export const useCameraAnimation = (selectedImage, isProcessing) => {
  // Animation refs
  const blueButtonOpacity = useRef(new Animated.Value(1)).current;
  const blueButtonScale = useRef(new Animated.Value(1)).current;
  const greenButtonOpacity = useRef(new Animated.Value(0)).current;
  const greenButtonScale = useRef(new Animated.Value(0.8)).current;
  const dividerOpacity = useRef(new Animated.Value(1)).current;
  const dividerHeight = useRef(new Animated.Value(60)).current; // Height for divider container
  const buttonContainerHeight = useRef(new Animated.Value(100)).current; // Height for button container
  const imageAreaMarginBottom = useRef(new Animated.Value(20)).current; // Bottom margin for image area

  // Animation effect for button transitions
  useEffect(() => {
    if (isProcessing) {
      // Hide both buttons and divider when processing - collapse space
      Animated.parallel([
        Animated.timing(blueButtonOpacity, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(blueButtonScale, {
          toValue: 0.8,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(greenButtonOpacity, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(greenButtonScale, {
          toValue: 0.8,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
      
      // Separate animation for layout properties that can't use native driver
      Animated.parallel([
        Animated.timing(dividerOpacity, {
          toValue: 0,
          duration: 200,
          useNativeDriver: false,
        }),
        Animated.timing(dividerHeight, {
          toValue: 0,
          duration: 200,
          useNativeDriver: false,
        }),
        Animated.timing(buttonContainerHeight, {
          toValue: 0,
          duration: 200,
          useNativeDriver: false,
        }),
        Animated.timing(imageAreaMarginBottom, {
          toValue: 10,
          duration: 200,
          useNativeDriver: false,
        }),
      ]).start();
    } else if (selectedImage) {
      // Show green button when image is selected (not processing) - collapse divider
      Animated.parallel([
        Animated.timing(blueButtonOpacity, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(blueButtonScale, {
          toValue: 0.8,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(greenButtonOpacity, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.timing(greenButtonScale, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
      ]).start();
      
      // Separate animation for layout properties that can't use native driver
      Animated.parallel([
        Animated.timing(dividerOpacity, {
          toValue: 0,
          duration: 300,
          useNativeDriver: false,
        }),
        Animated.timing(dividerHeight, {
          toValue: 0,
          duration: 300,
          useNativeDriver: false,
        }),
        Animated.timing(buttonContainerHeight, {
          toValue: 100,
          duration: 300,
          useNativeDriver: false,
        }),
        Animated.timing(imageAreaMarginBottom, {
          toValue: 20,
          duration: 300,
          useNativeDriver: false,
        }),
      ]).start();
    } else {
      // Show blue button and divider when no image selected (not processing) - full space
      Animated.parallel([
        Animated.timing(blueButtonOpacity, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(blueButtonScale, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(greenButtonOpacity, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(greenButtonScale, {
          toValue: 0.8,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
      
      // Separate animation for layout properties that can't use native driver
      Animated.parallel([
        Animated.timing(dividerOpacity, {
          toValue: 1,
          duration: 300,
          useNativeDriver: false,
        }),
        Animated.timing(dividerHeight, {
          toValue: 60,
          duration: 300,
          useNativeDriver: false,
        }),
        Animated.timing(buttonContainerHeight, {
          toValue: 100,
          duration: 300,
          useNativeDriver: false,
        }),
        Animated.timing(imageAreaMarginBottom, {
          toValue: 20,
          duration: 300,
          useNativeDriver: false,
        }),
      ]).start();
    }
  }, [selectedImage, isProcessing]);

  return {
    blueButtonOpacity,
    blueButtonScale,
    greenButtonOpacity,
    greenButtonScale,
    dividerOpacity,
    dividerHeight,
    buttonContainerHeight,
    imageAreaMarginBottom,
  };
}; 