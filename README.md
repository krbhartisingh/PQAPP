# PadhaQ - AI-Powered Quiz Generator App

A React Native mobile application that generates interactive quizzes from text extracted from images using AI (OpenAI/Gemini) and Google Cloud Vision API. Features complete authentication, quiz management, performance tracking, and wallet/credits system.

## 📱 Project Overview

PadhaQ is a comprehensive quiz generation platform designed for competitive exam preparation (SSC, Railway, BPSC, NEET, JEE, Banking, etc.). Users can scan study materials, extract text, and generate personalized quizzes instantly.

## ✨ Key Features

### 🔐 Authentication System
- **Phone-based Authentication**: OTP verification via SMS
- **Login/Register**: Secure authentication flow with validation
- **OTP Verification**: 6-digit OTP with bottom sheet UI
- **Session Management**: Secure token storage with AsyncStorage
- **Account Management**: Profile management, delete account with OTP verification
- **Referral System**: Referral codes for earning credits

### 📸 Image Text Extraction
- **Camera Integration**: Direct camera capture from device
- **Gallery Support**: Select images from device gallery
- **Image Cropping**: Built-in image cropping capabilities
- **OCR Processing**: Google Cloud Vision API for text extraction
- **Text Validation**: Ensures quality text extraction for quiz generation

### 🧠 AI-Powered Quiz Generation
- **Multiple AI Services**: OpenAI GPT-3.5-turbo and Google Gemini 2.0 Flash
- **Smart Quiz Creation**: Generates intelligent MCQ questions from extracted text
- **Customizable Options**: 
  - Number of questions (5 or 10)
  - Language selection (English/Hindi)
  - Difficulty levels
- **Detailed Explanations**: Provides explanations for correct answers
- **Quiz by Topic**: Generate quizzes by selecting exam, subject, topic, and time duration

### 🎯 Interactive Quiz Interface
- **Modern UI Design**: Clean, responsive interface with Material Design icons
- **Progress Tracking**: Real-time progress bar and question counter
- **Navigation Controls**: Next/previous question navigation
- **Answer Feedback**: Immediate visual feedback for correct/incorrect answers
- **Explanation Display**: Shows explanations after answering
- **Timer Support**: Time-limited quizzes with countdown timer
- **Review Mode**: Review all answers before submission
- **Skip Questions**: Mark questions for review and skip

### 📊 Performance & Analytics
- **Detailed Scoring**: Percentage score with correct/total breakdown
- **Performance Tracking**: Track learning progress over time
- **Quiz History**: Access all previous quizzes
- **Statistics Dashboard**: 
  - Total quizzes attempted
  - Average score
  - Total time spent
  - Streak days
- **Performance Charts**: Visual representation of progress

### 💰 Wallet & Credits System
- **Quiz Generation Credits**: Requires credits to generate quizzes
- **Credit Management**: Track credits and coins
- **Transaction History**: View all credit transactions
- **Referral Bonuses**: Earn credits through referrals

### 🔔 Notifications
- **Push Notifications**: Firebase Cloud Messaging integration
- **Local Notifications**: Notifee for in-app notifications
- **Notification Center**: View all notifications
- **Badge System**: Notification badges for unread count

### 📚 Quiz by Topic
- **Exam Selection**: JEE, NEET, CAT, GATE, SSC, Banking, UPSC, Class 10/11/12
- **Subject Selection**: Subject-specific quiz generation
- **Topic Selection**: Topic-wise quiz preparation
- **Language Selection**: English or Hindi
- **Time Selection**: Customizable quiz duration

## 🛠 Technology Stack

### Core Technologies
- **React Native**: 0.80.1 - Cross-platform mobile development
- **React**: 19.1.0 - UI library
- **JavaScript/JSX**: Core programming language
- **Node.js**: >=18

### Navigation
- **React Navigation**: v7
  - Stack Navigator
  - Bottom Tab Navigator
  - Custom navigation components

### State Management
- **React Context API**: Global state management (`AuthContext`)
- **React Hooks**: useState, useEffect, useContext, custom hooks

