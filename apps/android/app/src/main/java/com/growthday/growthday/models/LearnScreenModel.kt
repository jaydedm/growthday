package com.growthday.growthday.models

import android.util.Log
import androidx.lifecycle.MutableLiveData
import com.amplifyframework.api.ApiException
import com.amplifyframework.api.aws.GsonVariablesSerializer
import com.amplifyframework.api.graphql.SimpleGraphQLRequest
import com.amplifyframework.kotlin.api.KotlinApiFacade
import com.amplifyframework.kotlin.core.Amplify
import org.jetbrains.annotations.NonNls

class LearnScreenModel(private val api: KotlinApiFacade = Amplify.API) {

    private val tag = "LearnScreenModel"

    val courses = MutableLiveData(emptyList<Entity>())
    val replays = MutableLiveData(emptyList<Entity>())

    suspend fun initialize() {
        val responseLimit = 20

        @NonNls val queryString = (
            "query FetchLearnContent { " +
                "courses: searchEntities( filter: {entityType: {eq: \"COURSE\"}}, sort: {field: title, direction: asc}, limit: $responseLimit) {" +
                    "nextToken, " +
                    "total, " +
                    "items {" +
                        "id, " +
                        "slugId, " +
                        "title, " +
                        "description, " +
                        "entityType, " +
                        "images(filter: {imageType: {eq: BACKGROUND}}) {" +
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
                "}" +
                "replays: searchEntities(filter: {entityType: {eq: \"REPLAY\"}}, sort: {field: title, direction: asc}, limit: $responseLimit) {" +
                    "nextToken, " +
                    "total, " +
                    "items {" +
                        "id, " +
                        "slugId, " +
                        "title, " +
                        "description, " +
                        "entityType, " +
                        "images(filter: {imageType: {eq: BACKGROUND}}) {" +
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
            "}"
        )

        try {
            val res = api.query(
                SimpleGraphQLRequest<FetchContentResponse>(
                    queryString,
                    FetchContentResponse::class.java,
                    GsonVariablesSerializer()
                )
            )
            courses.postValue(res.data.courses.items)
            replays.postValue(res.data.replays.items)
        } catch (error: ApiException) {
            error.let { it.cause?.message?.let { message -> Log.e(tag, message) } }
        }
    }
}

data class ImageURLs(
    val url: String
)

data class ImageResponse(
    val items: List<ImageURLs>
)

data class PlaybackContent(
    val locator: String?,
    val assetType: String?
)

data class PlaybackContentsResponse(
    val items: List<PlaybackContent>
)

data class Entity(
    val id: String,
    val slugId: String,
    val title: String,
    val description: String,
    val entityType: String, // TODO Should be enum
    val images: ImageResponse,
    val playbackContents: PlaybackContentsResponse?,
    val children: List<Entity>?
)

data class SearchEntitiesResponse(
    val nextToken: String?,
    val items: List<Entity>
)

private data class FetchContentResponse(
    val courses: SearchEntitiesResponse,
    val replays: SearchEntitiesResponse
)
