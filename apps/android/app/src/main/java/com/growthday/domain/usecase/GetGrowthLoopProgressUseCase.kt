package com.growthday.domain.usecase

import com.growthday.domain.repository.GrowthLoopRepository
import javax.inject.Inject

class GetGrowthLoopProgressUseCase @Inject constructor(
    private val growthLoopRepository: GrowthLoopRepository
) {
    suspend fun invoke() {
        growthLoopRepository.updateLocalProgress()
    }
}