### Data Storage
- **SQLite**: Local database (`react-native-sqlite-storage`)
- **AsyncStorage**: Key-value storage (`@react-native-async-storage/async-storage`)

### Backend Services
- **Firebase**: 
  - App (`@react-native-firebase/app`)
  - Cloud Messaging (`@react-native-firebase/messaging`)
- **Backend API**: `https://padhaq.com/api`

### AI & Vision Services
- **Google Cloud Vision API**: Text extraction from images
- **OpenAI API**: GPT-3.5-turbo for quiz generation
- **Google Gemini API**: Gemini 2.0 Flash (alternative AI service)

### UI & Styling
- **React Native Vector Icons**: Icon library
- **React Native Reanimated**: Smooth animations
- **Safe Area Context**: Safe area handling
- **Custom Theme System**: Centralized theme constants

### Image Processing
- **React Native Image Picker**: Camera/gallery access
- **React Native Image Crop Picker**: Image cropping

### Notifications
- **Notifee**: Local notifications
- **Firebase Messaging**: Push notifications

## 📁 Project Structure

```
padhaq/
├── src/
│   ├── api/                      # External API integrations
│   │   ├── VisionService.js      # Google Cloud Vision API
│   │   ├── OpenAIService.js      # OpenAI API integration
│   │   ├── GeminiAIService.js    # Google Gemini API
│   │   └── DummyDataService.js   # Dummy data for testing
│   │
│   ├── components/               # Reusable UI components
│   │   ├── auth/                 # Auth-specific components
│   │   │   ├── OTPBottomSheet.jsx
│   │   │   └── index.js
│   │   ├── camerascreen/         # Camera screen components
│   │   │   ├── hooks/
│   │   │   │   ├── useCameraLogic.js
│   │   │   │   └── useCameraAnimation.js
│   │   │   ├── CameraScreen.jsx
│   │   │   ├── ActionButtons.jsx
│   │   │   ├── ImagePreview.jsx
│   │   │   ├── ProcessingOverlay.jsx
│   │   │   ├── ExtractedTextSection.jsx
│   │   │   ├── ImagePickerModal.jsx
│   │   │   └── RecentQuizzesSection.jsx
│   │   ├── quizby/               # Quiz by topic components
│   │   │   ├── ExamSelectionBottomSheet.jsx
│   │   │   ├── SubjectSelectionBottomSheet.jsx
│   │   │   ├── TopicSelectionBottomSheet.jsx
│   │   │   ├── LanguageSelectionBottomSheet.jsx
│   │   │   ├── TimeSelectionBottomSheet.jsx
│   │   │   └── QuizByTopicContent.jsx
│   │   ├── ui/                   # UI components
│   │   │   └── QuizCard.jsx
│   │   ├── CustomAppBar.jsx
│   │   ├── CustomBottomSheet.jsx
│   │   ├── CustomHomeAppBar.jsx
│   │   ├── CustomQuizAppBar.jsx
│   │   ├── CustomTabNavigator.jsx
│   │   ├── NotificationBadge.jsx
│   │   ├── NotificationCard.jsx
│   │   ├── QuizDetailsModal.jsx
│   │   └── QuizOptionsModal.jsx
│   │
│   ├── screens/                  # App screens
│   │   ├── auth/                 # Authentication screens
│   │   │   ├── LoginScreen.jsx
│   │   │   ├── RegisterScreen.jsx
│   │   │   └── index.js
│   │   ├── AboutScreen.jsx
│   │   ├── CameraScreen.jsx
│   │   ├── DeleteAccountScreen.jsx
│   │   ├── HelpSupportScreen.jsx
│   │   ├── NotificationScreen.jsx
│   │   ├── PerformanceScreen.jsx
│   │   ├── ProfileScreen.jsx
│   │   ├── QuizCompleteScreen.jsx
│   │   ├── QuizHistoryScreen.jsx
│   │   ├── QuizScreen.jsx
│   │   └── ReviewAnswersScreen.jsx
│   │
│   ├── services/                 # Business logic layer
│   │   ├── AsyncStorageService.js
│   │   ├── AuthService.js
│   │   ├── DatabaseInitService.js
│   │   ├── DatabaseService.js
│   │   ├── NotificationService.js
│   │   ├── PerformanceService.js
│   │   ├── ProfileService.js
│   │   ├── PushNotificationService.js
│   │   ├── QuizHistoryService.js
│   │   └── QuizService.js
│   │
│   ├── utils/                    # Utility functions
│   │   ├── authHelpers.js
│   │   ├── index.js
│   │   ├── NotificationUtils.js
│   │   └── validation.js
│   │
│   ├── context/                  # React Context providers
│   │   └── AuthContext.js
│   │
│   ├── constants/                # Constants and theme
│   │   └── theme.js              # COLORS, SIZES, FONTS, SHADOWS
│   │
│   ├── config/                   # Configuration files
│   │   └── api.js                # API endpoints and configuration
│   │
│   └── data/                     # Static data
│       └── examData.js           # Exam, subject, topic data
│
├── assets/                       # Images and assets
│   └── images/
│       ├── banner.png
│       ├── banner-transparent.png
│       └── padhaq-logo.png
│
├── android/                      # Android native code
├── ios/                          # iOS native code
├── App.tsx                       # Main app component
├── index.js                      # Entry point
├── package.json
└── README.md
```

