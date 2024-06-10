package com.growthday.growthday.views

import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.layout.Box
import androidx.compose.ui.Modifier
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color

@Composable
fun ShimmerLoadingIndicator() {
    val infiniteTransition = rememberInfiniteTransition(label = "Shimmer transition")
    val shimmerTranslateAnim = infiniteTransition.animateFloat(
        initialValue = 0f,
        targetValue = 8000f,
        animationSpec = infiniteRepeatable(
            animation = tween(
                durationMillis = 1000,
                easing = LinearEasing
            ),
            repeatMode = RepeatMode.Restart
        ),
        label = "Content Loading Shimmer Animation"
    )

    Box(
        modifier = Modifier
            .background(Brush.horizontalGradient(
                0.0f to Color.White,
                0.8f to Color.LightGray.copy(alpha = 0.5f),
                1.0f to Color.White,
                startX = 0.0f,
                endX = shimmerTranslateAnim.value
            ))
            .fillMaxSize()
    )
}
