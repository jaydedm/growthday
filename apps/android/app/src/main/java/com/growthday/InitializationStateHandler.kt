package com.growthday

import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue

@Composable
fun InitializationStateHandler(content: @Composable () -> Unit) {
    val state by InitializationManager.state.collectAsState()

    when (state) {
        is InitializationState.Error -> {
            InitializationErrorDialog(
                onRetry = {
                    InitializationManager.retryInitialization(MainApplication.getInstance())
                }
            )
        }

        is InitializationState.Initialized -> content()

        else -> Unit
    }
}
