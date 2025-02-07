package com.growthday.services.api.queries

import com.amplifyframework.api.aws.GsonVariablesSerializer
import com.amplifyframework.api.graphql.SimpleGraphQLRequest
import com.amplifyframework.datastore.generated.model.Entity
import com.amplifyframework.datastore.generated.model.EntityType
import com.amplifyframework.datastore.generated.model.EntityType.GROWTH_REC
import com.amplifyframework.datastore.generated.model.GetRecommendationsRecommenderType
import com.amplifyframework.datastore.generated.model.GetRecommendationsRecommenderType.TOP_PICKS
import com.amplifyframework.datastore.generated.model.RecommendedItem
import com.amplifyframework.datastore.generated.model.RecommendedResult
import com.google.common.reflect.TypeToken
import com.growthday.services.api.GrowthDayAPI

suspend fun getRecommendations(
    type: GetRecommendationsRecommenderType,
): RecommendedResult? {
    val entityTypes = if (type == TOP_PICKS) GROWTH_REC.name else null

    val operationName = "getRecommendations"
    val document = """
        query GetRecommendations {
            result: $operationName(recommenderType: ${type.name}, entityTypes: $entityTypes) {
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

    val request = SimpleGraphQLRequest<RecommendedResponse>(
        document,
        object : TypeToken<RecommendedResponse>() {}.type,
        GsonVariablesSerializer()
    )

    return GrowthDayAPI.query(request)?.result
}

suspend fun getLifeScoreRecommendations(): RecommendedResult? {
    val operationName = "getRecommendations"
    val document = """
        query GetRecommendations {
        result: $operationName(recommenderType: ${TOP_PICKS.name}, entityTypes: "${GROWTH_REC.name}") {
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

    val request = SimpleGraphQLRequest<RecommendedResponse>(
        document,
        object : TypeToken<RecommendedResponse>() {}.type,
        GsonVariablesSerializer()
    )

    return GrowthDayAPI.query(request)?.result
}

suspend fun browseEntityWithTagsByStartTime(
    entityType: EntityType,
    tags: List<String>,
    userEntitlements: List<String>,
    sortDirection: String = "DESC",
    pageSize: Int = 20,
    pageStart: Int = 0,
    sortField: String = "startTime",
): BrowseEntitiesData? {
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

    return GrowthDayAPI.query(request)?.browseEntities
}


data class BrowseEntitiesResult(
    val browseEntities: BrowseEntitiesData?,
)

data class BrowseEntitiesData(
    val total: Int?,
    val took: Int?,
    val suggest: String?,
    val hits: List<SearchHit>,
)

data class RecommendedResponse(
    val result: RecommendedResult?,
)

data class Recommendation(
    val item: RecommendedItem,
    val recommendationId: String
)

data class SearchHit(
    val _id: String?,
    val _index: String?,
    val _score: Float?,
    val _source: Entity?,
)

suspend fun browseEntities(
    entityType: EntityType,
    sortDirection: String = "DESC",
    pageSize: Int = 20,
    pageStart: Int = 0,
    sortField: String,
): BrowseEntitiesData? {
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

    return GrowthDayAPI.query(request)?.browseEntities
}
