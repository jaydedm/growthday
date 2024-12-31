package com.growthday.services

import android.content.Context
import android.util.Log
import com.growthday.enums.Entitlement
import com.growthday.enums.OfferPlacement
import com.revenuecat.purchases.CacheFetchPolicy
import com.revenuecat.purchases.CustomerInfo
import com.revenuecat.purchases.LogLevel
import com.revenuecat.purchases.Offering
import com.revenuecat.purchases.Purchases
import com.revenuecat.purchases.PurchasesConfiguration
import com.revenuecat.purchases.PurchasesException
import com.revenuecat.purchases.awaitCustomerInfo
import com.revenuecat.purchases.awaitGetProducts
import com.revenuecat.purchases.awaitLogIn
import com.revenuecat.purchases.awaitOfferings
import com.revenuecat.purchases.interfaces.UpdatedCustomerInfoListener
import com.revenuecat.purchases.models.StoreProduct
import com.revenuecat.purchases.syncAttributesAndOfferingsIfNeededWith
import kotlinx.coroutines.channels.awaitClose
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.callbackFlow
import kotlinx.coroutines.flow.distinctUntilChanged
import kotlin.collections.toSet

class RevenueCatService {
    companion object {
        suspend fun hasValidEntitlement(entitlements: List<Entitlement>): Boolean {
            try {
                val customerInfo = Purchases.sharedInstance.awaitCustomerInfo()
                return checkEntitlements(customerInfo, entitlements)
            } catch (e: UninitializedPropertyAccessException) {
                Log.e(
                    "RevenueCatService",
                    "Purchases not initialized, attempting to configure: $e"
                )
            } catch (e: Exception) {
                print("Error checking entitlements: $e")
            }
            return false
        }

        suspend fun getUserEntitlements(): List<Entitlement> {
            return try {
                val customerInfo = Purchases.sharedInstance.awaitCustomerInfo()
                customerInfo.entitlements.active.keys.mapNotNull { Entitlement.fromValue(it) }
            } catch (e: UninitializedPropertyAccessException) {
                Log.e(
                    "RevenueCatService",
                    "Purchases not initialized, attempting to configure: $e"
                )
                return emptyList()
            } catch (e: Exception) {
                print("Error checking entitlements: $e")
                return emptyList()
            }
        }

        suspend fun configure(context: Context, apiKey: String) {
            try {
                Purchases.logLevel == LogLevel.INFO
                val config = PurchasesConfiguration.Builder(context, apiKey).build()
                Purchases.configure(config)
            } catch (e: Exception) {
                Log.e("RevenueCatService", "Error configuring RevenueCat", e)
            }
        }


        fun signOut() {
            try {
                Purchases.sharedInstance.logOut()
            } catch (e: UninitializedPropertyAccessException) {
                Log.e(
                    "RevenueCatService",
                    "Purchases not initialized, attempting to configure: $e"
                )
            }
        }

        fun setAttributes(attributes: Map<String, String>) {
            try {
                Purchases.sharedInstance.setAttributes(attributes)
                Purchases.sharedInstance.syncAttributesAndOfferingsIfNeededWith({
                    print("Error syncing customer attributes: $it")
                }) {}
            } catch (e: UninitializedPropertyAccessException) {
                Log.e(
                    "RevenueCatService",
                    "Purchases not initialized, attempting to configure: $e"
                )
            }
        }

        suspend fun signIn(
            userId: String,
            email: String? = null,
            phoneNumber: String? = null,
            firstName: String? = null,
            lastName: String? = null,
        ) {
            try {
                Purchases.sharedInstance.awaitLogIn(userId)
                val attributes = mutableMapOf<String, String>()
                if (firstName != null && lastName != null) {
                    attributes["${'$'}displayName"] = "$firstName $lastName"
                }
                if (email != null) {
                    attributes["${'$'}email"] = email
                }
                if (phoneNumber != null) {
                    attributes["${'$'}phoneNumber"] = phoneNumber
                }
                setAttributes(attributes)
            } catch (e: UninitializedPropertyAccessException) {
                Log.e(
                    "RevenueCatService",
                    "Purchases not initialized, attempting to configure: $e"
                )
            }
        }

        suspend fun productBy(id: String): StoreProduct? {
            try {
                return Purchases.sharedInstance.awaitGetProducts(listOf(id)).first()
            } catch (e: PurchasesException) {
                print("Purchases Exception: $e")
            }

            return null
        }

        suspend fun currentOffering(placement: OfferPlacement): Offering? {
            try {
                val offering = Purchases.sharedInstance.awaitOfferings()
                return offering.getCurrentOfferingForPlacement(placementId = placement.value)
            } catch (e: UninitializedPropertyAccessException) {
                Log.e(
                    "RevenueCatService",
                    "Purchases not initialized, attempting to configure: $e"
                )
            } catch (e: Exception) {
                print("Error fetching the current offering: $e")
            }

            return null
        }

        fun observeEntitlementStatus(entitlements: List<Entitlement>): Flow<Boolean> =
            callbackFlow {
                val listener = object : UpdatedCustomerInfoListener {
                    override fun onReceived(customerInfo: CustomerInfo) {
                        val requiredEntitlements = entitlements.map { it.value }.toSet()
                        val activeEntitlements = customerInfo.entitlements.active.keys
                        trySend(
                            activeEntitlements.intersect(requiredEntitlements).isNotEmpty()
                        )
                    }
                }

                // Initial check
                try {
                    val customerInfo = Purchases.sharedInstance.awaitCustomerInfo()
                    trySend(checkEntitlements(customerInfo, entitlements))
                } catch (e: Exception) {
                    Log.e("RevenueCatService", "Error checking initial entitlements: $e")
                    trySend(false)
                }

                Purchases.sharedInstance.updatedCustomerInfoListener = listener

                awaitClose {
                    Purchases.sharedInstance.removeUpdatedCustomerInfoListener()
                }
            }.distinctUntilChanged()

        suspend fun getCustomerInfo() {
            Purchases.sharedInstance.awaitCustomerInfo(
                CacheFetchPolicy.FETCH_CURRENT
            )
        }

        fun checkEntitlements(
            customerInfo: CustomerInfo,
            entitlements: List<Entitlement>
        ): Boolean {
            val requiredEntitlements = entitlements.map { it.value }.toSet()
            val activeEntitlements = customerInfo.entitlements.active.keys
            return activeEntitlements.intersect(requiredEntitlements).isNotEmpty()
        }
    }
}
