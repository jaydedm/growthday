package com.growthday.domain.usecase

import com.growthday.domain.repository.BrazeRepository
import javax.inject.Inject

class IdentifyBrazeUserUseCase @Inject constructor(
    private val brazeRepository: BrazeRepository
) {
    fun invoke(userId: String) {
        brazeRepository.identifyUser(userId)
    }
}
