package com.growthday.growthday.models

import android.util.Log
import androidx.compose.runtime.MutableState
import androidx.compose.runtime.mutableStateOf
import androidx.lifecycle.MutableLiveData
import com.amplifyframework.api.ApiException
import com.amplifyframework.api.aws.GsonVariablesSerializer
import com.amplifyframework.api.graphql.SimpleGraphQLRequest
import com.amplifyframework.kotlin.api.KotlinApiFacade
import com.amplifyframework.kotlin.core.Amplify
import com.growthday.growthday.models.data.Entity
import com.growthday.growthday.models.data.EntityResponse
import com.growthday.growthday.models.data.FetchStatus
import com.growthday.growthday.services.analytics.AnalyticsService
import com.growthday.growthday.services.analytics.Search
import com.growthday.growthday.utils.graphql.queries.SearchEntitiesWithChildren
import kotlinx.coroutines.Job
import org.jetbrains.annotations.NonNls

class SearchModel(private val api: KotlinApiFacade = Amplify.API) {

    private val tag = "SearchModel"

    val query: MutableState<String> = mutableStateOf("")
    val debouncedQuery: MutableState<String> = mutableStateOf("")
    val debounceJob: MutableState<Job?> = mutableStateOf(null)
    val searchResults = MutableLiveData(emptyList<Entity>())
    val nextToken = MutableLiveData<String?>(null)
    val status = MutableLiveData(FetchStatus.NO_QUERY)
    var total = MutableLiveData<Int?>(null)

    private fun buildQueryDocument(limit: Int? = 30, token: String? = null): String {
        val userQueryString: String = query.value
        val filterString = (
            "{" +
                "and: [" +
                    "{" +
                        "or: [{ entityType: { eq: \"REPLAY\" } }, { entityType: { eq: \"COURSE\" } }]" +
                    "}, " +
                    "{" +
                        "or: [{ title: { matchPhrase: \"$userQueryString\" } }, { description: { matchPhrase: \"$userQueryString\" } }]" +
                    "}" +
                "]" +
            "}"
        )
        val searchEntitiesWithChildren = SearchEntitiesWithChildren(
            filter = filterString,
            limit = limit,
            nextToken = if (token == null) token else "\"$token\""
        ).document
        return (
            "query SearchQuery {" +
                "entities: $searchEntitiesWithChildren" +
            "}"
        )
    }

    suspend fun search() {
        if (query.value.isBlank()) {
            return
        }
        try {
            status.postValue(FetchStatus.LOADING_DATA)
            val document = buildQueryDocument()
            @NonNls val res = api.query(
                SimpleGraphQLRequest<SearchResponse>(
                    document,
                    SearchResponse::class.java,
                    GsonVariablesSerializer()
                )
            )
            AnalyticsService.track(
                Search(
                    debouncedQuery.value,
                    res.data.entities.total!!
                )
            )
            if (res.data.entities.items.isEmpty()) {
                status.postValue(FetchStatus.NO_RESULTS)
            } else {
                status.postValue(FetchStatus.SUCCESS)
                nextToken.value = res.data.entities.nextToken
                total.value = res.data.entities.total
                searchResults.value = res.data.entities.items.map {
                    it.transform()
                }
            }
        } catch (e: ApiException) {
            Log.e(tag, e.toString())
        }
    }

    suspend fun nextPage(limit: Int? = 15, token: String? = null) {
        if (total.value == searchResults.value?.size) {
            return
        }
        val document = buildQueryDocument(limit, token)
        val currentResults = searchResults.value
        try {
            @NonNls val res = api.query(
                SimpleGraphQLRequest<SearchResponse>(
                    document,
                    SearchResponse::class.java,
                    GsonVariablesSerializer()
                )
            )
            val newResults = res.data.entities.items.map {
                it.transform()
            }
            val updatedResults = currentResults?.plus(newResults)
            nextToken.postValue(res.data.entities.nextToken)
            searchResults.postValue(updatedResults)
        } catch (e: ApiException) {
            e.message?.let { Log.e(tag, it) }
        }
    }

    fun reset() {
        query.value = ""
        debouncedQuery.value = ""
        debounceJob.value = null
        status.postValue(FetchStatus.NO_QUERY)
        nextToken.postValue(null)
        total.postValue(null)
        searchResults.postValue(emptyList())
    }
}

data class SearchResponse(
    val entities: EntityResponse
)
