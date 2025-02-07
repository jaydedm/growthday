package com.growthday.navigation

import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.lifecycle.viewmodel.compose.viewModel
import com.growthday.BuildConfig
import com.growthday.InitializationStateHandler
import com.growthday.LocalAuthSession
import com.growthday.enums.ParameterStoreKey
import com.growthday.models.AuthStatus
import com.growthday.models.BottomSheetViewModel
import com.growthday.services.StatsigService
import com.growthday.views.AppUpdateBottomSheet
import com.growthday.views.BottomSheetProvider
import com.growthday.views.LocalBottomSheetModelProvider
import com.growthday.views.LogoLoadingAnimation
import com.growthday.views.PaywallProvider

@Composable
fun AppNavigator(
    bottomSheetViewModel: BottomSheetViewModel = viewModel()
) {
    val authSession = LocalAuthSession.current
    val authStatus = authSession.authStatus.collectAsState()
    val hasUserOnboarded = authSession.hasOnboarded.collectAsState()

    fun isUpdateRequired(): Boolean {
        val isDebugModeEnabled = BuildConfig.DEBUG
        val currentVersion = BuildConfig.VERSION_NAME.toDouble()
        val minimumVersion = StatsigService.getDouble(ParameterStoreKey.MINIMUM_APP_VERSION)
        return currentVersion < minimumVersion && !isDebugModeEnabled
    }

    @Composable
    fun ForceAppUpdateIfNecessary() {
        LaunchedEffect(Unit) {
            if (isUpdateRequired()) {
                bottomSheetViewModel.show(dismissible = false) { // TODO: Make non-dismissable
                    AppUpdateBottomSheet()
                }
            }
        }
    }

    CompositionLocalProvider(
        LocalBottomSheetModelProvider provides bottomSheetViewModel
    ) {
        when (authStatus.value) {
            AuthStatus.INITIALIZING -> LogoLoadingAnimation()

            AuthStatus.SIGNED_IN -> {
                InitializationStateHandler {
                    ForceAppUpdateIfNecessary()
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

            AuthStatus.SIGNED_OUT -> {
                ForceAppUpdateIfNecessary()
                UnauthenticatedStack()
            }
        }
        BottomSheetProvider()
    }
}

@Composable
private fun NavigateToAuthenticatedStack() {
    PaywallProvider {
        AuthenticatedStack()
    }
}
