package com.growthday.domain.repository

import com.amplifyframework.datastore.generated.model.Entity
import com.growthday.models.room.entities.DashboardCardItemModel
import com.growthday.services.api.response.Response
import kotlinx.coroutines.flow.Flow
import java.util.Date

interface DashboardRepository {
    suspend fun getDailyFire(entityId: String): Flow<Response<Entity>>
    suspend fun getFeaturedVideo(entityId: String): Flow<Response<Entity>>
    suspend fun getDashboardCardItemsByDate(
        date: Date,
        forceUpdate: Boolean
    ): Flow<Response<List<DashboardCardItemModel>>>

    suspend fun getDashboardCardItemByEntityId(entityId: String): Flow<Response<DashboardCardItemModel>>
    suspend fun getDashboardCardItemById(id: String): Flow<Response<DashboardCardItemModel>>
}
