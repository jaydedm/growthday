package com.growthday.models.state

import androidx.compose.runtime.Composable

sealed class BottomSheetState {
    data class Content(
        val content: @Composable () -> Unit,
        val dismissible: Boolean = true
    ) : BottomSheetState()

    object Dismissed : BottomSheetState()
}
