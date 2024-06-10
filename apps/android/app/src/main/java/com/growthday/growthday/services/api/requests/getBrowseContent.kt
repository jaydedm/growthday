package com.growthday.growthday.services.api.requests

import com.amplifyframework.api.aws.GsonVariablesSerializer
import com.amplifyframework.api.graphql.SimpleGraphQLRequest
import com.growthday.growthday.models.data.Course
import com.growthday.growthday.models.data.Entity
import com.growthday.growthday.models.data.Replay
import com.growthday.growthday.services.api.Items

fun getBrowseContent(limit: Int = 20): SimpleGraphQLRequest<BrowseContentResponse> {
    val queryDocument = (
        "query AllBrowseContent {" +
            "replays: listEntityByEntityTypeAndPublishAt(entityType: REPLAY, sortDirection: DESC, limit: $limit) {" +
                "items {" +
                    "title," +
                    "entityType," +
                    "description," +
                    "visibility," +
                    "slugId," +
                    "assets {" +
                        "items {" +
                            "assetType," +
                            "locator" +
                        "}" +
                    "}" +
                    "images {" +
                        "width," +
                        "height," +
                        "imageType," +
                        "url" +
                    "}" +
                "}" +
            "}" +
            "courses: listEntityByEntityTypeAndPublishAt(entityType: COURSE, sortDirection: DESC, limit: $limit) {" +
                "items {" +
                    "title," +
                    "entityType," +
                    "description," +
                    "visibility," +
                    "slugId," +
                    "images {" +
                        "width," +
                        "height," +
                        "imageType," +
                        "url" +
                    "}" +
                "}" +
            "}" +
        "}"
    )
    return SimpleGraphQLRequest<BrowseContentResponse> (
        queryDocument,
        BrowseContentResponse::class.java,
        GsonVariablesSerializer()
    )
}

data class BrowseContentResponse(
    var replays: Items<Entity>,
    var courses: Items<Entity>
)
