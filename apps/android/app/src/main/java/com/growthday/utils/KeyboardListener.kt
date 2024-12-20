package com.growthday.utils

import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.ime
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.platform.LocalDensity


@Composable
fun KeyboardListener(
    onOpened: () -> Unit = {},
    onClosed: () -> Unit = {}
) {
    var keyboardOpen by remember { mutableStateOf(false) }
    val imeVisible = WindowInsets.ime.getBottom(LocalDensity.current) > 0
    LaunchedEffect(imeVisible) {
        if (imeVisible != keyboardOpen) {
            keyboardOpen = imeVisible
            if (keyboardOpen)
                onOpened()
            else
                onClosed()
        }
    }
}
