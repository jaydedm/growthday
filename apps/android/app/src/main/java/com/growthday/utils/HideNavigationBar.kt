package com.growthday.utils

import android.app.Activity
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.ui.platform.LocalView
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat

@Composable
fun HideNavigationBar(activity: Activity) {
    val view = LocalView.current

    DisposableEffect(Unit) {
        val window = activity.window
        val windowInsetsController = WindowCompat.getInsetsController(window, view)

        windowInsetsController.systemBarsBehavior =
            WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE

        windowInsetsController.hide(WindowInsetsCompat.Type.navigationBars())

        onDispose {
            windowInsetsController.show(WindowInsetsCompat.Type.navigationBars())
        }
    }
}
