import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import Svg, { Path, Text as SvgText, G } from 'react-native-svg';
import Icon from 'react-native-vector-icons/MaterialIcons';
import CustomAppBar from '../components/CustomAppBar';
import CustomAlert from '../components/ui/CustomAlert';
import { COLORS } from '../constants/theme';
import SpinWheelService from '../services/SpinWheelService';

const { width } = Dimensions.get('window');
const WHEEL_SIZE = Math.min(width * 0.85, 350);
const CENTER = WHEEL_SIZE / 2;
const RADIUS = WHEEL_SIZE / 2 - 10;

// Prize segments: [coins, color, label]
const PRIZES = [
  { coins: 100, color: '#FF6B6B', label: '100' },
  { coins: 50, color: '#4ECDC4', label: '50' },
  { coins: 25, color: '#FFD93D', label: '25' },
  { coins: 10, color: '#95E1D3', label: '10' },
  { coins: 5, color: '#F38181', label: '5' },
  { coins: 15, color: '#AA96DA', label: '15' },
  { coins: 30, color: '#FCBAD3', label: '30' },
  { coins: 75, color: '#FFD93D', label: '75' },
];

const SpinWheelScreen = ({ navigation }) => {
  const [isSpinning, setIsSpinning] = useState(false);
  const [wonCoins, setWonCoins] = useState(null);
  const [isClaiming, setIsClaiming] = useState(false);
  const [showAlert, setShowAlert] = useState(false);
  const [alertTitle, setAlertTitle] = useState('');
  const [alertMessage, setAlertMessage] = useState('');
  const [alertType, setAlertType] = useState('success');
  const [isClaimResult, setIsClaimResult] = useState(false); // Track if this is the claim result alert
  const spinValue = useRef(new Animated.Value(0)).current;
  const rotation = useRef(0);

  const sliceAngle = (2 * Math.PI) / PRIZES.length;

  const createSegmentPath = (index) => {
    const startAngle = index * sliceAngle - Math.PI / 2;
    const endAngle = startAngle + sliceAngle;

    const x1 = CENTER + RADIUS * Math.cos(startAngle);
    const y1 = CENTER + RADIUS * Math.sin(startAngle);
    const x2 = CENTER + RADIUS * Math.cos(endAngle);
    const y2 = CENTER + RADIUS * Math.sin(endAngle);

    const largeArcFlag = sliceAngle > Math.PI ? 1 : 0;

    return `M ${CENTER} ${CENTER} L ${x1} ${y1} A ${RADIUS} ${RADIUS} 0 ${largeArcFlag} 1 ${x2} ${y2} Z`;
  };

  const getTextPosition = (index) => {
    const angle = index * sliceAngle - Math.PI / 2 + sliceAngle / 2;
    const textRadius = RADIUS * 0.65;
    const x = CENTER + textRadius * Math.cos(angle);
    const y = CENTER + textRadius * Math.sin(angle);
    // Text should be rotated to align with the segment
    const textRotation = (angle * 180) / Math.PI;
    return { x, y, rotation: textRotation };
  };

  const spinWheel = () => {
    if (isSpinning) return;

    setIsSpinning(true);
    setWonCoins(null);

    // Random rotation (multiple full spins + random angle)
    const spins = 5 + Math.random() * 3; // 5-8 full spins
    const randomAngle = Math.random() * 2 * Math.PI;
    const totalRotation = rotation.current + spins * 2 * Math.PI + randomAngle;

    // Calculate which prize was won based on where the pointer (top) points
    // Pointer is fixed at top (pointing down at -π/2)
    // Segments are drawn starting from -π/2 for index 0, going clockwise
    // When wheel rotates clockwise by totalRotation, segments move clockwise
    // 
    // After rotation, segment i (which started at -π/2 + i*sliceAngle) 
    // is now at position: -π/2 + i*sliceAngle + totalRotation
    // Pointer is at -π/2, so we need: -π/2 + i*sliceAngle + totalRotation = -π/2 (mod 2π)
    // Simplifying: i*sliceAngle + totalRotation = 0 (mod 2π)
    // So: i*sliceAngle = -totalRotation (mod 2π)
    // But pointer points to segment CENTER, not edge, so add sliceAngle/2
    // i*sliceAngle + sliceAngle/2 = -totalRotation (mod 2π)
    // i*sliceAngle = -totalRotation - sliceAngle/2 (mod 2π)
    
    rotation.current = totalRotation;

    Animated.timing(spinValue, {
      toValue: totalRotation,
      duration: 3000,
      useNativeDriver: true,
    }).start(() => {
      setIsSpinning(false);
      
      // Calculate prize AFTER animation completes using final rotation
      // React Native rotates counter-clockwise, so positive rotation goes CCW
      // But our segments are drawn clockwise from top
      // So we need to invert the rotation direction
      const finalRotation = totalRotation % (2 * Math.PI);
      const normalizedRotation = (finalRotation + 2 * Math.PI) % (2 * Math.PI);
      
      // Pointer is at top (-π/2)
      // Segments are drawn clockwise: index 0 starts at -π/2
      // Segment i center: -π/2 + i*sliceAngle + sliceAngle/2
      // After CCW rotation by θ, segment moves CCW, so its position becomes:
      //   -π/2 + i*sliceAngle + sliceAngle/2 - θ
      // (Negative because CCW rotation moves segments in opposite direction)
      // We want this to equal -π/2 (pointer position)
      // So: -π/2 + i*sliceAngle + sliceAngle/2 - θ = -π/2 (mod 2π)
      // Simplifying: i*sliceAngle + sliceAngle/2 - θ = 0 (mod 2π)
      // i*sliceAngle = θ - sliceAngle/2 (mod 2π)
      
      const angleToSegment = (normalizedRotation - sliceAngle / 2 + 2 * Math.PI) % (2 * Math.PI);
      let prizeIndex = Math.floor(angleToSegment / sliceAngle) % PRIZES.length;
      
      // Ensure valid index
      if (prizeIndex < 0) prizeIndex = (prizeIndex + PRIZES.length) % PRIZES.length;
      prizeIndex = prizeIndex % PRIZES.length;
      
      const selectedPrize = PRIZES[prizeIndex];
      
      setWonCoins(selectedPrize.coins);
      // Show alert immediately when coins are won
      setIsClaimResult(false);
      setAlertType('success');
      setAlertTitle('🎉 You Won!');
      setAlertMessage(`Congratulations! You won ${selectedPrize.coins} coins!`);
      setShowAlert(true);
    });
  };


  const handleClaimPrize = async () => {
    if (!wonCoins) return;

    setShowAlert(false); // Close the win alert first
    setIsClaiming(true);
    
    try {
      const result = await SpinWheelService.claimSpinReward(wonCoins);
      setIsClaimResult(true); // Mark as claim result alert
      if (result.success) {
        setAlertType('success');
        setAlertTitle('Congratulations! 🎉');
        setAlertMessage(`You won ${wonCoins} coins! They have been added to your wallet.`);
        setShowAlert(true);
      } else {
        setAlertType('error');
        setAlertTitle('Oops!');
        setAlertMessage(result.message || 'Failed to claim reward. Please try again.');
        setShowAlert(true);
      }
    } catch (error) {
      console.error('Error claiming spin reward:', error);
      setIsClaimResult(true);
      setAlertType('error');
      setAlertTitle('Error');
      setAlertMessage('Something went wrong. Please try again.');
      setShowAlert(true);
    } finally {
      setIsClaiming(false);
    }
  };

  const handleAlertDismiss = () => {
    setShowAlert(false);
    // If it's the final success message after claiming, reset and go back
    if (isClaimResult && alertType === 'success') {
      setWonCoins(null);
      rotation.current = 0;
      spinValue.setValue(0);
      setIsClaimResult(false);
      navigation.goBack();
    }
    // If user dismisses the win alert without claiming (Cancel button), reset the wheel
    if (!isClaimResult && wonCoins) {
      setWonCoins(null);
      rotation.current = 0;
      spinValue.setValue(0);
    }
  };

  const spinRotation = spinValue.interpolate({
    inputRange: [0, 2 * Math.PI],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <View style={styles.container}>
      <CustomAppBar
        title="Spin Wheel"
        onBackPress={() => navigation.goBack()}
        showBackButton={true}
      />

      <View style={styles.content}>
        <View style={styles.header}>
          <Icon name="casino" size={48} color={COLORS.primary} />
          <View style={styles.headerTextContainer}>
            <Text style={styles.title}>Spin to Win!</Text>
            <Text style={styles.subtitle}>Win coins from 5 to 100</Text>
          </View>
        </View>

        <View style={styles.wheelContainer}>
          {/* Pointer */}
          <View style={styles.pointer}>
            <View style={styles.pointerTriangle} />
            <Icon name="arrow-drop-down" size={32} color="#FF6B6B" />
          </View>

          {/* SVG Wheel */}
          <Animated.View
            style={[
              styles.wheelWrapper,
              {
                transform: [{ rotate: spinRotation }],
              },
            ]}
          >
            <Svg width={WHEEL_SIZE} height={WHEEL_SIZE} viewBox={`0 0 ${WHEEL_SIZE} ${WHEEL_SIZE}`}>
              {/* Draw segments */}
              {PRIZES.map((prize, index) => (
                <G key={index}>
                  <Path
                    d={createSegmentPath(index)}
                    fill={prize.color}
                    stroke="#FFF"
                    strokeWidth="2"
                  />
                  <G
                    transform={`translate(${getTextPosition(index).x}, ${getTextPosition(index).y}) rotate(${getTextPosition(index).rotation})`}
                  >
                    <SvgText
                      x={0}
                      y={0}
                      fontSize="20"
                      fontWeight="700"
                      fill="#FFF"
                      textAnchor="middle"
                      alignmentBaseline="middle"
                      textShadowColor="rgba(0, 0, 0, 0.5)"
                    >
                      {prize.label}
                    </SvgText>
                  </G>
                </G>
              ))}
              {/* Center circle */}
              <Path
                d={`M ${CENTER} ${CENTER} m -${RADIUS * 0.2} 0 a ${RADIUS * 0.2} ${RADIUS * 0.2} 0 1 0 ${RADIUS * 0.4} 0 a ${RADIUS * 0.2} ${RADIUS * 0.2} 0 1 0 -${RADIUS * 0.4} 0`}
                fill="#FFF"
                stroke={COLORS.primary}
                strokeWidth="4"
              />
            </Svg>
            {/* Center icon overlay */}
            <View style={styles.centerCircle}>
              <Icon name="casino" size={28} color={COLORS.primary} />
            </View>
          </Animated.View>
        </View>

        {!wonCoins && !showAlert && (
          <TouchableOpacity
            style={[styles.spinButton, isSpinning && styles.spinButtonDisabled]}
            onPress={spinWheel}
            disabled={isSpinning}
          >
            {isSpinning ? (
              <ActivityIndicator color="#FFF" />
            ) : (
              <>
                <Icon name="casino" size={24} color="#FFF" />
                <Text style={styles.spinButtonText}>Spin Wheel</Text>
              </>
            )}
          </TouchableOpacity>
        )}

        <View style={styles.infoContainer}>
          <Icon name="info" size={16} color="#666" />
          <Text style={styles.infoText}>
            Spin the wheel once per day to win coins!
          </Text>
        </View>
      </View>

      {/* Custom Alert Modal */}
      <CustomAlert
        visible={showAlert}
        title={alertTitle}
        message={alertMessage}
        type={alertType}
        buttons={
          !isClaimResult && wonCoins
            ? [
                {
                  text: 'Cancel',
                  style: 'cancel',
                  onPress: handleAlertDismiss,
                },
                {
                  text: isClaiming ? 'Claiming...' : 'Claim',
                  onPress: handleClaimPrize,
                },
              ]
            : [
                {
                  text: alertType === 'success' ? 'Awesome!' : 'Try Again',
                  onPress: handleAlertDismiss,
                },
              ]
        }
        onDismiss={handleAlertDismiss}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-start',
    padding: 20,
    paddingTop: 10,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 40,
    gap: 16,
    width: '100%',
    paddingHorizontal: 20,
  },
  headerTextContainer: {
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  subtitle: {
    fontSize: 16,
    color: COLORS.textSecondary,
    marginTop: 5,
  },
  wheelContainer: {
    width: WHEEL_SIZE,
    height: WHEEL_SIZE,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 30,
    position: 'relative',
  },
  wheelWrapper: {
    width: WHEEL_SIZE,
    height: WHEEL_SIZE,
    borderRadius: WHEEL_SIZE / 2,
    borderWidth: 6,
    borderColor: COLORS.primary,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    backgroundColor: '#FFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  centerCircle: {
    position: 'absolute',
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#FFF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: COLORS.primary,
    zIndex: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  pointer: {
    position: 'absolute',
    top: -15,
    alignItems: 'center',
    zIndex: 20,
  },
  pointerTriangle: {
    width: 0,
    height: 0,
    borderLeftWidth: 15,
    borderRightWidth: 15,
    borderTopWidth: 20,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: '#FF6B6B',
    marginBottom: -5,
  },
  spinButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingHorizontal: 40,
    paddingVertical: 16,
    borderRadius: 30,
    gap: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  spinButtonDisabled: {
    opacity: 0.6,
  },
  spinButtonText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFF',
  },
  infoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 20,
    gap: 8,
  },
  infoText: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
});

export default SpinWheelScreen;
