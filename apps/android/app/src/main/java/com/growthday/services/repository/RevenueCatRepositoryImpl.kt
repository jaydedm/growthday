package com.growthday.services.repository

import android.content.Context
import android.util.Log
import com.amplifyframework.kotlin.core.Amplify
import com.growthday.domain.repository.RevenueCatRepository
import com.growthday.domain.repository.StatsigRepository
import com.growthday.enums.Entitlement
import com.growthday.enums.OfferPlacement
import com.growthday.enums.ParameterStoreKey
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
import dagger.hilt.android.qualifiers.ApplicationContext
import javax.inject.Inject

class RevenueCatRepositoryImpl @Inject constructor(
    @ApplicationContext private val context: Context,
) : RevenueCatRepository {
    @Inject
    lateinit var statsigRepository: StatsigRepository

    override suspend fun configure() {
        try {
            Purchases.logLevel == LogLevel.INFO
            val apiKey = statsigRepository.store(ParameterStoreKey.REVENUECAT_API_KEY)
            val config = PurchasesConfiguration.Builder(context.applicationContext, apiKey).build()
            Purchases.configure(config)
        } catch (e: Exception) {
            Log.e("RevenueCatRepository", "Error configuring RevenueCat", e)
        }
    }

    override suspend fun signOut() {
        try {
            val userId = Amplify.Auth.getCurrentUser().userId
            Purchases.sharedInstance.awaitLogIn(userId)
        } catch (e: UninitializedPropertyAccessException) {
            Log.e("RevenueCatRepository", "Purchases not initialized, attempting to configure", e)
        }
    }

    override fun setAttributes(attributes: Map<String, String>) {
        try {
            Purchases.sharedInstance.setAttributes(attributes)
            Purchases.sharedInstance.syncAttributesAndOfferingsIfNeededWith({
                print("Error syncing customer attributes: $it")
            }) {}
        } catch (e: UninitializedPropertyAccessException) {
            Log.e("RevenueCatRepository", "Purchases not initialized, attempting to configure", e)
        }
    }

    override suspend fun signIn(userId: String) {
        try {
            Purchases.sharedInstance.awaitLogIn(userId)
        } catch (e: UninitializedPropertyAccessException) {
            Log.e("RevenueCatRepository", "Purchases not initialized, attempting to configure", e)
        }
    }

    override suspend fun hasValidEntitlement(entitlements: List<Entitlement>): Boolean {
        try {
            val customerInfo = Purchases.sharedInstance.awaitCustomerInfo()
            val requiredEntitlements = entitlements.map { it.value }.toSet()
            val activeEntitlements = customerInfo.entitlements.active.keys

            return activeEntitlements.intersect(requiredEntitlements).isNotEmpty()
        } catch (e: UninitializedPropertyAccessException) {
            Log.e("RevenueCatRepository", "Purchases not initialized, attempting to configure", e)
        } catch (e: Exception) {
            print("Error checking entitlements: $e")
        }
        return false
    }

    override suspend fun productBy(id: String): StoreProduct {
        return Purchases.sharedInstance.awaitGetProducts(listOf(id)).first()
    }

    override suspend fun currentOffering(placement: OfferPlacement): Offering? {
        try {
            val offering = Purchases.sharedInstance.awaitOfferings()
            return offering.getCurrentOfferingForPlacement(placementId = placement.value)
        } catch (e: UninitializedPropertyAccessException) {
            Log.e("RevenueCatRepository", "Purchases not initialized, attempting to configure", e)
        } catch (e: Exception) {
            print("Error fetching the current offering: $e")
        }

        return null
    }

}
