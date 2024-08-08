package com.growthday.growthday.styles

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp

private val LightColorScheme = lightColorScheme(
    primary = Color(0xFF0070EA),
    onPrimary = Color.White,
    onPrimaryContainer =  Color.White,
    secondary = DayBreak,
    onSecondary = Color.White,
    tertiary = Neutral300,
    onTertiary = Neutral50,
    surfaceBright = Neutral50,
    surface = Neutral300,
    surfaceVariant = Neutral600,
    surfaceDim = Neutral900,
    onSurface = Grey70,
    background = Color.White,
    error = Error,
    errorContainer = ErrorContainer,
    onError = Color.White,
    onErrorContainer = Color.White,
)

@Composable
fun GrowthDayTheme(
    // Dynamic color is available on Android 12+
    dynamicColor: Boolean = true, //TODO: Dynamic color support
    content: @Composable () -> Unit
) {

    //TODO: Light/Dark mode support
//    val colorScheme = when {
//        dynamicColor && Build.VERSION.SDK_INT >= Build.VERSION_CODES.S -> {
//            val context = LocalContext.current
//            dynamicLightColorScheme(context)
//        }
//        else -> LightColorScheme
//    }
//    val view = LocalView.current
//    if (!view.isInEditMode) {
//        SideEffect {
//            val window = (view.context as Activity).window
//            window.statusBarColor = colorScheme.primary.toArgb()
//            WindowCompat.getInsetsController(window, view).isAppearanceLightStatusBars = darkTheme
//        }
//    }

    MaterialTheme(
        colorScheme = LightColorScheme,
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
