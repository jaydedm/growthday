package com.growthday.growthday.services.api.queries


import com.amplifyframework.api.aws.AuthorizationType
import com.amplifyframework.api.aws.SelectionSet
import com.amplifyframework.api.graphql.PaginatedResult
import com.amplifyframework.datastore.generated.model.GrowthCoinTransaction
import com.growthday.growthday.services.api.CustomQueryOperation
import com.growthday.growthday.services.api.GrowthDayAPI


suspend fun listGrowthCoinTransactionByOwnerAndCreatedAt(owner: String, limit: Int = 1): List<GrowthCoinTransaction> {
    val req = GrowthDayAPI.buildBaseCustomListRequest<GrowthCoinTransaction>().newBuilder()
        .operation(CustomQueryOperation.LIST_GROWTH_COIN_TRANSACTION_BY_OWNER_AND_CREATED_AT)
        .authorizationType(AuthorizationType.AMAZON_COGNITO_USER_POOLS)
        .variable("limit", "Int", limit)
        .variable("owner", "String!", owner)
        .variable("sortDirection", "ModelSortDirection", "DESC")
        .selectionSet(
            SelectionSet(
                " ",
                hashSetOf(
                    SelectionSet(
                        "items",
                        hashSetOf(
                            SelectionSet("id"),
                            SelectionSet("coinsAdded"),
                            SelectionSet("createdAt"),
                            SelectionSet("endBalance"),
                            SelectionSet("source"),
                            SelectionSet("endBalance"),
                            SelectionSet("sourceEvent"),
                            SelectionSet("startBalance"),
                            SelectionSet("updatedAt"),

                        )
                    )
                )
            )
        )
        .build<PaginatedResult<GrowthCoinTransaction>>()
    return GrowthDayAPI.query(req)?.items?.toList() ?: emptyList()
}
