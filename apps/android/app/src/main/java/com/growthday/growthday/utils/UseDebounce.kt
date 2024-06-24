package com.growthday.growthday.utils

import androidx.compose.runtime.*
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch

/**
 * A composable function that provides a debounced version of a state.
 *
 * @param delayMillis The debounce delay in milliseconds. Default is 300ms.
 * @param coroutineScope The coroutine scope to launch the debounce coroutine. Default is a remembered coroutine scope.
 * @param onChange The callback to be executed after the debounce delay with the latest state value.
 * @return The original state value.
 */
@Composable
fun <T> T.useDebounce(
    delayMillis: Long = 300L,
    coroutineScope: CoroutineScope = rememberCoroutineScope(),
    onChange: (T) -> Unit
): T {
    // Holds the updated state value
    val state by rememberUpdatedState(this)

    // Launch a coroutine to handle the debounce effect
    DisposableEffect(state) {
        val job = coroutineScope.launch {
            // Wait for the specified delay
            delay(delayMillis)
            // Execute the onChange callback with the latest state value
            onChange(state)
        }
        // Cancel the coroutine if the state changes or the effect is disposed
        onDispose {
            job.cancel()
        }
    }
    // Return the original state value
    return state
}
