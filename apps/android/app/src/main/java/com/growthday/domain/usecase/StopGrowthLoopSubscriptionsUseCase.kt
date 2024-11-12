package com.growthday.domain.usecase

import com.growthday.domain.repository.GrowthLoopRepository
import javax.inject.Inject

class StopGrowthLoopSubscriptionsUseCase @Inject constructor(
    private val growthLoopRepository: GrowthLoopRepository
) {
    fun invoke() {
        growthLoopRepository.cancelProgressSubscriptions()
    }
}
