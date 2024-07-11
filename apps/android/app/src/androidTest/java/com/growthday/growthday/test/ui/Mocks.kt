package com.growthday.growthday.test.ui

import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.ProvidedValue
import androidx.compose.ui.Modifier
import com.growthday.growthday.LocalAuthSession
import com.growthday.growthday.LocalCastPlayerViewModel
import com.growthday.growthday.LocalExoPlayerViewModel
import com.growthday.growthday.models.AuthSessionModel
import com.growthday.growthday.models.RecentlyPlayedModel
import com.growthday.growthday.models.mediaPlayer.CastPlayerViewModel
import com.growthday.growthday.models.mediaPlayer.ExoPlayerViewModel
import com.growthday.growthday.styles.GrowthDayTheme
import io.mockk.mockk

object Mock {
    val authModel = mockk<AuthSessionModel>(relaxed = true)
    val exoPlayerModel = mockk<ExoPlayerViewModel>(relaxed = true)
    val castPlayerModel = mockk<CastPlayerViewModel>(relaxed = true)
    val recentlyPlayedModel = mockk<RecentlyPlayedModel>(relaxed = true)
}

/**
 * Exposes any number of ProvidedValues to a given Composable via CompositionLocalProvider
 * By default, includes mocks for all application-level providers (ie, AuthSessionModel, MediaPlayerModels)
 * @param providers List containing any number of provided values (ie, listOf(LocalAuthSessionModel provides mockAuthSessionModel))
 * @param content Composable you want to provide the values to
 * */
@Composable
fun MockWithThemeAndProviders(providers: List<ProvidedValue<*>>? = emptyList(), content: @Composable () -> Unit) {
    val defaultProviders = listOf(
        LocalAuthSession provides Mock.authModel,
        LocalExoPlayerViewModel provides Mock.exoPlayerModel,
        LocalCastPlayerViewModel provides Mock.castPlayerModel
    )
    val allProviders = providers?.let { defaultProviders + it } ?: defaultProviders
    GrowthDayTheme {
        Surface(
            modifier = Modifier.fillMaxSize(),
            color = MaterialTheme.colorScheme.background
        ) {
            allProviders.fold(content) { acc, provider ->
                {
                    CompositionLocalProvider(provider) {
                        acc()
                    }
                }
            }.invoke()
        }
    }
}
