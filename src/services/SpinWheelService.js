import { API_CONFIG } from '../config/api';
import AsyncStorage from '@react-native-async-storage/async-storage';

class SpinWheelService {
  async claimSpinReward(coins) {
    try {
      const token = await AsyncStorage.getItem('@PadhaQ_token');
      if (!token) {
        return {
          success: false,
          message: 'Authentication required. Please login again.',
        };
      }

      const response = await fetch(
        `${API_CONFIG.WALLET.BASE_URL}${API_CONFIG.WALLET.ENDPOINTS.EARN_FROM_AD}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            coins: coins,
            type: 'spin_wheel',
            metadata: {
              source: 'spin_wheel',
              rewardType: 'spin_wheel',
            },
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        return {
          success: false,
          message: data.message || 'Failed to claim reward',
        };
      }

      return {
        success: true,
        message: data.message || `You earned ${coins} coins!`,
        data: data.data,
      };
    } catch (error) {
      console.error('SpinWheelService error:', error);
      return {
        success: false,
        message: 'Network error. Please check your connection and try again.',
      };
    }
  }
}

export default new SpinWheelService();

