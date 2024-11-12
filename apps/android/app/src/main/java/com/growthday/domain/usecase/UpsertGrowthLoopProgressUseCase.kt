package com.growthday.domain.usecase

import com.growthday.domain.repository.GrowthLoopRepository
import java.util.Date
import javax.inject.Inject

class UpsertGrowthLoopProgressUseCase @Inject constructor(
    private val growthLoopRepository: GrowthLoopRepository
) {
    suspend fun invoke(id: String, date: Date) {
        growthLoopRepository.upsertProgress(id, date)
    }
}
