package com.growthday.growthday.models

import android.util.Log
import androidx.lifecycle.MutableLiveData
import com.amplifyframework.api.ApiException
import com.amplifyframework.api.aws.GsonVariablesSerializer
import com.amplifyframework.api.graphql.SimpleGraphQLRequest
import com.amplifyframework.kotlin.api.KotlinApiFacade
import com.amplifyframework.kotlin.core.Amplify
import com.growthday.growthday.models.data.Course
import com.growthday.growthday.models.data.EntityResponse
import com.growthday.growthday.models.data.FetchStatus
import com.growthday.growthday.models.data.Replay
import com.growthday.growthday.utils.graphql.queries.SearchEntities
import com.growthday.growthday.utils.graphql.queries.SearchEntitiesWithChildren

class LearnScreenModel(private val api: KotlinApiFacade = Amplify.API) {

    private val tag = "LearnScreenModel"

    val courses = MutableLiveData(emptyList<Course>())
    val replays = MutableLiveData(emptyList<Replay>())
    val dataLoading = MutableLiveData(true)
    val status = MutableLiveData(FetchStatus.LOADING_DATA)

    private fun buildQueryDocument(): String {
        val responseLimit = 20
        val courseQueryDocument = SearchEntitiesWithChildren(
            filter = "{entityType: {eq: \"COURSE\"}}",
            sort = "{field: title, direction: asc}",
            limit = responseLimit
        ).document
        val replaysQueryDocument = SearchEntities(
            filter = "{entityType: {eq: \"REPLAY\"}}",
            sort = "{field: title, direction: asc}",
            limit = responseLimit
        ).document
        return (
            "query FetchLearnContent {" +
                "courses: $courseQueryDocument" +
                "replays: $replaysQueryDocument" +
            "}"
        )
    }

    suspend fun initialize() {
        val document = buildQueryDocument()
        try {
            val res = api.query(
                SimpleGraphQLRequest<LearnScreenResponse>(
                    document,
                    LearnScreenResponse::class.java,
                    GsonVariablesSerializer()
                )
            )
            if (res.data == null) {
                status.postValue(FetchStatus.NO_RESULTS)
            } else {
                courses.postValue(res.data.courses.items.map { Course(it) })
                replays.postValue(res.data.replays.items.map { Replay(it) })
                status.postValue(FetchStatus.SUCCESS)
            }
        } catch (error: ApiException) {
            error.let { it.cause?.message?.let { message -> Log.e(tag, message) } }
            status.postValue(FetchStatus.ERROR)
        }
        dataLoading.postValue(false)
    }
}

private data class LearnScreenResponse(
    val courses: EntityResponse,
    val replays: EntityResponse
)
