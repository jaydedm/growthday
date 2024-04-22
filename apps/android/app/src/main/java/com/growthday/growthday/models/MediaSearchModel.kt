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
import com.growthday.growthday.services.analytics.AnalyticsService
import com.growthday.growthday.services.analytics.Search
import kotlinx.coroutines.Job
import org.jetbrains.annotations.NonNls

class MediaSearchModel(private val api: KotlinApiFacade = Amplify.API) {

    private val tag = "MediaSearchModel"

    val query: MutableState<String> = mutableStateOf("")
    val debouncedQuery: MutableState<String> = mutableStateOf("")
    val debounceJob: MutableState<Job?> = mutableStateOf(null)
    val searchResults = MutableLiveData(emptyList<Entity>())
    val nextToken = MutableLiveData<String?>(null)
    val status = MutableLiveData(MediaSearchStatus.NO_QUERY)
    var total = MutableLiveData<Int?>(null)
    @NonNls val document = (
        "query SearchQuery (\$limit: Int = 15, \$query: String!, \$nextToken: String = null) {" +
            "searchEntities(" +
                "limit: \$limit," +
                "filter: {" +
                    "and: [" +
                        "{" +
                            "or: [{ entityType: { eq: \"REPLAY\" } }, { entityType: { eq: \"COURSE\" } }]" +
                        "}, " +
                        "{" +
                            "or: [{ title: { matchPhrase: \$query } }, { description: { matchPhrase: \$query } }]" +
                        "}" +
                    "]" +
                "}," +
                "nextToken: \$nextToken" +
            ") {" +
            "items {" +
                "id," +
                "slugId," +
                "title," +
                "description," +
                "entityType," +
                "images(filter: { imageType: { eq: BACKGROUND } }) {" +
                    "items {" +
                        "url" +
                    "}" +
                "}" +
                "playbackContents(filter: {assetType: {eq: WISTIA_ID}}) {" +
                    "items {" +
                        "locator," +
                        "assetType" +
                    "}" +
                "}" +
                "children {" +
                    "items {" +
                        "id," +
                        "slugId," +
                        "title," +
                        "description," +
                        "entityType," +
                        "images(filter: {imageType: {eq: BACKGROUND}}) { " +
                            "items {" +
                                "url" +
                            "}" +
                        "}" +
                        "playbackContents(filter: {assetType: {eq: WISTIA_ID}}) {" +
                            "items {" +
                                "locator," +
                                "assetType" +
                            "}" +
                        "}" +
                    "}" +
                "}" +
            "}" +
            "nextToken," +
            "total" +
            "}" +
        "}"
        )

    suspend fun search(limit: Int? = 30, token: String? = null) {
        try {
            status.postValue(MediaSearchStatus.LOADING_DATA)
            @NonNls val res = api.query(
                SimpleGraphQLRequest<SearchQueryResponse>(
                    document,
                    mapOf(
                        "query" to debouncedQuery.value,
                        "limit" to limit,
                        "nextToken" to token
                    ),
                    SearchQueryResponse::class.java,
                    GsonVariablesSerializer()
                )
            )
            if (query.value.isNotBlank()) {
                AnalyticsService.track(
                    Search(
                        debouncedQuery.value,
                        res.data.searchEntities.total
                    )
                )
                if (res.data.searchEntities.items.isEmpty()) {
                    status.postValue(MediaSearchStatus.NO_RESULTS)
                } else {
                    status.postValue(MediaSearchStatus.SUCCESS)
                    nextToken.value = res.data.searchEntities.nextToken
                    total.value = res.data.searchEntities.total
                    searchResults.value = res.data.searchEntities.items
                }
            } else {
                status.postValue(MediaSearchStatus.NO_QUERY)
            }
        } catch (e: ApiException) {
            Log.e(tag, e.toString())
        }
    }

    suspend fun nextPage(limit: Int? = 15, token: String? = null) {
        if (total.value == searchResults.value?.size) {
            return
        }
        val currentResults = searchResults.value
        try {
            @NonNls val res = api.query(
                SimpleGraphQLRequest<SearchQueryResponse>(
                    document,
                    mapOf(
                        "query" to query,
                        "limit" to limit,
                        "nextToken" to token
                    ),
                    SearchQueryResponse::class.java,
                    GsonVariablesSerializer()
                )
            )
            val updatedResults = currentResults?.plus(res.data.searchEntities.items)
            nextToken.postValue(res.data.searchEntities.nextToken)
            searchResults.postValue(updatedResults)
        } catch (e: ApiException) {
            e.message?.let { Log.e(tag, it) }
        }
    }

    fun reset() {
        query.value = ""
        debouncedQuery.value = ""
        debounceJob.value = null
        status.postValue(MediaSearchStatus.NO_QUERY)
        nextToken.postValue(null)
        total.postValue(null)
        searchResults.postValue(emptyList())
    }
}

enum class MediaSearchStatus {
    NO_RESULTS,
    SUCCESS,
    NO_QUERY,
    LOADING_DATA
}

data class SearchMediaResponse(
    val items: List<Entity>,
    val nextToken: String?,
    val total: Int
)

data class SearchQueryResponse(
    val searchEntities: SearchMediaResponse
)
