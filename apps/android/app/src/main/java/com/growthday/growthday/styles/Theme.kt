package com.growthday.growthday.styles

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp

private val LightColorScheme = lightColorScheme(
    primary = Color(0xFF0070EA),
    onPrimary = Color.White,
    secondary = DayBreak,
    onSecondary = Color.White,
    tertiary = Neutral600,
    surface = Neutral300,
    onSurface = Neutral800,
    surfaceVariant = Neutral100,
    surfaceContainerLow = Neutral200,
    surfaceContainerLowest = Neutral400,
    surfaceDim = Neutral900,
    background = Background,
    onBackground = Color.Black,
    error = Error,
    errorContainer = ErrorContainer,
    onError = Color.White,
    onErrorContainer = Color.White,
)

private val DarkColorScheme = darkColorScheme(
    primary = Color(0xFF0070EA),
    onPrimary = Neutral50_Dark,
    secondary = DayBreak,
    onSecondary = Neutral900_Dark,
    tertiary = Neutral600_Dark,
    surface = Neutral50_Dark,
    onSurface = Neutral600_Dark,
    surfaceVariant = Neutral100_Dark,
    surfaceContainerLow = Neutral100_Dark,
    surfaceContainerLowest = Neutral50_Dark,
    surfaceDim = Neutral50_Dark,
    background = Background_Dark,
    onBackground = Neutral400_Dark,
    error = Error,
    errorContainer = ErrorContainer,
    onError = Color.White,
    onErrorContainer = Color.White,
)

@Composable
fun GrowthDayTheme(
    useDarkTheme: Boolean = isSystemInDarkTheme(),
    content: @Composable() () -> Unit
) {
    val scheme = if (!useDarkTheme) {
        LightColorScheme
    } else {
        DarkColorScheme
    }

    MaterialTheme(
        colorScheme = scheme,
        content = content
    )
}

@Composable
fun typography(textVariant: TextVariant): TextStyle {
    return textVariantStyles[textVariant] ?: TextStyle(
        fontSize = 16.sp,
        fontWeight = FontWeight.Normal,
        lineHeight = 20.sp
    )
}
