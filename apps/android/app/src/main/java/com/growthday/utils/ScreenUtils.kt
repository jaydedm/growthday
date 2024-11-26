package com.growthday.utils

import android.content.Context
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat

// Returns the screen width divided by a limit, adjusted for padding.
// This is mainly used to calculate the size of an item (e.g., a participant's video feed) in a daily call UI,
// ensuring the layout adjusts properly within the screen's width. Currently there is only 2 items by row.
fun Context.getScreenWidthByLimit(): Dp {
    val displayMetrics = this.resources.displayMetrics
    val screenWidthInDp = displayMetrics.widthPixels / displayMetrics.density
    val padding = 16.dp
    return (screenWidthInDp.dp / 2) - padding
}

// Returns the screen height divided by a given row limit, adjusted for padding.
// The rowLimit parameter indicates the number of items that will fit vertically.
// This function is commonly used to determine the height of participant items in a daily call,
// adjusting the size while taking into account the padding between items.
fun Context.getScreenHeightByLimit(rowsLimit: Double): Dp {
    val displayMetrics = this.resources.displayMetrics
    val screenHeightInDp = displayMetrics.heightPixels / displayMetrics.density
    val padding = when (rowsLimit) {
        2.0 -> 100.dp
        3.0 -> 75.dp
        else -> 60.dp
    }
    return ((screenHeightInDp / rowsLimit).toFloat().dp - padding)
}

@Composable
fun HideStatusBar() {
    val context = LocalContext.current
    val activity = context.findActivity()
    activity?.let {
        DisposableEffect(Unit) {
            val window = it.window
            val controller = WindowInsetsControllerCompat(window, window.decorView)
            controller.hide(WindowInsetsCompat.Type.statusBars())

            onDispose {
                controller.show(WindowInsetsCompat.Type.statusBars())
            }
        }
    }
}
