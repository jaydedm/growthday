package com.growthday.navigation

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.livedata.observeAsState
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import com.growthday.LocalAuthSession
import com.growthday.models.AuthStatus
import com.growthday.services.DataDogService
import com.growthday.services.Entitlement
import com.growthday.services.RevenueCatService
import com.growthday.services.StatsigService
import com.growthday.services.analytics.AnalyticsService
import com.growthday.utils.Identifiers
import com.revenuecat.purchases.ui.revenuecatui.PaywallDialog
import com.revenuecat.purchases.ui.revenuecatui.PaywallDialogOptions

@Composable
fun AppNavigator() {
    val authSession = LocalAuthSession.current
    val authStatus = authSession.authStatus.observeAsState()
    val userId = authSession.userId.observeAsState()
    val email = authSession.email.observeAsState()
    var isShowingPaywall by remember { mutableStateOf(false) }

    LaunchedEffect(Unit) {
        authSession.initialize()
    }

    LaunchedEffect(userId.value) {
        if (userId.value != null) {
            AnalyticsService.identify(userId.value!!)
            RevenueCatService.signIn(userId.value!!)
            StatsigService.identify(userId.value!!, email = email.value)
            DataDogService.identify(userId.value!!, email = email.value)
        }
    }

    LaunchedEffect(Unit) {
        isShowingPaywall = !RevenueCatService.hasValidEntitlement(Entitlement.baseSubscription)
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
            AuthenticatedStack()
            PaywallDialog(
                PaywallDialogOptions.Builder()
                    .setShouldDisplayBlock {
                        isShowingPaywall
                    }
                    .build()
            )
        }

        AuthStatus.SIGNED_OUT -> {
            UnauthenticatedStack()
        }

        else -> {}
    }
}
