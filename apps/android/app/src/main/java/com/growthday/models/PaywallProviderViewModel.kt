package com.growthday.models

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.growthday.enums.Entitlement
import com.growthday.enums.OfferPlacement
import com.growthday.services.RevenueCatService
import com.revenuecat.purchases.ui.revenuecatui.PaywallDialogOptions
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

class PaywallProviderViewModel : ViewModel() {
    private val _dialogOptions = MutableStateFlow<PaywallDialogOptions?>(null)
    val dialogOptions: StateFlow<PaywallDialogOptions?> = _dialogOptions

    fun showPaywallForLockedContent(
        entitlements: List<Entitlement> = Entitlement.baseSubscription,
        placement: OfferPlacement,
        validEntitlementsClickHandler: () -> Unit
    ) {
        viewModelScope.launch {
            val hasEntitlement = RevenueCatService.hasValidEntitlement(entitlements)
            val offering = RevenueCatService.currentOffering(placement)
            if (hasEntitlement) {
                validEntitlementsClickHandler()
            } else {
                _dialogOptions.value = PaywallDialogOptions.Builder()
                    .setShouldDisplayBlock { true }
                    .setOffering(offering)
                    .setDismissRequest { _dialogOptions.value = null }
                    .build()
            }
        }
    }

    fun showPaywall() {
        _dialogOptions.value = PaywallDialogOptions.Builder()
            .setShouldDisplayBlock { true }
            .setDismissRequest { _dialogOptions.value = null }
            .build()
    }
}
