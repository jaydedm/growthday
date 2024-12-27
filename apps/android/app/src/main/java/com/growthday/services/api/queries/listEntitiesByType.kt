package com.growthday.services.api.queries

import com.amplifyframework.api.aws.GsonVariablesSerializer
import com.amplifyframework.api.aws.SelectionSet
import com.amplifyframework.api.graphql.PaginatedResult
import com.amplifyframework.api.graphql.SimpleGraphQLRequest
import com.amplifyframework.datastore.generated.model.Entity
import com.amplifyframework.datastore.generated.model.EntityType
import com.amplifyframework.datastore.generated.model.EntityType.GROWTH_REC
import com.amplifyframework.datastore.generated.model.GetRecommendationsRecommenderType
import com.amplifyframework.datastore.generated.model.GetRecommendationsRecommenderType.TOP_PICKS
import com.amplifyframework.datastore.generated.model.RecommendedItem
import com.google.common.reflect.TypeToken
import com.growthday.services.api.CustomQueryOperation
import com.growthday.services.api.GrowthDayAPI
import com.growthday.services.api.ModelSortDirection

suspend fun listEntitiesByType(
    type: EntityType,
    limit: Int,
    sortDirection: ModelSortDirection = ModelSortDirection.DESC,
): PaginatedResult<Entity>? {
    val req = GrowthDayAPI.buildBaseCustomListRequest<Entity>().newBuilder()
        .operation(CustomQueryOperation.LIST_ENTITY_BY_ENTITY_TYPE_AND_PUBLISH_AT)
        .variable("entityType", "EntityType!", type)
        .variable("limit", "Int", limit)
        .variable("sortDirection", "ModelSortDirection", sortDirection.name)
        .selectionSet(
            SelectionSet(
                " ",
                hashSetOf(
                    SelectionSet("nextToken"),
                    SelectionSet(
                        "items",
                        hashSetOf(
                            SelectionSet("title"),
                            SelectionSet("publishAt"),
                            SelectionSet("entityType"),
                            SelectionSet("description"),
                            SelectionSet("visibility"),
                            SelectionSet("id"),
                            SelectionSet("startTime"),
                            SelectionSet("validUntil"),
                            SelectionSet("liveState"),
                            SelectionSet("duration"),
                            SelectionSet("requiredEntitlements"),
                            SelectionSet(
                                "assets",
                                hashSetOf(
                                    SelectionSet(
                                        "items",
                                        hashSetOf(
                                            SelectionSet("assetType"),
                                            SelectionSet("locator")
                                        )
                                    )
                                )
                            ),
                            SelectionSet(
                                "images",
                                hashSetOf(
                                    SelectionSet("width"),
                                    SelectionSet("height"),
                                    SelectionSet("imageType"),
                                    SelectionSet("url"),
                                )
                            )
                        )
                    )
                )
            )
        )
        .build<PaginatedResult<Entity>>()
    return GrowthDayAPI.query(req)
}

suspend fun getRecommendations(
    type: GetRecommendationsRecommenderType,
): List<RecommendedItem>? {
    val entityTypes = if (type == TOP_PICKS) GROWTH_REC.name else null

    val operationName = "getRecommendations"
    val document = """
        query GetRecommendations {
            $operationName(recommenderType: ${type.name}, entityTypes: $entityTypes) {
                 items {
                    visibility
                    validUntil
                    updatedAt
                    title
                    tags
                    startTime
                    rootEntityId
                    requiredEntitlements
                    redirectId
                    publishAt
                    parentId
                    order
                    liveState
                    images {
                        width
                        url
                        imageType
                        height
                    }
                    id
                    entityType
                    enforceEntitlementsAt
                    duration
                    description
                    createdAt
                  }
                  recommendationId
            }
        }
    """.trimIndent()

    val request = SimpleGraphQLRequest<List<RecommendedItem>>(
        document,
        object : TypeToken<List<RecommendedItem>>() {}.type,
        GsonVariablesSerializer()
    )

    return GrowthDayAPI.query(request)
}

