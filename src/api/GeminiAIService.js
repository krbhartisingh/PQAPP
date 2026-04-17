// Gemini AI API Service

import { generateQuestionId, generateQuizId, handleApiError } from '../utils';
import ConfigService from '../services/ConfigService';

export class GeminiAIService {
  static instance = null;
  
  constructor() {
    if (GeminiAIService.instance) {
      return GeminiAIService.instance;
    }
    GeminiAIService.instance = this;
  }
  
  static getInstance() {
    if (!GeminiAIService.instance) {
      GeminiAIService.instance = new GeminiAIService();
    }
    return GeminiAIService.instance;
  }

  /**
   * Generate quiz questions from extracted text using Gemini AI API
   */
  async generateQuiz(extractedText, options) {
    try {
      // Get AI API config from ConfigService (should be default provider)
      const aiConfig = await ConfigService.getAIConfig();
      
      // Only proceed if provider is Gemini
      if (!aiConfig || aiConfig.provider !== 'gemini') {
        throw new Error('Gemini is not the configured default AI provider. Please configure Gemini as default in admin panel.');
      }

      if (!aiConfig.api_key || !aiConfig.base_url || !aiConfig.model) {
        throw new Error('Gemini API configuration is incomplete. Please check your connection and try again.');
      }

      if (!extractedText || extractedText.trim().length < 20) {
        throw new Error('Extracted text is too short to generate meaningful quiz questions');
      }

      const prompt = this.createQuizPrompt(extractedText, options);

      const requestBody = {
        contents: [
          {
            parts: [
              {
                text: prompt
              }
            ]
          }
        ],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 2000,
          topP: 0.8,
          topK: 10
        }
      };

      // Build Gemini API URL with API key
      const geminiUrl = `${aiConfig.base_url}?key=${encodeURIComponent(aiConfig.api_key)}`;

      const response = await fetch(geminiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(requestBody)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`Gemini API Error: ${errorData.error?.message || 'Unknown error'}`);
      }

      const data = await response.json();
      
      if (!data.candidates || data.candidates.length === 0) {
        throw new Error('No response from Gemini API');
      }

      const generatedContent = data.candidates[0].content.parts[0].text;
      const questions = this.parseQuizResponse(generatedContent);

      if (questions.length === 0) {
        throw new Error('Failed to generate valid quiz questions');
      }

      // Extract subject and topic from the first question (all questions should have the same)
      const subject = questions[0]?.subject || 'General';
      const topic = questions[0]?.topic || 'Quiz';
      
      // Create a more descriptive title
      const baseTitle = options.language === 'hindi' ? 'प्रश्नोत्तरी' : 'Quiz';
      const quizTitle = topic && topic !== 'Quiz' 
        ? `${baseTitle}: ${topic}` 
        : baseTitle;

      const timePerQuestion = options.timePerQuestion || 60;
      const totalDurationMinutes = Math.ceil((questions.slice(0, options.numberOfQuestions).length * timePerQuestion) / 60);

      const quiz = {
        id: generateQuizId(),
        title: quizTitle,
        subject: subject,
        topic: topic,
        questions: questions.slice(0, options.numberOfQuestions), // Limit to requested number
        createdAt: new Date().toISOString(),
        sourceText: extractedText,
        language: options.language,
        originalQuestionCount: options.numberOfQuestions,
        totalQuestions: questions.length,
        timePerQuestion: timePerQuestion,
        duration: totalDurationMinutes
      };

