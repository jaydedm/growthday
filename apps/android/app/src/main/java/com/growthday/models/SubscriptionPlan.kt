package com.growthday.models

import androidx.lifecycle.ViewModel
import com.google.firebase.Firebase
import com.google.firebase.crashlytics.crashlytics
import com.growthday.InitializationManager
import com.growthday.InitializationState
import com.growthday.enums.Entitlement
import com.growthday.enums.SubscriptionProduct
import com.growthday.services.RevenueCatService
import com.revenuecat.purchases.CustomerInfo
import com.revenuecat.purchases.EntitlementInfo
import com.revenuecat.purchases.Purchases
import com.revenuecat.purchases.interfaces.UpdatedCustomerInfoListener
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.launch

class SubscriptionPlan : UpdatedCustomerInfoListener, ViewModel() {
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
        coroutineScope.launch {
            InitializationManager.state.collect { state ->
                when (state) {
                    is InitializationState.Initialized -> {
                        try {
                            Purchases.sharedInstance.updatedCustomerInfoListener = this@SubscriptionPlan
                        } catch (e: Exception) {
                            Firebase.crashlytics.log("Error initializing SubscriptionPlan")
                            Firebase.crashlytics.recordException(e)
                        }
                    }

                    is InitializationState.Error -> {
                        Firebase.crashlytics.log("Initialization error: ${state.error.message}")
                    }

                    else -> Unit
                }
            }
        }
    }

    override fun onReceived(newCustomerInfo: CustomerInfo) {
        coroutineScope.launch {
            customerInfo.value = newCustomerInfo
            refreshSubscription()
            refreshStatus()
            refreshPlanDetails()
            syncSubscriptionAttributes()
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
        currentSubscription.value?.let { sub ->
            val entitlementInfo = sub.value
            val productId = entitlementInfo.productIdentifier
            val planId = entitlementInfo.productPlanIdentifier

            if (planId != null) { // Google Subscription
                SubscriptionProduct.byId("$productId:$planId")?.let {
                    name.value = it.displayName
                }
            } else {
                val product = RevenueCatService.productBy(productId)
                if (product != null) { // Apple Subscription
                    name.value = product.title
                } else if (status.value == SubscriptionStatus.ACTIVE) { // Stripe Subscription
                    Entitlement.fromValue(sub.key)?.let {
                        name.value = it.displayName()
                    }
                }
            }
        }
    }

    private fun isCancelled(): Boolean {
        val entitlement = currentSubscription.value
        val entitlementIsActive = entitlement?.value?.isActive == true
        val unsubscribeDetected = entitlement?.value?.unsubscribeDetectedAt != null

        return (entitlementIsActive && unsubscribeDetected)
    }

    private fun isExpired(): Boolean {
        val hasPurchased = customerInfo.value?.allPurchasedProductIds?.isEmpty() == false
        val hasActiveSubscription = customerInfo.value?.entitlements?.active?.isEmpty() == false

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
