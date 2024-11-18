package com.growthday.models

import android.util.Log
import com.growthday.domain.repository.RevenueCatRepository
import com.growthday.enums.Entitlement
import com.revenuecat.purchases.CustomerInfo
import com.revenuecat.purchases.EntitlementInfo
import com.revenuecat.purchases.Purchases
import com.revenuecat.purchases.interfaces.UpdatedCustomerInfoListener
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class SubscriptionPlan @Inject constructor() : UpdatedCustomerInfoListener {
    @Inject
    lateinit var revenueCatRepository: RevenueCatRepository

    private val coroutineScope = CoroutineScope(SupervisorJob() + Dispatchers.Main)

    private var _name = MutableStateFlow("No Subscription")
    val name = _name

    private var _status = MutableStateFlow(SubscriptionStatus.NONE)
    val status = _status

    private var _customerInfo = MutableStateFlow<CustomerInfo?>(null)
    val customerInfo = _customerInfo

    private var _currentSubscription = MutableStateFlow<Map.Entry<String, EntitlementInfo>?>(null)
    private val currentSubscription = _currentSubscription

    init {
        try {
            Purchases.sharedInstance.updatedCustomerInfoListener = this
            get()
        } catch (e: UninitializedPropertyAccessException) {
            Log.e("SubscriptionPlan", "Purchases is not initialized, attempting to configure", e)
            CoroutineScope(Dispatchers.Default).launch {
                revenueCatRepository.configure()
            }
        }
    }

    override fun onReceived(newCustomerInfo: CustomerInfo) {
        try {
            customerInfo.value = newCustomerInfo
            get()
        } catch (e: UninitializedPropertyAccessException) {
            Log.e("SubscriptionPlan", "Purchases is not initialized, attempting to configure", e)
            CoroutineScope(Dispatchers.Default).launch {
                revenueCatRepository.configure()
            }
        }
    }

    fun get() {
        coroutineScope.launch {
            refreshSubscription()
            refreshStatus()
            refreshPlanDetails()
            syncSubscriptionAttributes()
        }
    }

    fun isExternallyManaged(): Boolean {
        return customerInfo.value?.managementURL == null
    }

    private fun refreshSubscription() {
        val baseSubscriptionsLength = Entitlement.baseSubscription.size - 1

        for (index in 0..baseSubscriptionsLength) {
            val subscriptionId = Entitlement.baseSubscription[baseSubscriptionsLength - index].value
            val activeEntitlement =
                customerInfo.value?.entitlements?.active?.entries?.firstOrNull { it.key == subscriptionId }
            if (activeEntitlement != null) {
                currentSubscription.value = activeEntitlement
                break
            }
        }
    }

    private fun refreshStatus() {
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
        try {
            val productId = currentSubscription?.value?.value?.productIdentifier
            if (productId != null) {
                val product = revenueCatRepository.productBy(productId)
                if (product != null) {
                    name.value = product.title
                }
            }
        } catch (e: UninitializedPropertyAccessException) {
            Log.e("SubscriptionPlan", "Purchases is not initialized, attempting to configure", e)
            CoroutineScope(Dispatchers.Default).launch {
                revenueCatRepository.configure()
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
                revenueCatRepository.setAttributes(mapOf("active_sub_plan" to name.value))
            }

            SubscriptionStatus.CANCELLED -> {
                revenueCatRepository.setAttributes(mapOf("sub_status" to status.value.stringValue))
            }

            SubscriptionStatus.EXPIRED -> {
                revenueCatRepository.setAttributes(mapOf("sub_status" to status.value.stringValue))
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
