package com.growthday.navigation

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.livedata.observeAsState
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import com.growthday.LocalAuthSession
import com.growthday.models.AuthStatus
import com.growthday.services.DataDogService
import com.growthday.services.analytics.AnalyticsService
import com.growthday.utils.Identifiers
import com.growthday.views.PaywallProvider

@Composable
fun AppNavigator() {
    val authSession = LocalAuthSession.current
    val authStatus = authSession.authStatus.collectAsState()
    val hasUserOnboarded = authSession.hasOnboarded.collectAsState()
    val userId = authSession.userId.collectAsState()
    val email = authSession.email.observeAsState()

    LaunchedEffect(userId.value) {
        if (userId.value != null) {
            authSession.identify()
            AnalyticsService.identify(userId.value!!)
            DataDogService.identify(userId.value!!, email = email.value)
        }
    }

    when (authStatus.value) {
        AuthStatus.INITIALIZING -> Box(
            contentAlignment = Alignment.Center,
            modifier = Modifier
                .background(Color.White)
                .testTag(Identifiers.LOADING_INDICATOR)
        ) {
            CircularProgressIndicator()
        }

        AuthStatus.SIGNED_IN -> if (hasUserOnboarded.value) {
            NavigateToAuthenticatedStack()
        } else {
            PaywallProvider {
                OnboardingStack { (firstName, lastName, phone) ->
                    authSession.completeProfile(firstName, lastName, phone)
                }
            }
        }

        AuthStatus.ONBOARDED -> authSession.changeAuthStatus(AuthStatus.SIGNED_IN)

        AuthStatus.SIGNED_OUT -> UnauthenticatedStack()
    }
}

@Composable
private fun NavigateToAuthenticatedStack() {
    PaywallProvider {
        AuthenticatedStack()
    }
}