suspend fun getLifeScoreRecommendations(): List<RecommendedItem>? {
    val operationName = "getRecommendations"
    val document = """
        query GetRecommendations {
        $operationName(recommenderType: ${TOP_PICKS.name}, entityTypes: "${GROWTH_REC.name}") {
                 items {
                    visibility
                    validUntil
                    updatedAt
                    title
                    tags
                    startTime
                    rootEntityId
                    requiredEntitlements
                    redirectId
                    publishAt
                    parentId
                    order
                    liveState
                    images {
                        width
                        url
                        imageType
                        height
                    }
                    id
                    entityType
                    enforceEntitlementsAt
                    duration
                    description
                    createdAt
                  }
                  recommendationId
            }
        }
    """.trimIndent()

    val request = SimpleGraphQLRequest<List<RecommendedItem>>(
        document,
        object : TypeToken<List<RecommendedItem>>() {}.type,
        GsonVariablesSerializer()
    )

    return GrowthDayAPI.query(request)
}

suspend fun browseEntity(
    entityType: EntityType,
    tags: List<String>,
    userEntitlements: List<String>,
    sortDirection: String = "DESC",
    pageSize: Int = 20,
    pageStart: Int = 0,
    sortField: String = "publishAt",
): List<SearchHit>? {
    val operationName = "browseEntities"
    val tagsJson = tags.joinToString(prefix = "[\"", postfix = "\"]", separator = "\",\"")
    val entitlementsJson =
        if (userEntitlements.isEmpty()) "[]" else userEntitlements.joinToString(
            prefix = "[\"",
            postfix = "\"]",
            separator = "\",\""
        )

    val document = """
        query BrowseEntities {
            $operationName(
                entityType: "$entityType",
                tags: $tagsJson,
                userEntitlements: $entitlementsJson
                sortDirection: "$sortDirection",
                pageSize: $pageSize,
                pageStart: $pageStart,
                sortField: "$sortField"
            ) {
                 total
                 took
                 suggest
                 hits {
                    _id
                    _index
                    _score
                    _source {
                        createdAt
                        description
                        duration
                        enforceEntitlementsAt
                        entityType
                        id
                        liveState
                        order
                        parentId
                        publishAt
                        redirectId
                        requiredEntitlements
                        rootEntityId
                        startTime
                        tags
                        title
                        updatedAt
                        validUntil
                        visibility
                        images {
                            height
                            imageType
                            url
                            width
                        }
                    }
                 }
            }
        }
    """.trimIndent()

    val request = SimpleGraphQLRequest<BrowseEntitiesResult>(
        document,
        mapOf(),
        object : TypeToken<BrowseEntitiesResult>() {}.type,
        GsonVariablesSerializer()
    )

    return GrowthDayAPI.query(request)?.browseEntities?.hits
}


data class BrowseEntitiesResult(
    val browseEntities: BrowseEntitiesData?,
)

data class BrowseEntitiesData(
    val total: Int?,
    val took: Int?,
    val suggest: String?,
    val hits: List<SearchHit>?,
)

data class SearchHit(
    val _id: String?,
    val _index: String?,
    val _score: Float?,
    val _source: Entity?,
)

suspend fun browseReplays(
    entityType: EntityType,
    sortDirection: String = "DESC",
    pageSize: Int = 20,
    pageStart: Int = 0,
    sortField: String = "startTime",
): List<SearchHit>? {
    val operationName = "browseEntities"
    val document = """
        query BrowseEntities {
            $operationName(
                entityType: "$entityType",
                sortDirection: "$sortDirection",
                pageSize: $pageSize,
                pageStart: $pageStart,
                sortField: "$sortField"
            ) {
                 total
                 took
                 suggest
                 hits {
                    _id
                    _index
                    _score
                    _source {
                        createdAt
                        description
                        duration
                        enforceEntitlementsAt
                        entityType
                        id
                        liveState
                        order
                        parentId
                        publishAt
                        redirectId
                        requiredEntitlements
                        rootEntityId
                        startTime
                        tags
                        title
                        updatedAt
                        validUntil
                        visibility
                        images {
                            height
                            imageType
                            url
                            width
                        }
                    }
                 }
            }
        }
    """.trimIndent()

    val request = SimpleGraphQLRequest<BrowseEntitiesResult>(
        document,
        mapOf(),
        object : TypeToken<BrowseEntitiesResult>() {}.type,
        GsonVariablesSerializer()
    )

    return GrowthDayAPI.query(request)?.browseEntities?.hits
}
