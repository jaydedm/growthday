package com.growthday.growthday.models

import androidx.lifecycle.MutableLiveData
import com.amplifyframework.api.graphql.GraphQLRequest
import com.amplifyframework.api.graphql.PaginatedResult
import com.amplifyframework.datastore.generated.model.Entity
import com.amplifyframework.datastore.generated.model.EntityType
import com.growthday.growthday.services.api.FetchStatus
import com.growthday.growthday.services.api.GrowthDayAPI
import com.growthday.growthday.services.api.queries.listEntitiesByType

class ViewAllEntitiesModel {
    private val limit = 15
    private val nextPageReq = MutableLiveData<GraphQLRequest<PaginatedResult<Entity>>?>(null)
    val entityType = MutableLiveData<EntityType?>(null)
    val allEntities = MutableLiveData(emptyList<Entity>())
    val status = MutableLiveData(FetchStatus.LOADING_DATA)

    suspend fun initialize(type: EntityType) {
        entityType.value = type
        listEntitiesByType(type, limit)?.let {
            nextPageReq.postValue(it.requestForNextResult)
            allEntities.postValue(it.items.toList())
            status.postValue(FetchStatus.SUCCESS)
        }
    }

    suspend fun nextPage() {
        nextPageReq.value?.let {
            val currentEntities = allEntities.value
            GrowthDayAPI.query(it)?.let { res ->
                val updatedEntities = currentEntities?.plus(res.items)
                nextPageReq.postValue(res.requestForNextResult)
                allEntities.postValue(updatedEntities)
                status.postValue(FetchStatus.SUCCESS)
            }
        }
    }
}
