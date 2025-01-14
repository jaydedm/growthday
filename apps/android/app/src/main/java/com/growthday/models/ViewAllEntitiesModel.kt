package com.growthday.models

import androidx.lifecycle.MutableLiveData
import com.amplifyframework.datastore.generated.model.Entity
import com.amplifyframework.datastore.generated.model.EntityType
import com.growthday.enums.LearnType
import com.growthday.services.RevenueCatService
import com.growthday.services.api.FetchStatus
import com.growthday.services.api.queries.browseEntities
import com.growthday.services.api.queries.browseEntityWithTagsByStartTime

class ViewAllEntitiesModel {
    val feedItems = MutableLiveData(emptyList<Entity>())
    val status = MutableLiveData(FetchStatus.LOADING_DATA)

    private var allItemsFetched: Boolean = false
    private var pageStart: Int = 0
    private var total: Int? = null
    private val pageSize: Int = 20

    suspend fun fetchEntities(type: LearnType) {
        if (allItemsFetched) return

        getBrowseRequest(type)?.let { response ->
            pageStart += response.hits.size
            total = response.total
            feedItems.value = feedItems.value?.toMutableList()?.apply {
                addAll(response.hits.mapNotNull { it._source })
            }
            status.postValue(FetchStatus.SUCCESS)
        } ?: run {
            status.postValue(FetchStatus.ERROR)
        }

        if (feedItems.value?.size == total) {
            allItemsFetched = true
        }
    }

    private suspend fun getBrowseRequest(type: LearnType) = when (type) {
        LearnType.COURSE -> {
            browseEntities(
                entityType = EntityType.COURSE,
                sortField = "publishAt",
                pageStart = pageStart,
                pageSize = pageSize
            )
        }

        LearnType.REPLAY -> {
            browseEntities(
                entityType = EntityType.REPLAY,
                sortField = "startTime",
                pageStart = pageStart,
                pageSize = pageSize
            )
        }

        LearnType.MASTERCLASS -> {
            browseEntityWithTagsByStartTime(
                entityType = EntityType.COURSE,
                tags = listOf(LearnType.MASTERCLASS.type),
                pageStart = pageStart,
                pageSize = pageSize,
                userEntitlements = RevenueCatService.getUserEntitlements().map { it.value }
            )
        }

        LearnType.ULTRA -> {
            browseEntityWithTagsByStartTime(
                entityType = EntityType.COURSE,
                tags = listOf(LearnType.ULTRA.type),
                pageStart = pageStart,
                pageSize = pageSize,
                userEntitlements = RevenueCatService.getUserEntitlements().map { it.value }
            )
        }

        LearnType.CHPC -> {
            browseEntityWithTagsByStartTime(
                entityType = EntityType.COURSE,
                tags = listOf(LearnType.CHPC.type),
                pageStart = pageStart,
                pageSize = pageSize,
                userEntitlements = RevenueCatService.getUserEntitlements().map { it.value }
            )
        }
    }
}
