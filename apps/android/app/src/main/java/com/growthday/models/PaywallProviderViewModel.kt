package com.growthday.models

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.growthday.enums.Entitlement
import com.growthday.enums.OfferPlacement
import com.growthday.services.RevenueCatService
import com.growthday.services.api.queries.getEntity
import com.revenuecat.purchases.CustomerInfo
import com.revenuecat.purchases.models.StoreTransaction
import com.revenuecat.purchases.ui.revenuecatui.PaywallDialogOptions
import com.revenuecat.purchases.ui.revenuecatui.PaywallListener
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch

class PaywallProviderViewModel : ViewModel(), PaywallListener {
    private val _dialogOptions = MutableStateFlow<PaywallDialogOptions?>(null)
    val dialogOptions: StateFlow<PaywallDialogOptions?> = _dialogOptions
    private val _requiredEntitlements = MutableStateFlow(Entitlement.baseSubscription)
    val requiredEntitlements: StateFlow<List<Entitlement>> = _requiredEntitlements

    override fun onPurchaseCompleted(
        customerInfo: CustomerInfo,
        storeTransaction: StoreTransaction
    ) {
        super.onPurchaseCompleted(customerInfo, storeTransaction)
        CoroutineScope(Dispatchers.Main).launch {
            RevenueCatService.getCustomerInfo()
        }
    }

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
                    .setListener(this@PaywallProviderViewModel)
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

    fun getRequiredEntitlementsFor(entityId: String) {
        viewModelScope.launch {
            getEntity(entityId)?.let {
                _requiredEntitlements.value = it.requiredEntitlements.mapNotNull { rawValue ->
                    rawValue?.let { Entitlement.fromValue(it) }
                }
            }
        }
    }
}
