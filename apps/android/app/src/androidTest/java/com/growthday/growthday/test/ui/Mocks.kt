package com.growthday.growthday.test.ui

import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.ProvidedValue
import androidx.compose.ui.Modifier
import com.growthday.growthday.styles.GrowthDayTheme

/**
 * Exposes any number of ProvidedValues to a given Composable via CompositionLocalProvider
 * @param providers List containing any number of provided values (ie, listOf(LocalAuthSessionModel provides mockAuthSessionModel))
 * @param content Composable you want to provide the values to
 * */
@Composable
fun MockWithThemeAndProviders(providers: List<ProvidedValue<*>>, content: @Composable () -> Unit) {
    GrowthDayTheme {
        Surface(
            modifier = Modifier.fillMaxSize(),
            color = MaterialTheme.colorScheme.background
        ) {
            providers.fold(content) { acc, provider ->
                {
                    CompositionLocalProvider(provider) {
                        acc()
                    }
                }
            }.invoke()
        }
    }
}
