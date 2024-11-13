package com.growthday.domain.repository

import com.growthday.models.room.entities.GrowthLoopStepModel
import java.util.Date

interface GrowthLoopRepository {
    fun subscribeToProgress()
    fun cancelProgressSubscriptions()
    suspend fun getStepBy(id: String): GrowthLoopStepModel?
    suspend fun fetchProgress()
    suspend fun upsertProgress(id: String, stepCompleteTime: Date)
}
