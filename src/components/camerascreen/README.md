# CameraScreen Component Architecture

This directory contains the refactored CameraScreen components, organized into logical, reusable modules.

## Structure

```
src/components/camerascreen/
├── hooks/
│   ├── useCameraAnimation.js    # Animation logic hook
│   └── useCameraLogic.js        # Business logic hook
├── ActionButtons.jsx            # Main action buttons with animations
├── CameraScreen.jsx             # Main container component
├── ExtractedTextSection.jsx     # Extracted text display and clear button
├── ImagePickerModal.jsx         # Camera/gallery selection modal
├── ImagePreview.jsx             # Image display component
├── ProcessingOverlay.jsx        # Processing states UI
├── QuizOptionsModal.jsx         # Quiz generation options modal
├── RecentQuizzesSection.jsx     # Recent quizzes display
└── README.md                    # This file
```

## Components

### 🎯 Main Component
- **CameraScreen.jsx**: Main container that orchestrates all other components

### 🔧 Custom Hooks
- **useCameraAnimation.js**: Handles all animations for buttons, dividers, and layout
- **useCameraLogic.js**: Manages camera functionality, image processing, and quiz generation

### 📱 UI Components
- **ImagePreview.jsx**: Displays selected image or placeholder
- **ActionButtons.jsx**: Animated action buttons (camera + generate quiz)
- **ProcessingOverlay.jsx**: Loading states and progress indicators
- **ExtractedTextSection.jsx**: Shows extracted text and clear functionality

### 🎨 Modal Components
- **ImagePickerModal.jsx**: Bottom sheet for camera/gallery selection
- **QuizOptionsModal.jsx**: Quiz generation options modal

### 📋 List Components
- **RecentQuizzesSection.jsx**: Recent quizzes display with loading/empty states

## Key Features

✅ **Separation of Concerns**: Logic, animations, and UI are properly separated
✅ **Reusability**: Components can be reused across different screens
✅ **Maintainability**: Each component has a single responsibility
✅ **Performance**: Optimized animations with proper native driver usage
✅ **Accessibility**: Full accessibility support maintained
✅ **Error Handling**: Comprehensive error handling preserved

## Usage

The main CameraScreen is used exactly as before:

```jsx
import CameraScreen from '../screens/CameraScreen';

// In navigation or parent component
<CameraScreen navigation={navigation} />
```

## Animation Architecture

The animation system is now properly structured:
- **Native Driver**: Used for opacity and scale animations
- **JS Driver**: Used for layout properties (height, margin, etc.)
- **Separated Animations**: No mixing of native and JS drivers on same elements

## Benefits

1. **Modularity**: Each component has a specific purpose
2. **Testability**: Individual components can be tested in isolation
3. **Reusability**: Components can be used in other screens
4. **Maintainability**: Easier to maintain and update individual features
5. **Performance**: Better bundle splitting and loading optimization
6. **Developer Experience**: Cleaner code structure and better IntelliSense 