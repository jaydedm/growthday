package com.growthday.models.state

import androidx.compose.runtime.Composable

sealed class DialogState {
    data class Content(val content: @Composable () -> Unit) : DialogState()
    object Dismissed : DialogState()
}
