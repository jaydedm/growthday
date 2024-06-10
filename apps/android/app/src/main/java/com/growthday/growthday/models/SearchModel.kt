package com.growthday.growthday.models

import android.util.Log
import androidx.compose.runtime.MutableState
import androidx.compose.runtime.mutableStateOf
import androidx.lifecycle.MutableLiveData
import com.amplifyframework.api.ApiException
import com.growthday.growthday.models.data.Entity
import com.growthday.growthday.models.data.FetchStatus
import com.growthday.growthday.services.analytics.AnalyticsService
import com.growthday.growthday.services.analytics.Search
import com.growthday.growthday.services.api.GrowthDayAPI
import com.growthday.growthday.services.api.requests.searchEntitiesRequest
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
            GrowthDayAPI.query(searchEntitiesRequest(limit, query.value, offset))?.let {
                AnalyticsService.track(
                    Search(
                        debouncedQuery.value,
                        it.result.total.toInt()
                    )
                )
                if (it.result.hits.isEmpty()) {
                    status.postValue(FetchStatus.NO_RESULTS)
                } else {
                    val currentResults = searchResults.value
                    val updatedResults = currentResults?.plus(
                        it.result.hits.mapNotNull { hit -> hit._source.transform() }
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
            GrowthDayAPI.query(searchEntitiesRequest(limit, query.value, offset))
                ?.let {
                    val currentResults = searchResults.value
                    val updatedResults = currentResults?.plus(
                        it.result.hits.mapNotNull { hit -> hit._source.transform() }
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
        resultPage.postValue(1)
    }
}
