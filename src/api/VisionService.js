// Google Cloud Vision API Service

import { handleApiError } from '../utils';
import ConfigService from '../services/ConfigService';

export class VisionService {
  static instance = null;
  
  constructor() {
    if (VisionService.instance) {
      return VisionService.instance;
    }
    VisionService.instance = this;
  }
  
  static getInstance() {
    if (!VisionService.instance) {
      VisionService.instance = new VisionService();
    }
    return VisionService.instance;
  }

  /**
   * Extract text from image using Google Cloud Vision API
   */
  async extractTextFromImage(imageData) {
    try {
      // Get Vision API config from ConfigService (cached or fetched)
      const visionConfig = await ConfigService.getVisionConfig();
      
      if (!visionConfig || !visionConfig.api_key || !visionConfig.base_url) {
        throw new Error('Google Cloud Vision API configuration not available. Please check your connection and try again.');
      }

      if (!imageData.base64) {
        throw new Error('Image base64 data is required');
      }

      const requestBody = {
        requests: [
          {
            image: {
              content: imageData.base64
            },
            features: [
              {
                type: 'TEXT_DETECTION'
              }
            ]
          }
        ]
      };

      // Build Vision API URL with API key
      const visionUrl = `${visionConfig.base_url}?key=${encodeURIComponent(visionConfig.api_key)}`;

      const response = await fetch(visionUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`Vision API Error: ${errorData.error?.message || 'Unknown error'}`);
      }

      const data = await response.json();
      
      if (!data.responses || data.responses.length === 0) {
        throw new Error('No response from Vision API');
      }

      const visionResponse = data.responses[0];
      
      if (visionResponse.error) {
        throw new Error(`Vision API Error: ${visionResponse.error.message}`);
      }

      // Extract text from textAnnotations
      if (visionResponse.textAnnotations && visionResponse.textAnnotations.length > 0) {
        const extractedText = visionResponse.textAnnotations[0].description;
        return extractedText;
      }

      // Fallback to fullTextAnnotation
      if (visionResponse.fullTextAnnotation) {
        const extractedText = visionResponse.fullTextAnnotation.text;
        return extractedText;
      }

      throw new Error('No text found in the image');
      
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }

  /**
   * Validate if the API key is configured
   */
  async isApiKeyConfigured() {
    try {
      const visionConfig = await ConfigService.getVisionConfig();
      return !!(visionConfig && visionConfig.api_key && visionConfig.base_url);
    } catch (error) {
      return false;
    }
  }

  /**
   * Get API configuration status
   */
  async getConfigurationStatus() {
    try {
      const visionConfig = await ConfigService.getVisionConfig();
      
      if (!visionConfig || !visionConfig.api_key || !visionConfig.base_url) {
        return {
          isConfigured: false,
          message: 'Google Cloud Vision API configuration not available. Please check your connection.'
        };
      }

      return {
        isConfigured: true,
        message: 'Google Cloud Vision API is configured and ready to use'
      };
    } catch (error) {
      return {
        isConfigured: false,
        message: error.message || 'Failed to check Vision API configuration'
      };
    }
  }
}

// Export singleton instance
export const visionService = VisionService.getInstance(); 