package com.growthday.domain.repository

import com.amplifyframework.datastore.generated.model.Entity
import com.growthday.services.api.response.Response
import kotlinx.coroutines.flow.Flow

interface DashboardRepository {
    suspend fun getDailyFire(): Flow<Response<Entity>>
    suspend fun getFeaturedVideo(): Flow<Response<Entity>>
}
