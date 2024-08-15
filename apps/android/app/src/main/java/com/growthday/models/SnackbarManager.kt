package com.growthday.growthday.models

import androidx.compose.material3.SnackbarDuration
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow

object SnackbarManager {
    private val _snackbarState = MutableStateFlow<SnackbarState?>(null)
    val snackbarState: StateFlow<SnackbarState?> = _snackbarState.asStateFlow()

    fun show(
        message: String,
        action: SnackbarAction? = null,
        duration: SnackbarDuration = SnackbarDuration.Short
    ) {
        _snackbarState.value = SnackbarState(message, action, duration)
    }

    fun dismiss() {
        _snackbarState.value = null
    }
}

data class SnackbarState(
    val message: String,
    val action: SnackbarAction?,
    val duration: SnackbarDuration = SnackbarDuration.Short
)

data class SnackbarAction(
    val label: String,
    val handler: () -> Unit
)
