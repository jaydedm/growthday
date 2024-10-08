package com.growthday.utils

import android.content.Context
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp

fun Context.getScreenWidthByLimit(limit: Int): Dp {
    val displayMetrics = this.resources.displayMetrics
    val screenWidthInDp = displayMetrics.widthPixels / displayMetrics.density
    val padding = 16.dp
    return (screenWidthInDp.dp / limit) - padding
}

fun Context.getScreenHeightByLimit(limit: Int): Dp {
    val displayMetrics = this.resources.displayMetrics
    val screenHeight = displayMetrics.heightPixels / displayMetrics.density
    val padding = 78.dp
    return (screenHeight.dp / limit) - padding
}

