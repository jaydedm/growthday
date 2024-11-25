package com.growthday.domain.repository

import com.growthday.models.room.entities.GrowthLoopStepModel
import kotlinx.coroutines.flow.StateFlow

interface GrowthLoopRepository {
    val isShowingCompletionModal: StateFlow<Boolean>
    fun hideCompletionModal()
    fun subscribeToProgress()
    fun cancelProgressSubscriptions()
    suspend fun getStepBy(id: String): GrowthLoopStepModel?
    suspend fun fetchProgress()
    suspend fun upsertProgress(id: String)
}
