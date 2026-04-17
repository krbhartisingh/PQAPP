# Ad Management Components

This directory contains components for managing Google Mobile Ads (AdMob) integration in the PadhaQ app.

## Structure

```
admanagement/
├── BannerAd.jsx      # Banner ad component
└── index.js          # Central export file
```

## Components

### BannerAd

Displays a banner ad using Google Mobile Ads SDK. The component is designed to be placed above or below the tab navigator.

**Features:**
- Adaptive banner sizing (automatically adjusts to screen width)
- Error handling with graceful fallback
- Loading states
- Configurable positioning (top/bottom)
- Test ad support for development

**Usage:**

```jsx
import { BannerAd } from '../components/admanagement';

// Basic usage
<BannerAd position="bottom" />

// With custom configuration
<BannerAd 
  position="bottom"
  enabled={true}
  useTestAds={__DEV__}
  style={{ marginTop: 10 }}
/>
```

**Props:**
- `position` (string): Position of banner - 'top' or 'bottom' (default: 'top')
- `enabled` (boolean): Whether to show the ad (default: true)
- `adUnitId` (string): Custom ad unit ID (optional, uses service default if not provided)
- `useTestAds` (boolean): Whether to use test ads (default: __DEV__)
- `style` (Object): Additional styles for the container

## Service

### AdsService

Located at `src/services/AdsService.js`, this service manages:
- Ad SDK initialization
- Ad unit ID configuration
- Platform-specific ad unit IDs
- Test ad management

**Configuration:**

To use production ad unit IDs, update `AdsService.js`:

```javascript
this.adUnitIds = {
  banner: {
    android: 'ca-app-pub-XXXXXXXXXXXXXXXX/XXXXXXXXXX', // Your Android Banner ID
    ios: 'ca-app-pub-XXXXXXXXXXXXXXXX/XXXXXXXXXX',      // Your iOS Banner ID
  },
  // ... other ad types
};
```

## Setup Instructions

### 1. Install Dependencies

The package `react-native-google-mobile-ads` is already installed. For native setup:

**Android:**
- Add your AdMob App ID to `android/app/src/main/AndroidManifest.xml`:
  ```xml
  <meta-data
      android:name="com.google.android.gms.ads.APPLICATION_ID"
      android:value="ca-app-pub-XXXXXXXXXXXXXXXX~XXXXXXXXXX"/>
  ```

**iOS:**
- Add your AdMob App ID to `ios/PadhaQ/Info.plist`:
  ```xml
  <key>GADApplicationIdentifier</key>
  <string>ca-app-pub-XXXXXXXXXXXXXXXX~XXXXXXXXXX</string>
  ```

### 2. Get Ad Unit IDs

1. Go to [AdMob Console](https://apps.admob.com/)
2. Create an app (if not already created)
3. Create a banner ad unit
4. Copy the ad unit ID
5. Update `AdsService.js` with your ad unit IDs

### 3. Test Ads

During development, the app uses Google's test ad unit IDs. These are automatically used when `__DEV__` is true.

**Test Ad Unit IDs:**
- Banner: `ca-app-pub-3940256099942544/6300978111`
- Interstitial: `ca-app-pub-3940256099942544/1033173712`
- Rewarded: `ca-app-pub-3940256099942544/5224354917`

### 4. Production Setup

Before releasing to production:
1. Replace test ad unit IDs with your production IDs in `AdsService.js`
2. Ensure AdMob App ID is configured in native files
3. Test on real devices
4. Verify ads are loading correctly

## Integration

The banner ad is integrated in `App.tsx` above the `CustomTabNavigator`:

```jsx
{/* Banner Ad above Tab Navigator */}
<BannerAd position="bottom" enabled={true} />

{/* Custom Tab Navigator */}
<CustomTabNavigator ... />
```

## Future Ad Types

The service is prepared for additional ad types:
- **Interstitial Ads**: Full-screen ads for natural breaks
- **Rewarded Ads**: Video ads that reward users
- **Native Ads**: Customizable ad formats

These can be added following the same pattern as BannerAd.

## Troubleshooting

### Ads not showing
1. Check if ads are enabled: `adsService.areAdsEnabled()`
2. Verify ad unit IDs are correct
3. Check console for error messages
4. Ensure AdMob App ID is configured in native files
5. Test with test ad unit IDs first

### Build errors
1. Run `cd android && ./gradlew clean` (Android)
2. Run `cd ios && pod install` (iOS)
3. Rebuild the app

### Test ads not working
- Ensure you're in development mode (`__DEV__ === true`)
- Check network connectivity
- Verify AdMob SDK is properly initialized

## Resources

- [React Native Google Mobile Ads Documentation](https://github.com/invertase/react-native-google-mobile-ads)
- [AdMob Console](https://apps.admob.com/)
- [Google Mobile Ads SDK Documentation](https://developers.google.com/admob)

