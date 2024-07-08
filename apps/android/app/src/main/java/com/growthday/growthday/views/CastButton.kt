package com.growthday.growthday.views

import androidx.appcompat.view.ContextThemeWrapper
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
    AndroidView(
        factory = { ctx ->
            ContextThemeWrapper(ctx, R.style.CustomMediaRouteButtonStyle).let { themedContext ->
                MediaRouteButton(themedContext).apply {
                    CastButtonFactory.setUpMediaRouteButton(context, this)
                }
            }
        },
        modifier = Modifier
    )
}
