package com.growthday.services.api.queries

import com.amplifyframework.api.aws.AuthorizationType
import com.amplifyframework.api.graphql.PaginatedResult
import com.amplifyframework.datastore.generated.model.GrowthCoinTransaction
import com.growthday.services.api.CustomQueryOperation
import com.growthday.services.api.GrowthDayAPI

suspend fun listGrowthCoinTransactionByOwnerAndSourceEventAndCreatedAt(
    owner: String,
    sourceEvent: String,
    createdAt: String,
    limit: Int = 1,
    sortDirection: String = "ASC"
): List<GrowthCoinTransaction> {
    val req = GrowthDayAPI.buildBaseCustomListRequest<GrowthCoinTransaction>().newBuilder()
        .operation(CustomQueryOperation.LIST_GROWTH_COIN_TRANSACTION_BY_OWNER_AND_SOURCE_EVENT_AND_CREATED_AT)
        .authorizationType(AuthorizationType.AMAZON_COGNITO_USER_POOLS)
        .variable("owner", "String!", owner)
        .variable(
            "sourceEventCreatedAt",
            "ModelGrowthCoinTransactionGrowthCoinTransactionsByOwnerAndSourceEventAndCreatedAtCompositeKeyConditionInput",
            mapOf(
                "ge" to mapOf(
                    "sourceEvent" to sourceEvent,
                    "createdAt" to createdAt
                )
            )
        )
        .variable("filter", "ModelGrowthCoinTransactionFilterInput", mapOf(
            "sourceEvent" to mapOf("eq" to sourceEvent)
        ))
        .variable("limit", "Int", limit)
        .variable("sortDirection", "ModelSortDirection", sortDirection)
        .build<PaginatedResult<GrowthCoinTransaction>>()
    return GrowthDayAPI.query(req)?.items?.toList() ?: emptyList()
}
