package com.growthday.models

import com.growthday.services.Entitlement
import com.growthday.services.RevenueCatService
import com.revenuecat.purchases.CustomerInfo
import com.revenuecat.purchases.EntitlementInfo
import com.revenuecat.purchases.Purchases
import com.revenuecat.purchases.interfaces.UpdatedCustomerInfoListener
import kotlinx.coroutines.GlobalScope
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.launch

class SubscriptionPlan: UpdatedCustomerInfoListener {
    private var _name = MutableStateFlow("No Subscription")
    val name = _name

    private var _status = MutableStateFlow<SubscriptionStatus>(SubscriptionStatus.NONE)
    val status = _status

    private var _customerInfo = MutableStateFlow<CustomerInfo?>(null)
    val customerInfo = _customerInfo

    private var _currentSubscription = MutableStateFlow<Map.Entry<String, EntitlementInfo>?>(null)
    val currentSubscription = _currentSubscription

    init {
        Purchases.sharedInstance.updatedCustomerInfoListener = this
        GlobalScope.launch { get() }
    }

    override fun onReceived(newCustomerInfo: CustomerInfo) {
        customerInfo.value = newCustomerInfo
        GlobalScope.launch { get() }
    }

    suspend fun get() {
        refreshSubscription()
        refreshStatus()
        refreshPlanDetails()
        syncSubscriptionAttributes()
    }

    fun isExternallyManaged(): Boolean {
        return customerInfo.value?.managementURL == null
    }

    private suspend fun refreshSubscription() {
        val baseSubscriptionsLength = Entitlement.baseSubscription.size - 1

        for (index in 0..baseSubscriptionsLength) {
            val subscriptionId = Entitlement.baseSubscription[baseSubscriptionsLength - index].value
            val activeEntitlement = customerInfo.value?.entitlements?.active?.entries?.firstOrNull { it.key == subscriptionId }
            if (activeEntitlement != null) {
                currentSubscription.value = activeEntitlement
                break
            }
        }
    }

    private suspend fun refreshStatus() {
        if (isActive()) {
            status.value = SubscriptionStatus.ACTIVE
        }

        if (isExpired()) {
            status.value = SubscriptionStatus.EXPIRED
        }

        if (isCancelled()) {
            status.value = SubscriptionStatus.CANCELLED
        }
    }

    private suspend fun refreshPlanDetails() {
        val productId = currentSubscription?.value?.value?.productIdentifier

        if (productId != null) {
            val product = RevenueCatService.productBy(productId)
            if (product != null) {
                name.value = product.title
            }
        }
    }

    private fun isCancelled(): Boolean {
        val entitlement = currentSubscription.value
        val entitlementIsActive = entitlement?.value?.isActive == true
        val unsubscribeDetected = entitlement?.value?.unsubscribeDetectedAt != null

        return (entitlementIsActive && !unsubscribeDetected)
    }

    private fun isExpired(): Boolean {
        val hasPurchased = customerInfo.value?.allPurchasedProductIds?.isEmpty() == false
        val hasActiveSubscription = customerInfo.value?.entitlements?.active?.isEmpty() == true

        return (hasPurchased && !hasActiveSubscription)
    }

    private fun isActive(): Boolean {
        return customerInfo.value?.entitlements?.active?.isNotEmpty() == true
    }

    private fun syncSubscriptionAttributes() {
        when (status.value) {
            SubscriptionStatus.ACTIVE -> {
                RevenueCatService.setAttributes(mapOf("active_sub_plan" to name.value))
            }
            SubscriptionStatus.CANCELLED -> {
                RevenueCatService.setAttributes(mapOf("sub_status" to status.value.stringValue))
            }
            SubscriptionStatus.EXPIRED -> {
                RevenueCatService.setAttributes(mapOf("sub_status" to status.value.stringValue))
            }
            SubscriptionStatus.NONE -> return
        }
    }
}

enum class SubscriptionStatus(val stringValue: String) {
    ACTIVE("active"),
    CANCELLED("cancelled"),
    EXPIRED("expired"),
    NONE("default")
}
