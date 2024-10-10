package com.growthday.services.repository

import com.amplifyframework.datastore.generated.model.Entity
import com.amplifyframework.datastore.generated.model.EntityType
import com.growthday.domain.repository.DashboardRepository
import com.growthday.services.api.queries.listEntitiesByType
import com.growthday.services.api.response.Response
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.flow
import javax.inject.Inject

class DashboardRepositoryImpl @Inject constructor() : DashboardRepository {

    override suspend fun getDailyFire(): Flow<Response<Entity>> = flow {
        try {
            val result = listEntitiesByType(EntityType.DAILYFIRE, 5)
            if (result != null && result.items.count() > 0) {
                emit(Response.Success(result.items.first()))
            } else {
                emit(Response.Error(Exception("Failed to fetch daily fire")))
            }
        } catch (e: Exception) {
            emit(Response.Error(e))
        }
    }

    override suspend fun getFeaturedVideo(): Flow<Response<Entity>> = flow {
        try {
            val result = listEntitiesByType(EntityType.FEATURED_VIDEO, 5)
            if (result != null && result.items.count() > 0) {
                emit(Response.Success(result.items.first()))
            } else {
                emit(Response.Error(Exception("Failed to fetch featured video")))
            }
        } catch (e: Exception) {
            emit(Response.Error(e))
        }
    }
}
