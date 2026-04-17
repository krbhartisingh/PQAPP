import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  Dimensions,
  Alert,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import Icon from 'react-native-vector-icons/MaterialIcons';
import CustomAppBar from '../components/CustomAppBar';
import CustomAlert from '../components/ui/CustomAlert';
import SubscriptionService from '../services/SubscriptionService';
import { AuthService } from '../services/AuthService';
import { COLORS } from '../constants/theme';
import RazorpayCheckout from 'react-native-razorpay';

import logo from '../../assets/images/padhaq-logo.png';

const { width } = Dimensions.get('window');

const SubscriptionScreen = ({ navigation, hideAppBar = false }) => {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(true);
  const [plans, setPlans] = useState([]);
  const [currentSubscription, setCurrentSubscription] = useState(null);
  const [purchasing, setPurchasing] = useState(false);
  const [paymentAlert, setPaymentAlert] = useState({
    visible: false,
    title: '',
    message: '',
    type: 'info',
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      // Load plans and current subscription in parallel
      const [plansResult, subscriptionResult] = await Promise.all([
        SubscriptionService.getPlans(),
        SubscriptionService.getCurrentSubscription()
      ]);

      if (plansResult.success) {
        setPlans(plansResult.data);
      }

      if (subscriptionResult.success) {
        setCurrentSubscription(subscriptionResult.data.subscription);
      }
    } catch (error) {
      console.error('Error loading subscription data:', error);
      setPaymentAlert({
        visible: true,
        title: t('subscription.error'),
        message: t('subscription.failedToLoadPlans'),
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  const handlePurchase = async (plan) => {
    if (plan.planId === 'free') {
      setPaymentAlert({
        visible: true,
        title: t('subscription.freePlan'),
        message: t('subscription.alreadyOnFreePlan'),
        type: 'info',
      });
      return;
    }

    if (currentSubscription?.isActive && currentSubscription.type === plan.planId) {
      setPaymentAlert({
        visible: true,
        title: t('subscription.activePlan'),
        message: t('subscription.alreadyHaveActivePlan'),
        type: 'info',
      });
      return;
    }

    setPurchasing(true);

    try {
      // Create Razorpay order
      const orderResult = await SubscriptionService.createOrder(plan.planId);

      if (!orderResult.success) {
        setPaymentAlert({
          visible: true,
          title: t('subscription.error'),
          message: orderResult.error || t('subscription.failedToCreateOrder'),
          type: 'error',
        });
        setPurchasing(false);
        return;
      }

      const { orderId, amount, currency, planDetails, razorpayKeyId } = orderResult.data;

      // Get current user information for Razorpay prefill
      const currentUser = await AuthService.getCurrentUser();
      
      // Format phone number for Razorpay (remove +91 or country code, keep only 10 digits)
      let formattedPhone = '';
      if (currentUser?.phone) {
        // Remove any non-digit characters and country code
        formattedPhone = currentUser.phone.replace(/\D/g, '');
        // If it starts with 91 (India country code), remove it
        if (formattedPhone.startsWith('91') && formattedPhone.length === 12) {
          formattedPhone = formattedPhone.substring(2);
        }
        // Ensure it's 10 digits
        if (formattedPhone.length > 10) {
          formattedPhone = formattedPhone.substring(formattedPhone.length - 10);
        }
      }

      // Open Razorpay payment
      const options = {
        description: planDetails.displayName,
        image: 'https://res.cloudinary.com/dimqgbm0q/image/upload/v1767466330/padhaq-logo_zjmtie.png', // Add your logo URL
        currency: currency,
        key: razorpayKeyId,
        amount: amount,
        name: 'PadhaQ',
        order_id: orderId,
        prefill: {
          email: currentUser?.email || '',
          contact: formattedPhone || '',
          name: currentUser?.name || ''
        },
        theme: { color: COLORS.primary }
      };

      RazorpayCheckout.open(options).then(async (data) => {
        // Payment success
        console.log('Payment success:', data);

        // Verify payment on backend
        const verifyResult = await SubscriptionService.verifyPayment({
          orderId: data.razorpay_order_id,
          paymentId: data.razorpay_payment_id,
          signature: data.razorpay_signature,
          planId: plan.planId
        });

        setPurchasing(false);

        if (verifyResult.success) {
          setPaymentAlert({
            visible: true,
            title: t('subscription.success'),
            message: t('subscription.paymentSuccessMessage'),
            type: 'success',
          });
          // Reload data after showing success alert
          loadData();
        } else {
          setPaymentAlert({
            visible: true,
            title: t('subscription.error'),
            message: t('subscription.paymentFailedMessage'),
            type: 'error',
          });
        }
      }).catch((error) => {
        // Payment cancelled or failed
        setPurchasing(false);
        console.log('Payment error:', error);
        
        if (error.code === RazorpayCheckout.PAYMENT_CANCELLED) {
          setPaymentAlert({
            visible: true,
            title: t('subscription.paymentCancelled'),
            message: t('subscription.paymentCancelledMessage'),
            type: 'warning',
          });
        } else {
          setPaymentAlert({
            visible: true,
            title: t('subscription.paymentFailed'),
            message: t('subscription.paymentFailedMessage'),
            type: 'error',
          });
        }
      });

    } catch (error) {
      setPurchasing(false);
      console.error('Purchase error:', error);
      setPaymentAlert({
        visible: true,
        title: t('subscription.error'),
        message: t('subscription.paymentFailedMessage'),
        type: 'error',
      });
    }
  };

  const renderPlanCard = (plan) => {
    const isCurrentPlan = currentSubscription?.type === plan.planId && currentSubscription?.isActive;
    const isFree = plan.planId === 'free';

    return (
      <View
        key={plan.planId}
        style={[
          styles.planCard,
          isCurrentPlan && styles.currentPlanCard,
          plan.popular && styles.popularCard
        ]}
      >
        {plan.popular && (
          <View style={styles.popularBadge}>
            <Icon name="star" size={14} color="#FFD700" />
            <Text style={styles.popularText}>Most Popular</Text>
          </View>
        )}

        <View style={[styles.planIconContainer, { backgroundColor: `${plan.color}20` }]}>
          <Icon name={plan.icon} size={36} color={plan.color} />
        </View>

        <Text style={styles.planName}>{plan.displayName}</Text>
        <Text style={styles.planDescription}>{plan.description}</Text>

        <View style={styles.priceContainer}>
          {isFree ? (
            <Text style={styles.freeText}>Free</Text>
          ) : (
            <>
              <Text style={styles.currency}>₹</Text>
              <Text style={styles.price}>{plan.price.inr}</Text>
              <Text style={styles.duration}>/{plan.duration.unit}</Text>
            </>
          )}
        </View>

        {/* Features */}
        <View style={styles.featuresContainer}>
          {plan.benefits.map((benefit, index) => (
            <View key={index} style={styles.featureRow}>
              <Icon name="check-circle" size={18} color={plan.color} />
              <Text style={styles.featureText}>{benefit}</Text>
            </View>
          ))}
          
          {/* Ad-Free Experience Feature Indicator */}
          {plan.features?.adFreeExperience && (
            <View style={styles.featureRow}>
              <Icon name="block" size={18} color={plan.color} />
              <Text style={styles.featureText}>Ad-Free Experience (No ads will be shown)</Text>
            </View>
          )}
        </View>

        {/* Striped Out Features */}
        {plan.stripedOut && plan.stripedOut.length > 0 && (
          <View style={styles.stripedOutContainer}>
            {plan.stripedOut.map((feature, index) => (
              <View key={index} style={styles.featureRow}>
                <Icon name="cancel" size={18} color="#ccc" />
                <Text style={[styles.featureText, styles.stripedOutText]}>{feature}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Action Button */}
        <TouchableOpacity
          style={[
            styles.selectButton,
            isCurrentPlan && styles.currentPlanButton,
            { backgroundColor: isCurrentPlan ? '#e8e8e8' : plan.color }
          ]}
          onPress={() => handlePurchase(plan)}
          disabled={isCurrentPlan || purchasing}
        >
          {purchasing ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Text style={[styles.selectButtonText, isCurrentPlan && styles.currentPlanButtonText]}>
              {isCurrentPlan ? 'Current Plan' : isFree ? 'Get Started' : 'Subscribe Now'}
            </Text>
          )}
        </TouchableOpacity>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.container}>
        {!hideAppBar && (
          <CustomAppBar
            title={t('navigation.subscription')}
            onBackPress={() => navigation.goBack()}
            showBackButton={true}
          />
        )}
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Loading plans...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {!hideAppBar && (
        <CustomAppBar
          title={t('navigation.subscription')}
          onBackPress={() => navigation.goBack()}
          showBackButton={true}
        />
      )}

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Choose Your Plan</Text>
          <Text style={styles.headerSubtitle}>
            Unlock premium features and take your learning to the next level
          </Text>
        </View>

        {/* Plans */}
        <View style={styles.plansContainer}>
          {(() => {
            // If user has an active subscription (not free), show only that plan
            if (currentSubscription?.isActive && currentSubscription.type !== 'free') {
              const activePlan = plans.find(plan => plan.planId === currentSubscription.type);
              return activePlan ? renderPlanCard(activePlan) : null;
            }
            // Otherwise, show all plans
            return plans.map(plan => renderPlanCard(plan));
          })()}
        </View>

        {/* Footer Note */}
        <View style={styles.footerNote}>
          <Icon name="info-outline" size={20} color="#666" />
          <Text style={styles.footerText}>
            All plans include access to our core features. Cancel anytime.
          </Text>
        </View>
      </ScrollView>

      {/* Payment Alert */}
      <CustomAlert
        visible={paymentAlert.visible}
        title={paymentAlert.title}
        message={paymentAlert.message}
        type={paymentAlert.type}
        buttons={[
          {
            text: t('common.ok'),
            onPress: () => {},
          },
        ]}
        onDismiss={() => setPaymentAlert({ ...paymentAlert, visible: false })}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#666',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 100, // Extra padding to account for tab bar and banner ad
  },
  header: {
    alignItems: 'center',
    marginBottom: 24,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  plansContainer: {
    gap: 16,
  },
  planCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    borderWidth: 2,
    borderColor: '#e8e8e8',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  currentPlanCard: {
    borderColor: COLORS.primary,
    borderWidth: 2,
  },
  popularCard: {
    borderColor: '#FFD700',
    transform: [{ scale: 1.02 }],
  },
  popularBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF9E6',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 4,
  },
  popularText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#D4AF37',
  },
  planIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  planName: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 8,
  },
  planDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
    lineHeight: 20,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 20,
  },
  freeText: {
    fontSize: 32,
    fontWeight: '700',
    color: '#4CAF50',
  },
  currency: {
    fontSize: 24,
    fontWeight: '600',
    color: '#1a1a1a',
  },
  price: {
    fontSize: 40,
    fontWeight: '700',
    color: '#1a1a1a',
  },
  duration: {
    fontSize: 16,
    color: '#666',
    marginLeft: 4,
  },
  featuresContainer: {
    marginBottom: 12,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    gap: 8,
  },
  featureText: {
    fontSize: 14,
    color: '#1a1a1a',
    flex: 1,
  },
  stripedOutContainer: {
    marginBottom: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  stripedOutText: {
    color: '#999',
    textDecorationLine: 'line-through',
  },
  selectButton: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  currentPlanButton: {
    backgroundColor: '#e8e8e8',
  },
  selectButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  currentPlanButtonText: {
    color: '#666',
  },
  footerNote: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginTop: 24,
    gap: 12,
  },
  footerText: {
    flex: 1,
    fontSize: 12,
    color: '#666',
    lineHeight: 18,
  },
});

export default SubscriptionScreen;

