package com.growthday.utils

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import com.growthday.styles.DayBreak

@Composable
fun getHighLightColor(): Color = if (isSystemInDarkTheme()) {
    DayBreak
} else {
    MaterialTheme.colorScheme.primary
}
