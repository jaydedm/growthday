package com.growthday.domain.repository

import java.util.Date

interface GrowthLoopRepository {
    fun subscribeToProgress()
    fun cancelProgressSubscriptions()
    suspend fun fetchProgress()
    suspend fun upsertProgress(id: String, stepCompleteTime: Date)
}