      return quiz;
      
    } catch (error) {throw new Error(handleApiError(error));
    }
  }

  /**
   * Create prompt for quiz generation
   */
  createQuizPrompt(text, options) {
    const languageInstructions = options.language === 'hindi' 
      ? 'Generate questions and options in Hindi (हिंदी). Use Devanagari script. The subject and topic names should also be in Hindi.'
      : 'Generate questions and options in English. The subject and topic names should be in English.';

    const questionCount = Math.max(5, Math.min(30, options.numberOfQuestions));
    const timePerQuestion = options.timePerQuestion || 60;
    const difficulty = options.difficulty || 'medium';

    const difficultyInstructions = {
      'basic': 'Create BASIC level questions that focus on fundamental concepts, definitions, and simple recall. Questions should be straightforward and suitable for beginners.',
      'medium': 'Create MEDIUM level questions that require understanding of concepts and their applications. Include some analytical thinking but keep complexity moderate.',
      'hard': 'Create HARD level questions that require deep understanding, critical thinking, and complex problem-solving. Include advanced concepts and multi-step reasoning.'
    };

    return `You are an expert question paper setter for competitive and board exams like UPSC, BPSC, NEET, JEE, Bihar Board Class 10th and 12th.

Your job is to:
1. **Clean the OCR text**: Remove line breaks, garbage characters, header/footer junk, and common OCR errors. Ensure it reads like clean academic content.
2. **Detect the subject** (e.g., Physics, Chemistry, History, Biology, Civics, Geography, Polity, Economics, Math, etc.) and the specific **topic or chapter name** based on the content.
3. **Understand the core concept** explained in the text.
4. **Generate exactly ${questionCount} high-quality MCQs** that test conceptual understanding, not just text recall.
5. **Time consideration**: Each question should be answerable within ${timePerQuestion} seconds, so make them appropriately challenging but not overly complex.
6. **Difficulty Level**: ${difficultyInstructions[difficulty]}

**CRITICAL QUESTION QUALITY RULES:**
- NEVER start questions with "According to the text/data/passage, what is..."
- NEVER use phrases like "Based on the given information..." or "From the text above..."
- Create questions that test UNDERSTANDING and APPLICATION, not just memorization
- Make questions sound like they came from real exam papers
- Test concepts, principles, relationships, and problem-solving skills
- Use direct, confident question phrasing
- Make questions challenging but fair
- Test both factual knowledge and analytical thinking

**GOOD QUESTION EXAMPLES:**
- "What is the primary function of mitochondria in a cell?"
- "Which of the following best describes the relationship between supply and demand?"
- "What would happen if the temperature is increased in this chemical reaction?"
- "Which principle explains the phenomenon described in the text?"

**BAD QUESTION EXAMPLES (AVOID THESE):**
- "According to the text, what is the function of mitochondria?"
- "Based on the given information, which statement is correct?"
- "From the passage above, what can be inferred?"

${languageInstructions}

✅ **Response Format (for easy app parsing):**

Subject: <Subject Name>
Topic: <Detected Topic Name>
Quiz:
Q1. <Question text>
A) <Option A>
B) <Option B>
C) <Option C>
D) <Option D>
Answer: <Correct Option Letter>

Q2. <Question text>
A) <Option A>
B) <Option B>
C) <Option C>
D) <Option D>
Answer: <Correct Option Letter>

... (continue for all ${questionCount} questions)

📌 Now process the following OCR-extracted content:

"""
${text}
"""`;
  }

  /**
   * Parse Gemini response to extract quiz questions
   */
  parseQuizResponse(response) {
    try {
      // Try to parse the new structured format first
      const structuredQuiz = this.parseStructuredQuizResponse(response);
      if (structuredQuiz.length > 0) {
        return structuredQuiz;
      }

      // Fallback: Try to extract JSON from response (for backward compatibility)
      const jsonMatch = response.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        const parsedData = JSON.parse(jsonMatch[0]);
        
        if (Array.isArray(parsedData)) {
          return parsedData.map((item) => ({
            id: generateQuestionId(),
            question: item.question || '',
            options: item.options || [],
            correctAnswer: item.correctAnswer || 0,
            explanation: item.explanation || ''
          })).filter(q => 
            q.question && 
            q.options.length === 4 && 
            q.correctAnswer >= 0 && 
            q.correctAnswer < 4
          );
        }
      }

      // Last fallback: try to parse line by line
      return this.parseQuizResponseFallback(response);
      
    } catch (error) {// Fallback: try to parse line by line
      return this.parseQuizResponseFallback(response);
    }
  }

  /**
   * Parse the new structured quiz response format
   */
  parseStructuredQuizResponse(response) {
    const questions = [];
    const lines = response.split('\n').map(line => line.trim()).filter(line => line);
    
    let subject = '';
    let topic = '';
    let currentQuestion = null;
    let currentOptions = [];
    let currentAnswer = '';
    
    for (const line of lines) {
      
      // Parse subject
      if (line.startsWith('Subject:')) {
        subject = line.replace('Subject:', '').trim();
        continue;
      }
      
      // Parse topic
      if (line.startsWith('Topic:')) {
        topic = line.replace('Topic:', '').trim();
        continue;
      }
      
      // Skip "Quiz:" header
      if (line === 'Quiz:') {
        continue;
      }
      
      // Parse question
      if (line.match(/^Q\d+\./)) {
        // Save previous question if complete
        if (currentQuestion && currentOptions.length === 4 && currentAnswer) {
          const answerIndex = currentAnswer.charCodeAt(0) - 'A'.charCodeAt(0);
          questions.push({
            id: generateQuestionId(),
            question: currentQuestion,
            options: [...currentOptions],
            correctAnswer: Math.max(0, Math.min(3, answerIndex)),
            explanation: `Subject: ${subject}, Topic: ${topic}`,
            subject: subject,
            topic: topic
          });
        }
        
        // Start new question
        currentQuestion = line.replace(/^Q\d+\.\s*/, '');
        currentOptions = [];
        currentAnswer = '';
        continue;
      }
      
      // Parse options
      if (line.match(/^[A-D]\)/)) {
        const optionText = line.replace(/^[A-D]\)\s*/, '');
        currentOptions.push(optionText);
        continue;
      }
      
      // Parse answer
      if (line.startsWith('Answer:')) {
        const answerMatch = line.match(/Answer:\s*([A-D])/i);
        if (answerMatch) {
          currentAnswer = answerMatch[1].toUpperCase();
        }
        continue;
      }
    }
    
    // Save last question
    if (currentQuestion && currentOptions.length === 4 && currentAnswer) {
      const answerIndex = currentAnswer.charCodeAt(0) - 'A'.charCodeAt(0);
      questions.push({
        id: generateQuestionId(),
        question: currentQuestion,
        options: [...currentOptions],
        correctAnswer: Math.max(0, Math.min(3, answerIndex)),
        explanation: `Subject: ${subject}, Topic: ${topic}`,
        subject: subject,
        topic: topic
      });
    }
    
    return questions;
  }

  /**
   * Fallback parser for quiz response
   */
  parseQuizResponseFallback(response) {
    const questions = [];
    const lines = response.split('\n');
    
    let currentQuestion = {};
    let currentOptions = [];
    
    for (const line of lines) {
      const trimmed = line.trim();
      
      if (trimmed.match(/^\d+\./)) {
        // Save previous question if complete
        if (currentQuestion.question && currentOptions.length === 4) {
          questions.push({
            id: generateQuestionId(),
            question: currentQuestion.question,
            options: currentOptions,
            correctAnswer: currentQuestion.correctAnswer || 0,
            explanation: currentQuestion.explanation || ''
          });
        }
        
        // Start new question
        currentQuestion = {
          question: trimmed.replace(/^\d+\.\s*/, '')
        };
        currentOptions = [];
      } else if (trimmed.match(/^[A-D]\)/)) {
        // Option line
        const optionText = trimmed.replace(/^[A-D]\)\s*/, '');
        currentOptions.push(optionText);
      } else if (trimmed.toLowerCase().includes('answer:')) {
        // Answer line
        const answerMatch = trimmed.match(/answer:\s*([A-D])/i);
        if (answerMatch) {
          currentQuestion.correctAnswer = answerMatch[1].charCodeAt(0) - 'A'.charCodeAt(0);
        }
      }
    }
    
    // Save last question
    if (currentQuestion.question && currentOptions.length === 4) {
      questions.push({
        id: generateQuestionId(),
        question: currentQuestion.question,
        options: currentOptions,
        correctAnswer: currentQuestion.correctAnswer || 0,
        explanation: currentQuestion.explanation || ''
      });
    }
    
    return questions;
  }

  /**
   * Check if API configuration is available (deprecated - use ConfigService directly)
   * @deprecated Use ConfigService.getAIConfig() instead
   */
  async isApiKeyConfigured() {
    try {
      const aiConfig = await ConfigService.getAIConfig();
      return !!(aiConfig && aiConfig.provider === 'gemini' && aiConfig.api_key);
    } catch (error) {
      return false;
    }
  }

  /**
   * Get API configuration status (deprecated - use ConfigService directly)
   * @deprecated Use ConfigService.getAIConfig() instead
   */
  async getConfigurationStatus() {
    try {
      const aiConfig = await ConfigService.getAIConfig();
      if (!aiConfig || aiConfig.provider !== 'gemini' || !aiConfig.api_key) {
        return {
          isConfigured: false,
          message: 'Gemini API configuration not available. Keys are fetched from server.'
        };
      }

      return {
        isConfigured: true,
        message: 'Gemini API is configured and ready to use'
      };
    } catch (error) {
      return {
        isConfigured: false,
        message: `Gemini API configuration error: ${error.message}`
      };
    }
  }
}

// Export singleton instance
export const geminiAIService = GeminiAIService.getInstance();
