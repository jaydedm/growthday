package com.growthday.growthday.views

import androidx.appcompat.view.ContextThemeWrapper
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.viewinterop.AndroidView
import androidx.mediarouter.app.MediaRouteButton
import com.google.android.gms.cast.framework.CastButtonFactory
import com.growthday.growthday.R

@Composable
fun CastButton() {
    val context = LocalContext.current
    val isDarkTheme = isSystemInDarkTheme()

    AndroidView(
        factory = { ctx ->
            val styleResId = if (isDarkTheme) {
                R.style.CustomMediaRouteButtonStyle_Dark
            } else {
                R.style.CustomMediaRouteButtonStyle_Light
            }

            val themedContext = ContextThemeWrapper(ctx, styleResId)
            MediaRouteButton(themedContext).apply {
                CastButtonFactory.setUpMediaRouteButton(context, this)
            }
        },
        modifier = Modifier
    )
}
