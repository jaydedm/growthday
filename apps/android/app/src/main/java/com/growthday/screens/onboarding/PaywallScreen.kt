package com.growthday.screens.onboarding

import androidx.compose.runtime.Composable
import androidx.compose.ui.tooling.preview.Preview
import com.growthday.enums.OfferPlacement
import com.growthday.views.LocalPaywallProviderModel

@Composable
fun PaywallScreen(didPurchase: (Boolean) -> Unit) {
    val paywallProvider = LocalPaywallProviderModel.current
    paywallProvider.showPaywallForLockedContent(
        placement = OfferPlacement.MASTERY,
        validEntitlementsClickHandler = { didPurchase(true) },
        onComplete = { didPurchase(it) }
    )
}

@Preview(showBackground = true)
@Composable
fun PaywallScreenPreview() {
    PaywallScreen {}
}
