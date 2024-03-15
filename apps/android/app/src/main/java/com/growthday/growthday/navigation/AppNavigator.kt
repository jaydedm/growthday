package com.growthday.growthday.navigation

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.livedata.observeAsState
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import com.growthday.growthday.LocalAnalyticsService
import com.growthday.growthday.LocalAuthSession
import com.growthday.growthday.models.AuthStatus
import com.growthday.growthday.utils.TestTags

@Composable
fun AppNavigator() {
    val authSession = LocalAuthSession.current
    val analytics = LocalAnalyticsService.current
    val authStatus = authSession.authStatus.observeAsState()
    val userId = authSession.userId.observeAsState()

    LaunchedEffect(Unit) {
        authSession.initialize()
    }

    LaunchedEffect(userId.value) {
        if (userId.value != null) {
            analytics.identify(userId.value!!)
        }
    }

    when (authStatus.value) {
        AuthStatus.INITIALIZING -> {
            Box(
                contentAlignment = Alignment.Center,
                modifier = Modifier
                    .background(Color.White)
                    .testTag(TestTags.LOADING_INDICATOR)
            ) {
                CircularProgressIndicator()
            }
        }

        AuthStatus.SIGNED_IN -> {
            AuthenticatedStack()
        }

        AuthStatus.SIGNED_OUT -> {
            UnauthenticatedStack()
        }

        else -> {}
    }
}
