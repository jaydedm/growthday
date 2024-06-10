package com.growthday.growthday.services.api.requests

import com.amplifyframework.api.aws.GsonVariablesSerializer
import com.amplifyframework.api.graphql.SimpleGraphQLRequest
import com.amplifyframework.datastore.generated.model.Asset
import com.amplifyframework.datastore.generated.model.EntityImage
import com.amplifyframework.datastore.generated.model.EntityType
import com.amplifyframework.datastore.generated.model.EntityVisibility

fun getCourse(slugId: String): SimpleGraphQLRequest<GetCourseResponse> {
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
                "title," +
                "entityType," +
                "description," +
                "visibility," +
                "slugId," +
                "rootSlugId," +
                "order," +
                "images {" +
                    "height," +
                    "imageType," +
                    "url," +
                    "width," +
                "}" +
                "assets {" +
                    "items {" +
                        "assetType," +
                        "locator" +
                    "}" +
                "}" +
            "}" +
        "}"
    )
    return SimpleGraphQLRequest<GetCourseResponse> (
        queryDocument,
        GetCourseResponse::class.java,
        GsonVariablesSerializer()
    )
}

data class GetCourseResponse(
    val course: CourseEntity
)

data class CourseEntity(
    val children: Children?,
    val entityType: EntityType,
    val description: String,
    val order: Int,
    val rootSlugId: String?,
    val slugId: String,
    val title: String,
    val images: List<EntityImage>?,
    val visibility: EntityVisibility,
    val assets: Assets?
) {
    data class Children(
        val entities: Items
    ) {
        data class Items(
            val items: List<CourseEntity>
        )
    }
    data class Assets(
        val items: List<Asset>
    )
}
