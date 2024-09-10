package com.growthday.navigation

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
import com.amplifyframework.kotlin.auth.Auth
import com.growthday.LocalAuthSession
import com.growthday.models.AuthStatus
import com.growthday.models.RecentlyPlayedModel
import com.growthday.services.Entitlement
import com.growthday.services.RevenueCatService
import com.growthday.services.analytics.AnalyticsService
import com.growthday.utils.Identifiers
import com.revenuecat.purchases.CustomerInfo
import com.revenuecat.purchases.models.StoreTransaction
import com.revenuecat.purchases.ui.revenuecatui.PaywallDialog
import com.revenuecat.purchases.ui.revenuecatui.PaywallDialogOptions
import com.revenuecat.purchases.ui.revenuecatui.PaywallListener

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
            RevenueCatService.signIn(userId.value!!)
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
            AuthenticatedStack()
            PaywallDialog(
                PaywallDialogOptions.Builder()
                    .setShouldDisplayBlock {
                        !RevenueCatService.hasValidEntitlement(it, Entitlement.baseSubscription)
                    }
                    .setListener(
                        object : PaywallListener {
                            override fun onPurchaseCompleted(customerInfo: CustomerInfo, storeTransaction: StoreTransaction) {}
                            override fun onRestoreCompleted(customerInfo: CustomerInfo) {}
                        }
                    )
                    .build()
            )
        }

        AuthStatus.SIGNED_OUT -> {
            UnauthenticatedStack()
        }

        else -> {}
    }
}
