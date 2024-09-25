package com.growthday.views

import androidx.compose.runtime.Composable
import com.revenuecat.purchases.ui.revenuecatui.Paywall
import com.revenuecat.purchases.ui.revenuecatui.PaywallOptions

@Composable
fun PaywallView(dismissRequest: () -> Unit) {
    Paywall(
        options = PaywallOptions.Builder(
            dismissRequest = dismissRequest
        )
        .build()
    )
}
