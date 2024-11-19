package com.growthday.domain.repository

import com.growthday.models.state.StreakState
import com.growthday.services.api.response.Response
import kotlinx.coroutines.flow.Flow

interface StreaksRepository {
    suspend fun getStreakStateFlow(): Flow<Response<StreakState>>
}
