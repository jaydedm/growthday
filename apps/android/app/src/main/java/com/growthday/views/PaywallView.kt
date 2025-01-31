package com.growthday.views

import androidx.compose.runtime.Composable
import com.growthday.utils.HideMiniPlayer
import com.revenuecat.purchases.ui.revenuecatui.Paywall
import com.revenuecat.purchases.ui.revenuecatui.PaywallOptions

@Composable
fun PaywallView(dismissRequest: () -> Unit) {
    HideMiniPlayer()
    Paywall(
        options = PaywallOptions.Builder(
            dismissRequest = dismissRequest
        )
            .setShouldDisplayDismissButton(true)
            .build()
    )
}
