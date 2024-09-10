package com.growthday.services

import android.app.Application
import com.revenuecat.purchases.CustomerInfo
import com.revenuecat.purchases.LogLevel
import com.revenuecat.purchases.Purchases
import com.revenuecat.purchases.PurchasesConfiguration
import com.revenuecat.purchases.awaitCustomerInfo
import com.revenuecat.purchases.awaitLogIn
import com.revenuecat.purchases.awaitOfferings
import com.statsig.androidsdk.Statsig

object RevenueCatService {
    fun configure(application: Application) {
        Purchases.logLevel == LogLevel.INFO

        val dynamicConfig = Statsig.getConfig("elrond")
        val apiKey = dynamicConfig.getString("revenueCatGoogleApiKey", "") ?: ""
        val config = PurchasesConfiguration.Builder(application.applicationContext, apiKey).build()
        Purchases.configure(config)
    }

    suspend fun signIn(userId: String) {
        Purchases.sharedInstance.awaitLogIn(userId)
    }

    fun signOut() {
        Purchases.sharedInstance.logOut()
    }

    fun hasValidEntitlement(customerInfo: CustomerInfo, entitlements: List<Entitlement>): Boolean {
        try {
            val requiredEntitlements = entitlements.map { it.value }.toSet()
            val activeEntitlements = customerInfo.entitlements.active.keys

            return activeEntitlements.intersect(requiredEntitlements).isNotEmpty()
        } catch (e: Exception) {
            print("Error checking entitlements: $e")
        }

        return false
    }

    suspend fun currentOffering(placement: OfferPlacement = OfferPlacement.ONBOARDING) {
        try {
        val offering = Purchases.sharedInstance.awaitOfferings()
            val currentOffering = offering.getCurrentOfferingForPlacement(placementId = placement.value)
        } catch (e: Exception) {
            print("Error fetching the current offering: $e")
        }
    }
}

enum class OfferPlacement(val value: String) {
    ONBOARDING("onboarding")
}

enum class Entitlement(val value: String) {
    STARTER("subscription.starter"),
    PRO("subscription.pro"),
    MASTERY("subscription.mastery");

    companion object {
        val baseSubscription: List<Entitlement>
            get() = listOf(STARTER, PRO, MASTERY)
    }
}
