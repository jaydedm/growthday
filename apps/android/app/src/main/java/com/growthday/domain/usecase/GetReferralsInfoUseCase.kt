package com.growthday.domain.usecase

import com.growthday.domain.repository.ReferralsRepository
import com.growthday.services.api.requests.ReferralInfoResponse
import com.growthday.services.api.response.Response
import kotlinx.coroutines.flow.Flow
import javax.inject.Inject

class GetReferralsInfoUseCase @Inject constructor(
    private val referralsRepository: ReferralsRepository
) {
    suspend fun invoke(): Flow<Response<ReferralInfoResponse>> =
        referralsRepository.getReferralInfo()
}
