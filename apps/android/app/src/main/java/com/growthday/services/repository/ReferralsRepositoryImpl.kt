package com.growthday.services.repository

import com.amplifyframework.datastore.generated.model.ReferralProfile
import com.growthday.domain.repository.ReferralsRepository
import com.growthday.services.api.requests.LeaderboardRequests
import com.growthday.services.api.requests.ReferralInfoResponse
import com.growthday.services.api.requests.ReferralRequests
import com.growthday.services.api.response.Response
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.flow
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class ReferralsRepositoryImpl @Inject constructor() : ReferralsRepository {

    override suspend fun getReferralInfo(): Flow<Response<ReferralInfoResponse>> = flow {
        emit(Response.Loading)
        try {
            LeaderboardRequests.getReferralInfo().let {
                if (it.referralProfile != null && it.referralEarningsSummary != null) {
                    emit(Response.Success(it))
                } else {
                    emit(Response.Error(Exception("Referral info not found")))
                }
            }
        } catch (e: Exception) {
            emit(Response.Error(e))
        }
    }

    override suspend fun getProfile(): Flow<Response<ReferralProfile>> = flow {
        try {
            val res = ReferralRequests.getProfile()
            if (res != null) {
                emit(Response.Success(res))
            } else {
                emit(Response.Error(Exception("Profile not found")))
            }
        } catch (e: Exception) {
            emit(Response.Error(e))
        }
    }

    override suspend fun updateProfile(
        paypalEmail: String?,
        referralCode: String?
    ): Flow<Response<ReferralProfile>> = flow {
        try {
            val res = ReferralRequests.updateProfile(paypalEmail, referralCode)
            if (res != null) {
                emit(Response.Success(res))
            } else {
                emit(Response.Error(Exception("Profile not found")))
            }
        } catch (e: Exception) {
            emit(Response.Error(e))
        }
    }


    override suspend fun joinProgram(paypalEmail: String): Flow<Response<ReferralProfile>> = flow {
        try {
            val res = ReferralRequests.joinProgram(paypalEmail)
            if (res != null) {
                emit(Response.Success(res))
            } else {
                emit(Response.Error(Exception("Profile not found")))
            }
        } catch (e: Exception) {
            emit(Response.Error(e))
        }
    }
}
