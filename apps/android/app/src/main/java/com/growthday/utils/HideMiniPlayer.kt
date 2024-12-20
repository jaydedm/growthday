package com.growthday.utils

import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import com.growthday.models.state.MediaPlayerUIState

@Composable
fun HideMiniPlayer() {
    val wasInitiallyVisible = MediaPlayerUIState.isVisible.value == true

    DisposableEffect(Unit) {
        if (wasInitiallyVisible) {
            MediaPlayerUIState.isVisible.value = false
        }

        onDispose {
            if (wasInitiallyVisible) {
                MediaPlayerUIState.isVisible.value = true
            }
        }
    }
}
