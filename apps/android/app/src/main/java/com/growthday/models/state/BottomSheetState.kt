package com.growthday.models.state

import androidx.compose.runtime.Composable

sealed class BottomSheetState {
    data class Content(val content: @Composable () -> Unit) : BottomSheetState()
    object Dismissed : BottomSheetState()
}
