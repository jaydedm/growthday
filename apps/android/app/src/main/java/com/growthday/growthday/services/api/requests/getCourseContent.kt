package com.growthday.growthday.services.api.requests

import com.amplifyframework.api.aws.GsonVariablesSerializer
import com.amplifyframework.api.graphql.SimpleGraphQLRequest
import com.growthday.growthday.models.data.Entity

fun getCourseContent(slugId: String): SimpleGraphQLRequest<GetCourseContentResponse> {
    val queryDocument = (
        "query GetCourseContent {" +
            "course: getEntity(slugId: \"$slugId\") {" +
                "children {" +
                    "entities {" +
                        "items {" +
                            "title," +
                            "entityType," +
                            "description," +
                            "visibility," +
                            "slugId," +
                            "rootSlugId," +
                            "order," +
                            "assets {" +
                                "items {" +
                                    "assetType," +
                                    "locator" +
                                "}" +
                            "}" +
                            "images {" +
                                "height," +
                                "imageType," +
                                "url," +
                                "width," +
                            "}" +
                            "children {" +
                                "entities {" +
                                    "items {" +
                                        "title," +
                                        "entityType," +
                                        "description," +
                                        "visibility," +
                                        "slugId," +
                                        "rootSlugId," +
                                        "order," +
                                        "assets {" +
                                            "items {" +
                                                "assetType," +
                                                "locator" +
                                            "}" +
                                        "}" +
                                        "images {" +
                                            "height," +
                                            "imageType," +
                                            "url," +
                                            "width," +
                                        "}" +
                                    "}" +
                                "}" +
                            "}" +
                        "}" +
                    "}" +
                "}" +
            "}" +
        "}"
    )
    return SimpleGraphQLRequest<GetCourseContentResponse> (
        queryDocument,
        GetCourseContentResponse::class.java,
        GsonVariablesSerializer()
    )
}

data class GetCourseContentResponse(
    val course: Children
) {
    data class Children(
        val children: Entities
    ) {
        data class Entities(
            val entities: Items
        ) {
            data class Items(
                val items: List<Entity>
            )
        }
    }
}
