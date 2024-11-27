package com.growthday.domain.repository

import com.amplifyframework.datastore.generated.model.ReferralProfile
import com.growthday.services.api.requests.ReferralInfoResponse
import com.growthday.services.api.response.Response
import kotlinx.coroutines.flow.Flow

interface ReferralsRepository {
    suspend fun getReferralInfo(): Flow<Response<ReferralInfoResponse>>
    suspend fun getProfile(): Flow<Response<ReferralProfile>>
    suspend fun updateProfile(
        paypalEmail: String?,
        referralCode: String?
    ): Flow<Response<ReferralProfile>>

    suspend fun joinProgram(paypalEmail: String): Flow<Response<ReferralProfile>>
}
