package com.growthday.services

import android.app.Application
import android.provider.Settings.Global
import com.revenuecat.purchases.CacheFetchPolicy
import com.revenuecat.purchases.CustomerInfo
import com.revenuecat.purchases.LogLevel
import com.revenuecat.purchases.Offering
import com.revenuecat.purchases.Purchases
import com.revenuecat.purchases.PurchasesConfiguration
import com.revenuecat.purchases.awaitCustomerInfo
import com.revenuecat.purchases.awaitGetProducts
import com.revenuecat.purchases.awaitLogIn
import com.revenuecat.purchases.awaitOfferings
import com.revenuecat.purchases.models.StoreProduct
import com.revenuecat.purchases.syncAttributesAndOfferingsIfNeededWith
import com.statsig.androidsdk.Statsig
import kotlinx.coroutines.GlobalScope
import kotlinx.coroutines.launch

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

    suspend fun hasValidEntitlement(entitlements: List<Entitlement>): Boolean {
        try {
            val customerInfo = Purchases.sharedInstance.awaitCustomerInfo()
            val requiredEntitlements = entitlements.map { it.value }.toSet()
            val activeEntitlements = customerInfo.entitlements.active.keys

            return activeEntitlements.intersect(requiredEntitlements).isNotEmpty()
        } catch (e: Exception) {
            print("Error checking entitlements: $e")
        }

        return false
    }

    suspend fun productBy(id: String): StoreProduct {
        return Purchases.sharedInstance.awaitGetProducts(listOf(id)).first()
    }

    fun setAttributes(attributes: Map<String, String>) {
        GlobalScope.launch {
            Purchases.sharedInstance.setAttributes(attributes)
            Purchases.sharedInstance.syncAttributesAndOfferingsIfNeededWith({
                print("Error syncing customer attributes: $it")
            }) {}
        }
    }

    suspend fun currentOffering(placement: OfferPlacement = OfferPlacement.ONBOARDING): Offering? {
        try {
            val offering = Purchases.sharedInstance.awaitOfferings()
            return offering.getCurrentOfferingForPlacement(placementId = placement.value)
        } catch (e: Exception) {
            print("Error fetching the current offering: $e")
        }

        return null
    }
}

enum class OfferPlacement(val value: String) {
    ONBOARDING("onboarding"),
    CHANGE_SUSCRIPTION("change-subscription"),
    LIFESCORES("lifescores"),
    CHECKLIST("checklist"),
    JOURNAL("journal"),
    NONE("default")
}

enum class Entitlement(val value: String) {
    STARTER("subscription.starter"),
    PRO("subscription.pro"),
    MASTERY("subscription.mastery"),
    NONE("default");

    companion object {
        val baseSubscription: List<Entitlement>
            get() = listOf(STARTER, PRO, MASTERY)
    }
}
