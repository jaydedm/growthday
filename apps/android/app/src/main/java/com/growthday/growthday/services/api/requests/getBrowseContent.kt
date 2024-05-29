package com.growthday.growthday.services.api.requests

import com.amplifyframework.api.aws.GsonVariablesSerializer
import com.amplifyframework.api.graphql.SimpleGraphQLRequest
import com.growthday.growthday.models.data.Entity

fun getBrowseContent(limit: Int = 20): SimpleGraphQLRequest<BrowseContentResponse> {
    val queryDocument = (
        "query AllBrowseContent {" +
            "replays: searchEntities(entityType: [\"REPLAY\"], size: $limit) {" +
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
            "courses: searchEntities(entityType: [\"COURSE\"], size: $limit) {" +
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
        "}"
    )
    return SimpleGraphQLRequest<BrowseContentResponse> (
        queryDocument,
        BrowseContentResponse::class.java,
        GsonVariablesSerializer()
    )
}

data class BrowseContentResponse(
    var replays: List<Entity>,
    var courses: List<Entity>
)
