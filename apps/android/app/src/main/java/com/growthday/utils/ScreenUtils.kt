package com.growthday.utils

import android.content.Context
import android.util.DisplayMetrics
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import kotlin.math.sqrt

private const val SMALL_SCREEN_PADDING = 16
private const val MEDIUM_SCREEN_PADDING = 32
private const val BIG_SCREEN_PADDING = 100
private const val EXTRA_LARGE_SCREEN_PADDING = 140

const val SMALL_SCREEN = 4.0
const val MEDIUM_SCREEN = 5.5
const val BIG_SCREEN = 6.8

private const val FULL_PADDING_PERCENTAGE = 1.0
private const val REDUCED_PADDING_PERCENTAGE = 0.7
private const val HALF_PADDING_PERCENTAGE = 0.5

private const val TWO_ROWS = 2.0
private const val THREE_ROWS = 3.0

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
fun Context.getScreenHeightByLimit(
    rowsLimit: Double,
): Dp {
    val displayMetrics = this.resources.displayMetrics
    val screenHeightInDp = displayMetrics.heightPixels / displayMetrics.density
    val padding = dynamicItemPaddingByScreenSizeAndRowsLimit(this, rowsLimit)
    return ((screenHeightInDp / rowsLimit).toFloat().dp - padding)
}

/**
 * Dynamically calculates the padding for items based on screen size and the number of rows to be displayed.
 *
 * This method ensures that the UI adapts to various screen sizes (small, medium, large, extra-large)
 * by adjusting the padding proportionally. Additionally, it considers the number of rows (`rowsLimit`)
 * to apply a percentage-based adjustment to the padding.
 *
 * Purpose:
 * - For screens with smaller dimensions, the padding is reduced to optimize space usage.
 * - For larger screens, more padding is applied to enhance visual aesthetics and usability.
 * - The rowsLimit parameter helps in scaling the padding dynamically to ensure the layout remains balanced
 *   and visually appealing, even with varying numbers of rows.
 */
fun dynamicItemPaddingByScreenSizeAndRowsLimit(context: Context, rowsLimit: Double): Dp {
    val screenDiagonalInches = getScreenSize(context)

    val rowsPaddingPercentage = when (rowsLimit) {
        TWO_ROWS -> FULL_PADDING_PERCENTAGE
        THREE_ROWS -> REDUCED_PADDING_PERCENTAGE
        else -> HALF_PADDING_PERCENTAGE
    }

    return when {
        screenDiagonalInches <= SMALL_SCREEN -> (SMALL_SCREEN_PADDING * rowsPaddingPercentage).dp
        screenDiagonalInches <= MEDIUM_SCREEN -> (MEDIUM_SCREEN_PADDING * rowsPaddingPercentage).dp
        screenDiagonalInches <= BIG_SCREEN -> (BIG_SCREEN_PADDING * rowsPaddingPercentage).dp
        else -> (EXTRA_LARGE_SCREEN_PADDING * rowsPaddingPercentage).dp
    }
}

fun getScreenSize(context: Context): Float {
    val displayMetrics: DisplayMetrics = context.resources.displayMetrics

    val screenWidthPx = displayMetrics.widthPixels
    val screenHeightPx = displayMetrics.heightPixels
    val xdpi = displayMetrics.xdpi
    val ydpi = displayMetrics.ydpi

    val screenWidthInches = screenWidthPx / xdpi
    val screenHeightInches = screenHeightPx / ydpi
    val screenDiagonalInches = sqrt(
        (screenWidthInches * screenWidthInches + screenHeightInches * screenHeightInches)
    )
    return screenDiagonalInches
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
