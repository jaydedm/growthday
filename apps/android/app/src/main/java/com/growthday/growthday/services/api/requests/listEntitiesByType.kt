package com.growthday.growthday.services.api.requests

import com.amplifyframework.api.aws.GsonVariablesSerializer
import com.amplifyframework.api.graphql.SimpleGraphQLRequest
import com.amplifyframework.datastore.generated.model.EntityType
import com.growthday.growthday.models.data.Entity

fun listEntitiesByType(type: EntityType, limit: Int, nextToken: String? = null): SimpleGraphQLRequest<ListEntitiesByTypeResponse> {
    val token = if (nextToken == null) null else "\"$nextToken\""
    val queryDocument = (
        "query ListEntitiesByType {" +
            "entities: listEntityByEntityTypeAndPublishAt(entityType: $type, limit: $limit, nextToken: $token) {" +
                "nextToken," +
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
        "}"
    )
    return SimpleGraphQLRequest<ListEntitiesByTypeResponse> (
        queryDocument,
        ListEntitiesByTypeResponse::class.java,
        GsonVariablesSerializer()
    )
}

data class ListEntitiesByTypeResponse(
    val entities: Entities
) {
    data class Entities
    (
        val nextToken: String?,
        val items: List<Entity>
    )
}
