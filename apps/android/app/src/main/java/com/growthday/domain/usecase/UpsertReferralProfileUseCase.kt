package com.growthday.domain.usecase

import com.amplifyframework.datastore.generated.model.ReferralProfile
import com.growthday.domain.repository.ReferralsRepository
import com.growthday.services.api.response.Response
import javax.inject.Inject

class UpsertReferralProfileUseCase @Inject constructor(
    private val referralsRepository: ReferralsRepository
) {
    suspend fun invoke(paypalEmail: String, referralCode: String): ReferralProfile? {
        var profile: ReferralProfile? = null
        referralsRepository.getProfile().collect {
            if (it is Response.Success) {
                profile = it.data
            }
        }

        if (profile != null) {
            referralsRepository.updateProfile(paypalEmail, referralCode).collect {
                if (it is Response.Success) {
                    profile = it.data
                }
            }
        } else {
            referralsRepository.joinProgram(paypalEmail).collect {
                if (it is Response.Success) {
                    profile = it.data
                }
            }
        }
        return profile
    }
}
