package com.growthday.utils

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.slideOutVertically
import androidx.compose.runtime.Composable

@Composable
fun AnimatedVisibilityByKeyboardState(
    animationDurationInMillis: Int = 100,
    content: @Composable () -> Unit
) {
    val isKeyboardOpen = rememberKeyboardOpen()
    AnimatedVisibility(
        visible = !isKeyboardOpen,
        enter = fadeIn(animationSpec = tween(durationMillis = animationDurationInMillis)) +
            slideInVertically(
                initialOffsetY = { fullHeight -> -fullHeight },
                animationSpec = tween(durationMillis = animationDurationInMillis)
            ),
        exit = fadeOut(animationSpec = tween(durationMillis = animationDurationInMillis)) +
            slideOutVertically(
                targetOffsetY = { fullHeight -> -fullHeight },
                animationSpec = tween(durationMillis = animationDurationInMillis)
            )
    ) {
        content()
    }
}
