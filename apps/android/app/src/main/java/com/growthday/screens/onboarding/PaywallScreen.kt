package com.growthday.screens.onboarding

import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.ui.tooling.preview.Preview
import com.growthday.enums.OfferPlacement
import com.growthday.services.analytics.AnalyticsService
import com.growthday.services.analytics.Click
import com.growthday.services.analytics.ElementType
import com.growthday.utils.Identifiers
import com.growthday.views.LocalPaywallProviderModel

@Composable
fun PaywallScreen(didPurchase: (Boolean) -> Unit) {
    LaunchedEffect(Unit) {
        AnalyticsService.screen(Identifiers.Screens.Onboarding.paywallPage)
    }

    val paywallProvider = LocalPaywallProviderModel.current
    paywallProvider.showPaywallForLockedContent(
        placement = OfferPlacement.MASTERY,
        validEntitlementsClickHandler = { didPurchase(true) },
        onComplete = {
            AnalyticsService.track(
                Click(
                    name = "Purchase",
                    type = ElementType.BUTTON,
                    elementId = "paywall-purchase-$it",
                    parentId = Identifiers.Screens.Onboarding.paywallPage
                )
            )
            didPurchase(it)
        }
    )
}

@Preview(showBackground = true)
@Composable
fun PaywallScreenPreview() {
    PaywallScreen {}
}
