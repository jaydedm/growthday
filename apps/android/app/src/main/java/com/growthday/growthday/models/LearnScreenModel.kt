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

    val courses = MutableLiveData(emptyList<MediaItem>())
    val replays = MutableLiveData(emptyList<MediaItem>())

    suspend fun initialize() {
        val responseLimit = 20

        @NonNls val queryString = (
            "query FetchLearnContent {" +
                "courses: searchMedia(" +
                    "filter: {mediaType: {eq: \"COURSE\"}}, " +
                    "sort: {field: title, direction: asc}, " +
                    "limit: $responseLimit" +
                ") {" +
                    "nextToken, " +
                    "total, " +
                    "items {" +
                        "id, " +
                        "slugId, " +
                        "title, " +
                        "description, " +
                        "mediaType, " +
                        "images(filter: {imageType: {eq: BACKGROUND}}) {" +
                            "items {" +
                                "url" +
                            "}" +
                        "}" +
                    "}" +
                "}" +
                "replays: searchMedia(" +
                    "filter: {mediaType: {eq: \"REPLAY\"}}, " +
                    "sort: {field: title, direction: asc}, " + // TODO: Sort by publishAt - All are currently null, so can't use to sort
                    "limit: $responseLimit" +
                ") {" +
                    "nextToken, " +
                    "total, " +
                    "items {" +
                        "id, " +
                        "slugId, " +
                        "title, " +
                        "description, " +
                        "mediaType, " +
                        "images(filter: {imageType: {eq: BACKGROUND}}) {" +
                            "items {" +
                                "url" +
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

data class MediaItem(
    val id: String,
    val slugId: String,
    val title: String,
    val description: String,
    val mediaType: String,
    val images: ImageResponse
)

private data class MediaItemsResponse(
    val nextToken: String?,
    val items: List<MediaItem>
)

private data class FetchContentResponse(
    val courses: MediaItemsResponse,
    val replays: MediaItemsResponse
)
