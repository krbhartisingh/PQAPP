import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ImagePicker from 'react-native-image-crop-picker';
import { useTranslation } from 'react-i18next';
import Icon from 'react-native-vector-icons/MaterialIcons';

// Services
import ConfigService from '../../services/ConfigService';
import alertService from '../../services/AlertService';

// Components
import CustomAppBar from '../CustomAppBar';
import ImagePickerModal from '../camerascreen/ImagePickerModal';
import MathSolverTab from './MathSolverTab';
import HistoryScreen from './HistoryScreen';
import { COLORS } from '../../constants/theme';

// Ganitgya AI Theme Colors
const GANITGYA_COLORS = {
  primary: '#ff6b35', // Orange
  primaryLight: '#fff4f0',
  primaryDark: '#e85a28',
};

const GanitgyaaiScreen = ({ navigation }) => {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState('solver');
  const [mathText, setMathText] = useState('');
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  const [history, setHistory] = useState([]);
  const [showImagePicker, setShowImagePicker] = useState(false);

  const handleImageSelect = () => {
    setShowImagePicker(true);
  };

  const openCamera = async () => {
    setShowImagePicker(false);
    try {
      const image = await ImagePicker.openCamera({
        width: 1200,
        height: 1600,
        cropping: true,
        cropperToolbarTitle: 'Crop Problem Area',
        freeStyleCropEnabled: true,
        includeBase64: true,
        compressImageQuality: 0.8,
      });

      const base64 = `data:${image.mime};base64,${image.data}`;
      setImagePreview(base64);
    } catch (error) {
      // Handle user cancellation silently
      if (error.code === 'E_PICKER_CANCELLED') {
        return;
      }
      
      // Handle camera permission denied
      if (error.message && error.message.includes('camera permission')) {
        alertService.warning(
          'Camera Permission Required',
          'PadhaQ needs access to your camera to take photos. Please enable camera permission in your device settings.',
        );
        return;
      }
      
      // Handle other errors
      console.error('Camera error:', error);
      alertService.error(
        'Camera Error',
        error.message || 'Failed to open camera. Please try again.',
      );
    }
  };

  const openGallery = async () => {
    setShowImagePicker(false);
    try {
      const image = await ImagePicker.openPicker({
        width: 1200,
        height: 1600,
        cropping: true,
        cropperToolbarTitle: 'Crop Problem Area',
        freeStyleCropEnabled: true,
        includeBase64: true,
        compressImageQuality: 0.8,
      });

      const base64 = `data:${image.mime};base64,${image.data}`;
      setImagePreview(base64);
    } catch (error) {
      if (error.code !== 'E_PICKER_CANCELLED') {
        console.error('Gallery error:', error);
      }
    }
  };

  const solveMath = async () => {
    if (!mathText && !imagePreview) {
      return;
    }

    setLoading(true);
    setLoadingMessage(t('ganitgya.analyzing'));

    try {
      // Get Gemini API configuration from ConfigService
      setLoadingMessage(t('ganitgya.fetchingConfig'));
      const aiConfig = await ConfigService.getAIConfig();
      
      console.log('AI Config received:', {
        provider: aiConfig?.provider,
        model: aiConfig?.model,
        base_url: aiConfig?.base_url,
        has_api_key: !!aiConfig?.api_key
      });
      
      if (!aiConfig || !aiConfig.api_key) {
        throw new Error(t('ganitgya.apiKeyRequired'));
      }

      const systemPrompt = `You are GANITGYA.AI, an elite LaTeX Math Tutor. 
    1. Identify the mathematical problem.
    2. Provide the final answer in pure LaTeX format (without $ delimiters).
    3. Provide detailed steps with titles.
    4. CRITICAL: Every step's 'content' MUST be a valid LaTeX string.
    5. Do not use plain text inside LaTeX content; use \\text{...} if needed.
    6. IMPORTANT: Return ONLY valid JSON, no additional text before or after.
    7. Return JSON format: { "answer": "LaTeX_string", "steps": [{ "title": "Step Title", "content": "LaTeX_string" }] }`;

      const userPrompt = imagePreview
        ? `Solve this math problem from the image. Additional context: ${mathText || 'No additional context'}`
        : `Solve this math problem: ${mathText}`;

      // Build API endpoint - support both OpenAI and Gemini
      let endpoint, payload;
      
      if (aiConfig.provider === 'gemini' || !aiConfig.provider) {
        // Gemini API (default)
        // Build Gemini API URL with API key (same as GeminiAIService)
        endpoint = `${aiConfig.base_url}?key=${encodeURIComponent(aiConfig.api_key)}`;
        
        console.log('Using Gemini endpoint:', endpoint.replace(aiConfig.api_key, 'API_KEY_HIDDEN'));

        const parts = [{ text: userPrompt }];
        
        if (imagePreview) {
          const base64Data = imagePreview.split(',')[1];
          parts.push({
            inlineData: {
              mimeType: 'image/jpeg',
              data: base64Data,
            },
          });
        }

        payload = {
          contents: [{ parts }],
          systemInstruction: { parts: [{ text: systemPrompt }] },
          generationConfig: { 
            responseMimeType: 'application/json',
            temperature: 0.4,
          },
        };
      } else {
        // OpenAI API or other providers
        throw new Error('Only Gemini AI is currently supported for math solving');
      }

      console.log('Sending request to Gemini API...');
      setLoadingMessage(t('ganitgya.solvingProblem'));
      
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('API Error Response:', errorText);
        throw new Error(`API request failed: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      console.log('API Response:', JSON.stringify(data, null, 2));

      if (!data.candidates || !data.candidates[0]) {
        console.error('No candidates in response:', data);
        throw new Error('No response from AI. Please try again.');
      }

      const resultText = data.candidates[0].content?.parts?.[0]?.text;
      
      if (!resultText) {
        console.error('No text in response:', data.candidates[0]);
        throw new Error('Empty response from AI. Please try again.');
      }

      console.log('AI Response Text:', resultText);

      // Clean up the response text (remove markdown code blocks if present)
      let cleanedText = resultText.trim();
      if (cleanedText.startsWith('```json')) {
        cleanedText = cleanedText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      } else if (cleanedText.startsWith('```')) {
        cleanedText = cleanedText.replace(/```\n?/g, '').trim();
      }

      console.log('Cleaned Text:', cleanedText);

      // Try to parse JSON
      let parsed;
      try {
        parsed = JSON.parse(cleanedText);
      } catch (parseError) {
        console.error('JSON Parse Error:', parseError);
        console.error('Attempted to parse:', cleanedText);
        throw new Error('AI returned invalid format. Please try again with a clearer problem.');
      }

      // Validate the parsed response
      if (!parsed.answer || !Array.isArray(parsed.steps)) {
        console.error('Invalid response structure:', parsed);
        throw new Error('AI response missing required fields. Please try again.');
      }

      console.log('Successfully parsed solution:', parsed);

      // Navigate to results screen instead of showing inline
      navigation.navigate('GanitgyaaiResult', {
        solution: parsed,
        question: mathText || 'Image Input',
      });

      // Clear input after successful generation
      setMathText('');
      setImagePreview(null);
      
      // Add to history
      setHistory((prev) => [
        {
          q: mathText || 'Image Input',
          a: parsed.answer,
          date: new Date(),
        },
        ...prev,
      ]);
    } catch (error) {
      console.error('Error solving math:', error);
      // Navigate to error screen or show error inline
      navigation.navigate('GanitgyaaiResult', {
        solution: {
          error: error.message || t('ganitgya.analysisFailed'),
        },
        question: mathText || 'Image Input',
      });
      
      // Clear input
      setMathText('');
      setImagePreview(null);
    } finally {
      setLoading(false);
    }
  };

  const clearHistory = () => {
    setHistory([]);
  };

  const tabs = [
    { id: 'solver', label: t('ganitgya.mathSolver'), icon: 'calculate' },
    { id: 'history', label: t('ganitgya.history'), icon: 'history' },
  ];

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <CustomAppBar
        title={t('ganitgya.advancedMathSolver')}
        onBackPress={() => navigation.goBack()}
        showBackButton={true}
        backgroundColor={GANITGYA_COLORS.primary}
      />

      {/* Development Alert Bar */}
      <View style={styles.developmentBar}>
        <Icon name="construction" size={20} color="#fff" />
        <Text style={styles.developmentText}>This feature is currently in development</Text>
      </View>

      {/* Tab Content */}
      <View style={styles.content}>
        {activeTab === 'solver' ? (
          <MathSolverTab
            mathText={mathText}
            setMathText={setMathText}
            imagePreview={imagePreview}
            setImagePreview={setImagePreview}
            loading={loading}
            loadingMessage={loadingMessage}
            onImageSelect={handleImageSelect}
            onSolve={solveMath}
          />
        ) : (
          <HistoryScreen
            history={history}
            onClearHistory={clearHistory}
            navigation={navigation}
          />
        )}
      </View>

      {/* Bottom Tab Navigator */}
      <View style={[styles.tabBar, { paddingBottom: insets.bottom }]}>
        {tabs.map((tab) => (
          <TouchableOpacity
            key={tab.id}
            style={[styles.tabButton, activeTab === tab.id && styles.tabButtonActive]}
            onPress={() => setActiveTab(tab.id)}
            activeOpacity={0.7}
          >
            <Icon 
              name={tab.icon} 
              size={24} 
              color={activeTab === tab.id ? GANITGYA_COLORS.primary : '#94a3b8'} 
            />
            <Text style={[styles.tabLabel, activeTab === tab.id && styles.tabLabelActive]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ImagePickerModal
        isVisible={showImagePicker}
        onClose={() => setShowImagePicker(false)}
        onOpenCamera={openCamera}
        onOpenGallery={openGallery}
      />
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  developmentBar: {
    backgroundColor: '#ef4444', // Red color
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    gap: 8,
  },
  developmentText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  content: {
    flex: 1,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 8,
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    gap: 4,
  },
  tabButtonActive: {
    borderTopWidth: 2,
    borderTopColor: GANITGYA_COLORS.primary,
  },
  tabLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#94a3b8',
  },
  tabLabelActive: {
    color: GANITGYA_COLORS.primary,
  },
});

export default GanitgyaaiScreen;

