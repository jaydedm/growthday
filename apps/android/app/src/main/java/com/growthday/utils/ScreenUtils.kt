package com.growthday.utils

import android.content.Context
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp

fun Context.getScreenWidthByLimit(limit: Int): Dp {
    val displayMetrics = this.resources.displayMetrics
    val screenWidthInDp = displayMetrics.widthPixels / displayMetrics.density
    return screenWidthInDp.dp / limit
}
