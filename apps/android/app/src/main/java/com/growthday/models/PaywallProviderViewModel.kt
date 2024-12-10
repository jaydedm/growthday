package com.growthday.models

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.growthday.enums.Entitlement
import com.growthday.enums.OfferPlacement
import com.growthday.services.RevenueCatService
import com.growthday.services.api.queries.getEntity
import com.revenuecat.purchases.CustomerInfo
import com.revenuecat.purchases.models.StoreTransaction
import com.revenuecat.purchases.ui.revenuecatui.PaywallListener
import com.revenuecat.purchases.ui.revenuecatui.PaywallOptions
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch

class PaywallProviderViewModel : ViewModel() {

    private val _paywallOptions = MutableStateFlow<PaywallOptions?>(null)
    private val _requiredEntitlements = MutableStateFlow(Entitlement.baseSubscription)
    private val _showUltraPaywall = MutableStateFlow(false)
    val paywallOptions: StateFlow<PaywallOptions?> = _paywallOptions
    val showUltraPaywall: StateFlow<Boolean> = _showUltraPaywall
    val requiredEntitlements: StateFlow<List<Entitlement>> = _requiredEntitlements

    private fun fetchCustomerInfo() {
        CoroutineScope(Dispatchers.Main).launch {
            RevenueCatService.getCustomerInfo()
        }
    }

    fun showPaywallForLockedContent(
        entitlements: List<Entitlement> = Entitlement.baseSubscription,
        placement: OfferPlacement,
        validEntitlementsClickHandler: () -> Unit,
        onComplete: (Boolean) -> Unit,
    ) {
        viewModelScope.launch {
            val hasEntitlement =
                RevenueCatService.hasValidEntitlement(entitlements) || entitlements.isEmpty()
            val offering = RevenueCatService.currentOffering(placement)
            if (hasEntitlement) {
                validEntitlementsClickHandler()
            } else {
                _paywallOptions.value = PaywallOptions.Builder(
                    dismissRequest = {
                        _paywallOptions.value = null
                        onComplete(false)
                    }
                )
                    .setShouldDisplayDismissButton(true)
                    .setOffering(offering)
                    .setListener(
                        object : PaywallListener {
                            override fun onPurchaseCompleted(
                                customerInfo: CustomerInfo,
                                storeTransaction: StoreTransaction,
                            ) {
                                fetchCustomerInfo()
                                onComplete(true)
                            }

                            override fun onRestoreCompleted(customerInfo: CustomerInfo) {
                                fetchCustomerInfo()
                                onComplete(true)
                            }
                        }
                    )
                    .build()
            }
        }
    }

    fun showPaywall() {
        _paywallOptions.value = PaywallOptions.Builder(
            dismissRequest = { _paywallOptions.value = null }
        )
            .setShouldDisplayDismissButton(true)
            .build()
    }

    fun showUltraPaywall() {
        _showUltraPaywall.value = true
    }

    fun hideUltraPaywall() {
        _showUltraPaywall.value = false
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
