package com.growthday.growthday.navigation

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.compositionLocalOf
import androidx.compose.runtime.livedata.observeAsState
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import androidx.lifecycle.viewmodel.compose.viewModel
import com.growthday.growthday.LocalAuthSession
import com.growthday.growthday.models.AuthStatus
import com.growthday.growthday.models.RecentlyPlayedModel
import com.growthday.growthday.services.analytics.AnalyticsService
import com.growthday.growthday.utils.Identifiers

@Composable
fun AppNavigator() {
    val authSession = LocalAuthSession.current
    val authStatus = authSession.authStatus.observeAsState()
    val userId = authSession.userId.observeAsState()

    LaunchedEffect(Unit) {
        authSession.initialize()
    }

    LaunchedEffect(userId.value) {
        if (userId.value != null) {
            AnalyticsService.identify(userId.value!!)
        }
    }

    when (authStatus.value) {
        AuthStatus.INITIALIZING -> {
            Box(
                contentAlignment = Alignment.Center,
                modifier = Modifier
                    .background(Color.White)
                    .testTag(Identifiers.LOADING_INDICATOR)
            ) {
                CircularProgressIndicator()
            }
        }

        AuthStatus.SIGNED_IN -> {
            val recentlyPlayedModel: RecentlyPlayedModel = viewModel()
            CompositionLocalProvider(
                LocalRecentlyPlayedModel provides recentlyPlayedModel
            ) {
                AuthenticatedStack()
            }
        }

        AuthStatus.SIGNED_OUT -> {
            UnauthenticatedStack()
        }

        else -> {}
    }
}

val LocalRecentlyPlayedModel =
    compositionLocalOf<RecentlyPlayedModel> { error("No RecentlyPlayedModel provided to AppNavigator") }
