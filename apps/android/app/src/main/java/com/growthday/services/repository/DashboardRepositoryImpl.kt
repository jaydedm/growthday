package com.growthday.services.repository

import android.util.Log
import com.amplifyframework.datastore.generated.model.Entity
import com.growthday.domain.repository.DashboardRepository
import com.growthday.models.room.dao.DashboardCardItemDao
import com.growthday.models.room.entities.DashboardCardItemModel
import com.growthday.services.api.requests.DashboardRequests
import com.growthday.services.api.response.Response
import com.growthday.utils.formattedAsYYYYMMDD
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.flow
import kotlinx.coroutines.withContext
import java.util.Date
import javax.inject.Inject

class DashboardRepositoryImpl @Inject constructor(
    private val cardItemDao: DashboardCardItemDao,
) : DashboardRepository {

    override suspend fun getDashboardCardItemsByDate(
        date: Date,
        forceUpdate: Boolean
    ): Flow<Response<List<DashboardCardItemModel>>> =
        flow {
            try {
                val localCardItems = cardItemDao.getBy(date.formattedAsYYYYMMDD())
                if (localCardItems.isNotEmpty() && !forceUpdate) {
                    emit(Response.Success(localCardItems))
                } else {
                    DashboardRequests.getDashboardCard(date)?.let { cardData ->
                        val cardItemModels = cardData.children.map {
                            DashboardCardItemModel.from(it)
                        }
                        try {
                            withContext(Dispatchers.IO) {
                                cardItemDao.insertAll(cardItemModels)
                            }
                        } catch (e: Exception) {
                            Log.e("DashboardRepository", "Error inserting dashboard card items", e)
                        }
                        emit(Response.Success(cardItemModels))
                    }
                }
            } catch (e: Exception) {
                emit(Response.Error(e))
            }
        }

    override suspend fun getDashboardCardItemByEntityId(entityId: String): Flow<Response<DashboardCardItemModel>> =
        flow {
            try {
                val localCardItem = cardItemDao.getByEntityId(entityId)
                if (localCardItem != null) {
                    emit(Response.Success(localCardItem))
                } else {
                    emit(Response.Error(Exception("Failed to find local card item with entityId of: $entityId")))
                }
            } catch (e: Exception) {
                emit(Response.Error(e))
            }
        }

    override suspend fun getDashboardCardItemById(id: String): Flow<Response<DashboardCardItemModel>> =
        flow {
            try {
                val localCardItem = cardItemDao.getById(id)
                if (localCardItem != null) {
                    emit(Response.Success(localCardItem))
                } else {
                    emit(Response.Error(Exception("Failed to find local card item with id of: $id")))
                }
            } catch (e: Exception) {
                emit(Response.Error(e))
            }
        }

    override suspend fun getDailyFire(entityId: String): Flow<Response<Entity>> = flow {
        try {
            val result = DashboardRequests.getDailyFire(entityId)
            if (result != null) {
                emit(Response.Success(result))
            } else {
                emit(Response.Error(Exception("Failed to fetch daily fire")))
            }
        } catch (e: Exception) {
            emit(Response.Error(e))
        }
    }

    override suspend fun getFeaturedVideo(id: String): Flow<Response<Entity>> = flow {
        try {
            val result = DashboardRequests.getFeaturedVideo(id)
            if (result != null) {
                emit(Response.Success(result))
            } else {
                emit(Response.Error(Exception("Failed to fetch featured video")))
            }
        } catch (e: Exception) {
            emit(Response.Error(e))
        }
    }
}
