package com.growthday.domain.usecase

import com.growthday.domain.repository.GrowthLoopRepository
import com.growthday.models.room.entities.GrowthLoopStepModel
import javax.inject.Inject

class GetGrowthLoopStepByIdUseCase @Inject constructor(
    private val growthLoopRepository: GrowthLoopRepository
) {
    suspend fun invoke(id: String): GrowthLoopStepModel? = growthLoopRepository.getStepBy(id)
}
