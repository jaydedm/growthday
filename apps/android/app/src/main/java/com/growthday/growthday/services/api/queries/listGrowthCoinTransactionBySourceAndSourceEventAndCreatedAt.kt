package com.growthday.growthday.services.api.queries

import com.amplifyframework.api.aws.AuthorizationType
import com.amplifyframework.api.graphql.PaginatedResult
import com.amplifyframework.datastore.generated.model.GrowthCoinTransaction
import com.growthday.growthday.services.api.CustomQueryOperation
import com.growthday.growthday.services.api.GrowthDayAPI

suspend fun listGrowthCoinTransactionBySourceAndSourceEventAndCreatedAt(
    sourceEvent: String,
    createdAt: String,
    limit: Int = 1
): List<GrowthCoinTransaction> {
    val req = GrowthDayAPI.buildBaseCustomListRequest<GrowthCoinTransaction>().newBuilder()
        .operation(CustomQueryOperation.LIST_GROWTH_COIN_TRANSACTION_BY_SOURCE_EVENT_AND_CREATED_AT)
        .authorizationType(AuthorizationType.AMAZON_COGNITO_USER_POOLS)
        .variable("sourceEvent", "GrowthCoinTransactionSourceEvent!", sourceEvent)
        .variable(
            "createdAt",
            "ModelStringKeyConditionInput",
            mapOf(
                "ge" to createdAt
            )
        )
        .variable("limit", "Int", limit)
        .variable("sortDirection", "ModelSortDirection", "DESC")
        .build<PaginatedResult<GrowthCoinTransaction>>()
    return GrowthDayAPI.query(req)?.items?.toList() ?: emptyList()
}


