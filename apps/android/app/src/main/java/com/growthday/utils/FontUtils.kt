package com.growthday.utils

import androidx.compose.runtime.Composable
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.TextUnit
import androidx.compose.ui.unit.sp

@Composable
fun getResponsiveFontSize(): TextUnit {
    val context = LocalContext.current
    val screenDiagonalInches = getScreenSize(context)
    return calculateResponsiveFontSize(screenDiagonalInches)
}

private fun calculateResponsiveFontSize(screenMinDimension: Float): TextUnit {
    return when {
        screenMinDimension >= BIG_SCREEN -> 16.sp
        screenMinDimension >= MEDIUM_SCREEN -> 14.sp
        else -> 12.sp
    }
}
