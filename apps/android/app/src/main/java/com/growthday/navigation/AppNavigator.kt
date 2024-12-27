package com.growthday.navigation

import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.livedata.observeAsState
import com.growthday.LocalAuthSession
import com.growthday.models.AuthStatus
import com.growthday.services.DataDogService
import com.growthday.views.LogoLoadingAnimation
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
            DataDogService.identify(userId.value!!, email = email.value)
        }
    }

    when (authStatus.value) {
        AuthStatus.INITIALIZING -> LogoLoadingAnimation()

        AuthStatus.SIGNED_IN -> {
            if (hasUserOnboarded.value) {
                NavigateToAuthenticatedStack()
            } else {
                PaywallProvider {
                    OnboardingStack { (firstName, lastName, phone) ->
                        authSession.completeProfile(firstName, lastName, phone)
                    }
                }
            }
        }

        AuthStatus.SIGNED_OUT -> UnauthenticatedStack()
    }
}

@Composable
private fun NavigateToAuthenticatedStack() {
    PaywallProvider {
        AuthenticatedStack()
    }
}
