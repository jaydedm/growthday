package com.growthday.domain.repository

import com.growthday.enums.Entitlement
import com.growthday.enums.OfferPlacement
import com.revenuecat.purchases.Offering
import com.revenuecat.purchases.models.StoreProduct

interface RevenueCatRepository {
    fun setAttributes(attributes: Map<String, String>)
    suspend fun signOut()
    suspend fun configure()
    suspend fun signIn(userId: String)
    suspend fun hasValidEntitlement(entitlements: List<Entitlement>): Boolean
    suspend fun productBy(id: String): StoreProduct
    suspend fun currentOffering(placement: OfferPlacement = OfferPlacement.ONBOARDING): Offering?
}
