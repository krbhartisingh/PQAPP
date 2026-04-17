package com.padhaq.app

import android.os.Bundle
import com.facebook.react.ReactActivity
import com.facebook.react.ReactActivityDelegate
import com.facebook.react.defaults.DefaultNewArchitectureEntryPoint.fabricEnabled
import com.facebook.react.defaults.DefaultReactActivityDelegate

class MainActivity : ReactActivity() {

  /**
   * Returns the name of the main component registered from JavaScript. This is used to schedule
   * rendering of the component.
   */
  override fun getMainComponentName(): String = "PadhaQ"

  /**
   * Returns the instance of the [ReactActivityDelegate]. We use [DefaultReactActivityDelegate]
   * which allows you to enable New Architecture with a single boolean flags [fabricEnabled]
   */
  override fun createReactActivityDelegate(): ReactActivityDelegate =
      DefaultReactActivityDelegate(this, mainComponentName, fabricEnabled)

  /**
   * Prevents fragment state restoration for react-native-screens
   * ScreenFragment instances should never be restored from saved state.
   * See: https://github.com/software-mansion/react-native-screens/issues/17
   */
  override fun onSaveInstanceState(outState: Bundle) {
    // Intentionally do not call super.onSaveInstanceState(outState)
    // This prevents the system from saving and attempting to restore the state
    // of fragments managed by react-native-screens, as required by the library.
  }
}
