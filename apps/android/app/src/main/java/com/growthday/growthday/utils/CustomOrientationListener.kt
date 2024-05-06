package com.growthday.growthday.utils

import android.app.Activity
import android.content.Context
import android.content.pm.ActivityInfo
import android.provider.Settings
import android.view.OrientationEventListener
import com.growthday.growthday.views.player.MediaPlayerUIState
import com.growthday.growthday.views.player.PlayerMode

class CustomOrientationListener(context: Context): OrientationEventListener(context) {

    private var previousOrientation = ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED
    private var currentOrientation = ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED
    private val applicationContext = context


    override fun onOrientationChanged(orientation: Int) {

        if (!isAutoRotateEnabled(applicationContext)) {
            return  // Do not change orientation if auto-rotate is disabled
        }

        currentOrientation = getOrientationValue(orientation)
        if (previousOrientation == ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED) {
            previousOrientation = currentOrientation
        }

        if (currentOrientation != previousOrientation) {
            (applicationContext as? Activity)?.requestedOrientation = currentOrientation
            previousOrientation = currentOrientation
        }
    }

    private fun getOrientationValue(orientation: Int): Int {
        // TODO: Make these less sensitive..
        return when (orientation) {
            in 0 .. 44 -> ActivityInfo.SCREEN_ORIENTATION_PORTRAIT  // Portrait (0 degrees)
            in 45 .. 134 -> ActivityInfo.SCREEN_ORIENTATION_REVERSE_LANDSCAPE // Landscape left (90 degrees)
            in 135 .. 224 -> ActivityInfo.SCREEN_ORIENTATION_PORTRAIT
            in 225 .. 314 -> ActivityInfo.SCREEN_ORIENTATION_LANDSCAPE  // Landscape right (270 degrees)
            in 315 .. 359 -> ActivityInfo.SCREEN_ORIENTATION_PORTRAIT
            else -> ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED  // Unknown orientation
        }
    }

    private fun isAutoRotateEnabled(context: Context): Boolean {
        return Settings.System.getInt(
            context.contentResolver,
            Settings.System.ACCELEROMETER_ROTATION, 0
        ) == 1
    }
}
