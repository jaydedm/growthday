package com.growthday.growthday.models

import android.util.Log
import androidx.lifecycle.MutableLiveData
import com.amplifyframework.datastore.generated.model.EntityType
import com.growthday.growthday.models.data.Entity
import com.growthday.growthday.models.data.FetchStatus
import com.growthday.growthday.services.api.GrowthDayAPI
import com.growthday.growthday.services.api.requests.listEntitiesByType

class ViewAllEntitiesModel {
    private val tag = "ViewAllEntitiesModel"
    private val limit = 15
    private val nextToken = MutableLiveData<String?>(null)
    val entityType = MutableLiveData<EntityType?>(null)
    val allEntities = MutableLiveData(emptyList<Entity>())
    val status = MutableLiveData(FetchStatus.LOADING_DATA)

    suspend fun initialize(type: EntityType) {
        entityType.value = type
        getEntitiesByType()
    }

    suspend fun nextPage() {
        nextToken.value?.let {
            getEntitiesByType()
        }
    }

    private suspend fun getEntitiesByType() {
        try {
            entityType.value?.let { type ->
                val currentEntities = allEntities.value
                GrowthDayAPI.query(listEntitiesByType(type, limit, nextToken.value))?.let { res ->
                    val updatedEntities = currentEntities?.plus(res.entities.items.mapNotNull { entity ->
                        entity.transform()
                    })
                    nextToken.postValue(res.entities.nextToken)
                    allEntities.postValue(updatedEntities)
                    status.postValue(FetchStatus.SUCCESS)
                }
            }
        } catch (e: Exception) {
            status.postValue(FetchStatus.ERROR)
            Log.e(tag, e.toString())
        }
    }
}
