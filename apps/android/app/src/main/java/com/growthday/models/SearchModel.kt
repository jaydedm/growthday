package com.growthday.models

import android.util.Log
import androidx.compose.runtime.MutableState
import androidx.compose.runtime.mutableStateOf
import androidx.lifecycle.MutableLiveData
import com.amplifyframework.api.ApiException
import com.amplifyframework.datastore.generated.model.Entity
import com.growthday.services.RevenueCatService
import com.growthday.services.analytics.AnalyticsService
import com.growthday.services.analytics.Search
import com.growthday.services.api.FetchStatus
import com.growthday.services.api.GrowthDayAPI
import com.growthday.services.api.queries.searchEntitiesRequest
import kotlinx.coroutines.Job

class SearchModel {

    private val tag = "SearchModel"

    val query: MutableState<String> = mutableStateOf("")
    val debouncedQuery: MutableState<String> = mutableStateOf("")
    val debounceJob: MutableState<Job?> = mutableStateOf(null)
    val searchResults = MutableLiveData(emptyList<Entity>())
    val status = MutableLiveData(FetchStatus.NO_QUERY)
    private val limit = 15
    private val total = MutableLiveData(0)
    private val resultPage = MutableLiveData(0)

    suspend fun search() {
        if (query.value.isBlank()) {
            return
        }
        status.postValue(FetchStatus.LOADING_DATA)
        try {
            val offset = (resultPage.value ?: 0) * limit
            val totalResults = (total.value ?: 0)
            val entitlements = RevenueCatService.getUserEntitlements().map { it.value }
            GrowthDayAPI.query(searchEntitiesRequest(limit, query.value, entitlements, offset))
                ?.let {
                    AnalyticsService.track(
                        Search(
                            debouncedQuery.value,
                            it.result.total.toInt()
                        )
                    )

                    val filteredResults = it.result.hits.filter { hit ->
                        hit._source.entityType != null &&
                            hit._source.images.isNotEmpty()
                    }

                    if (filteredResults.isEmpty()) {
                        status.postValue(FetchStatus.NO_RESULTS)
                    } else {
                        val currentResults = searchResults.value
                        val updatedResults = currentResults?.plus(
                            filteredResults.map { hit -> hit._source }
                        )
                        status.postValue(FetchStatus.SUCCESS)
                        resultPage.postValue(resultPage.value?.plus(1))
                        total.postValue(totalResults.plus(it.result.total.toInt()))
                        searchResults.postValue(updatedResults)
                    }
                }
        } catch (e: ApiException) {
            Log.e(tag, e.toString())
        }
    }

    suspend fun nextPage() {
        if (total.value == searchResults.value?.size) {
            return
        }
        try {
            val offset = (resultPage.value ?: 1) * limit
            val totalResults = (total.value ?: 0)
            val entitlements = RevenueCatService.getUserEntitlements().map { it.value }
            GrowthDayAPI.query(searchEntitiesRequest(limit, query.value, entitlements, offset))
                ?.let {
                    val currentResults = searchResults.value

                    val filteredResults = it.result.hits.filter { hit ->
                        hit._source.entityType != null &&
                            hit._source.images.isNotEmpty()
                    }

                    val updatedResults = currentResults?.plus(
                        filteredResults.map { hit -> hit._source }
                    )

                    status.postValue(FetchStatus.SUCCESS)
                    resultPage.postValue(resultPage.value?.plus(1))
                    total.postValue(totalResults.plus(it.result.total.toInt()))
                    searchResults.postValue(updatedResults)
                }
        } catch (e: ApiException) {
            Log.e(tag, e.toString())
        }
    }

    fun reset() {
        query.value = ""
        debouncedQuery.value = ""
        debounceJob.value = null
        status.postValue(FetchStatus.NO_QUERY)
        searchResults.postValue(emptyList())
        total.postValue(0)
        resultPage.postValue(0)
    }
}
