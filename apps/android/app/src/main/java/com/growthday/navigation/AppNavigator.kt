package com.growthday.navigation

import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import com.growthday.InitializationStateHandler
import com.growthday.LocalAuthSession
import com.growthday.models.AuthStatus
import com.growthday.views.LogoLoadingAnimation
import com.growthday.views.PaywallProvider

@Composable
fun AppNavigator() {
    val authSession = LocalAuthSession.current
    val authStatus = authSession.authStatus.collectAsState()
    val hasUserOnboarded = authSession.hasOnboarded.collectAsState()

    when (authStatus.value) {
        AuthStatus.INITIALIZING -> LogoLoadingAnimation()

        AuthStatus.SIGNED_IN -> {
            InitializationStateHandler {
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