## 🚀 Setup Instructions

### Prerequisites
- **Node.js**: v18 or higher
- **React Native Development Environment**: Set up following [React Native docs](https://reactnative.dev/docs/environment-setup)
- **Android Studio**: For Android development (Android SDK, emulator)
- **Xcode**: For iOS development (macOS only, iOS Simulator)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd padhaq
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure API Keys**
   
   Edit `src/config/api.js` and add your API keys:
   ```javascript
   export const API_CONFIG = {
     GOOGLE_CLOUD_VISION: {
       API_KEY: 'your-google-cloud-vision-api-key',
       BASE_URL: 'https://vision.googleapis.com/v1/images:annotate',
     },
     OPENAI: {
       API_KEY: 'your-openai-api-key',
       BASE_URL: 'https://api.openai.com/v1/chat/completions',
       MODEL: 'gpt-3.5-turbo',
     },
     GEMINI: {
       API_KEY: 'your-gemini-api-key',
       BASE_URL: 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent',
       MODEL: 'gemini-2.0-flash',
     },
     AUTH: {
       BASE_URL: 'https://padhaq.com/api',
       // ...
     },
   };
   ```

4. **iOS Setup** (macOS only)
   ```bash
   cd ios
   pod install
   cd ..
   ```
   - Open `ios/PadhaQ.xcworkspace` in Xcode (not .xcodeproj)
   - Configure signing and certificates

5. **Android Setup**
   - Ensure Android SDK is properly configured
   - Vector icons fonts are automatically configured via `fonts.gradle`
   - No additional setup required

### Running the App

**Start Metro Bundler:**
```bash
npm start
```

**Android:**
```bash
npx react-native run-android
```

**iOS:**
```bash
npx react-native run-ios
```

## 📡 API Integration

### Authentication API
Base URL: `https://padhaq.com/api`

**Endpoints:**
- `POST /user/auth/send-otp` - Send OTP
- `POST /user/auth/verify-otp` - Verify OTP
- `POST /user/auth/login` - User login
- `POST /user/auth/register` - User registration
- `POST /user/auth/resend-otp` - Resend OTP
- `GET /user/profile` - Get user profile
- `PATCH /user/profile` - Update user profile

**Authentication Flow:**
1. User enters phone number
2. System sends OTP via SMS
3. User verifies OTP
4. User logs in/registers
5. JWT token stored in AsyncStorage
6. Token used for authenticated API calls

### Response Format
All API responses follow this format:
```javascript
{
  success: boolean,
  message: string,
  data: object
}
```

### Error Handling
- Network errors are caught and displayed to user
- Request timeout: 30 seconds
- Proper error messages for all failure scenarios

## 🎨 Theming System

Theme constants are centralized in `src/constants/theme.js`:

- **COLORS**: Primary, secondary, status colors, text colors, backgrounds
- **SIZES**: Font sizes, spacing, border radius, icon sizes
- **FONTS**: Font families
- **SHADOWS**: Shadow configurations

Always use theme constants instead of hardcoding values.

## 🗄️ Database Schema

Local SQLite database stores:
- Quizzes and quiz attempts
- Questions and answers
- User profiles and preferences
- Notifications
- Performance statistics

Database services:
- `DatabaseInitService.js`: Initialization and schema creation
- `DatabaseService.js`: CRUD operations

## 🔔 Notification System

### Push Notifications
- Firebase Cloud Messaging for remote notifications
- Device token registration required
- Background and foreground notification handling

### Local Notifications
- Notifee for in-app notifications
- Scheduled and immediate notifications
- Custom notification UI

## 📊 Quiz System

### Quiz Generation Flow
1. User captures/selects image
2. Text extraction via Google Cloud Vision API
3. AI processes text and generates questions (OpenAI/Gemini)
4. Quiz created with questions and answers
5. Quiz stored in local SQLite database
6. Quiz synced with backend API (if authenticated)

### Quiz Options
- **Number of Questions**: 5 or 10
- **Language**: English or Hindi
- **Difficulty**: Easy, Medium, Hard
- **Timer**: Optional time limit

### Quiz by Topic Flow
1. Select Exam (JEE, NEET, etc.)
2. Select Subject
3. Select Topic
4. Select Language
5. Select Time Duration
6. Generate and start quiz

## 🎯 Exam Support

Supported exams with subjects and topics:
- **JEE Main & Advanced**: Physics, Chemistry, Mathematics
- **NEET**: Physics, Chemistry, Biology
- **CAT**: Quant, Verbal, Logical Reasoning, DI
- **GATE**: CS, EE, ME, Civil Engineering
- **SSC**: General Intelligence, English, Quant, GK
- **Banking**: Reasoning, English, Quant, Banking Awareness
- **UPSC**: General Studies, Optional Subjects
- **Class 10/11/12**: All subjects

## 🔐 Security

- Token-based authentication
- Secure token storage in AsyncStorage
- API request timeout protection
- Input validation and sanitization
- OTP verification for sensitive operations
- Account deletion with OTP verification

## 🧪 Testing

```bash
npm test
```

Tests are located in `__tests__/` directory. Uses Jest for unit testing.

## 📝 Code Style

- ESLint for linting: `npm run lint`
- Prettier for formatting
- Single quotes for strings
- Functional components with hooks
- Use `StyleSheet.create()` for styles
- PascalCase for components, camelCase for utilities

## 🚀 Building for Production

### Android
```bash
cd android
./gradlew assembleRelease
```

### iOS
```bash
cd ios
xcodebuild -workspace PadhaQ.xcworkspace -scheme PadhaQ -configuration Release
```

## 📱 App Screens

- **Home (Camera)**: Image capture and quiz generation
- **History**: Quiz history and search
- **Performance**: Analytics and statistics
- **Profile**: User profile, settings, logout
- **Quiz**: Interactive quiz interface
- **Quiz Complete**: Results and score
- **Review Answers**: Review all answers
- **Notifications**: Notification center
- **Help & Support**: Support and FAQ
- **About**: App information

## 🐛 Troubleshooting

### Common Issues

1. **Metro bundler not starting**
   - Clear cache: `npm start -- --reset-cache`

2. **iOS build fails**
   - Run `pod install` in `ios/` directory
   - Clean build folder in Xcode

3. **Android build fails**
   - Clean project: `cd android && ./gradlew clean`
   - Rebuild: `./gradlew assembleDebug`

4. **API connection issues**
   - Check internet connection
   - Verify API keys in `src/config/api.js`
   - Check API base URL

## 📄 License

This project is licensed under the MIT License.

## 👥 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly on both iOS and Android
5. Submit a pull request

## 📞 Support

For support, email info@padhaq.com or visit https://padhaq.com

---

**Built with ❤️ by Wizzyweb Pvt. Ltd.**
