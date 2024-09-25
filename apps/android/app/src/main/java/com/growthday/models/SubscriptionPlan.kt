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

    var _customerInfo = MutableStateFlow<CustomerInfo?>(null)
    val customerInfo = _customerInfo

    init {
        Purchases.sharedInstance.updatedCustomerInfoListener = this
        GlobalScope.launch { get() }
    }

    override fun onReceived(_customerInfo: CustomerInfo) {
        customerInfo.value = _customerInfo
        GlobalScope.launch { get() }
    }

    suspend fun get() {
        val currentSubscription = currentSubscription()
        val productId = currentSubscription?.value?.productIdentifier

        if (productId != null) {
            val product = RevenueCatService.productBy(productId)
            if (product != null) {
                name.value = product.title
            }
        }

        RevenueCatService.setAttributes(mapOf("active_sub_plan" to name.value))
    }

    private fun currentSubscription(): Map.Entry<String, EntitlementInfo>? {
        val baseSubscriptionsLength = Entitlement.baseSubscription.size - 1
        var currentSubscription: Map.Entry<String, EntitlementInfo>? = null

        for (index in 0..baseSubscriptionsLength) {
            val subscriptionId = Entitlement.baseSubscription[baseSubscriptionsLength - index].value
            val activeEntitlement = customerInfo.value?.entitlements?.active?.entries?.firstOrNull { it.key == subscriptionId }
            if (activeEntitlement != null) {
                currentSubscription = activeEntitlement
                break
            }
        }

        return currentSubscription
    }
}
