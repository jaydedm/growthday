package com.growthday.growthday.services.api.queries

import com.amplifyframework.api.aws.AuthorizationType
import com.amplifyframework.api.aws.SelectionSet
import com.amplifyframework.api.graphql.PaginatedResult
import com.amplifyframework.datastore.generated.model.MonthlyLifescore
import com.growthday.growthday.services.api.CustomQueryOperation
import com.growthday.growthday.services.api.GrowthDayAPI
import com.growthday.growthday.services.api.ModelSortDirection
import com.growthday.growthday.utils.Formatters

suspend fun getLastNMonthsWholeLifeLifescores(ownerId: String, nDays: Long): List<MonthlyLifescore> {
    val createdAtFilter = WholeLifeCreatedAtFilter(
        ge = Formatters.nDaysAgoIsoString(nDays)
    )

    val req = GrowthDayAPI.buildBaseCustomListRequest<MonthlyLifescore>().newBuilder()
        .operation(CustomQueryOperation.LIST_MONTHLY_LIFESCORE_BY_OWNER_AND_CREATED_AT)
        .authorizationType(AuthorizationType.AMAZON_COGNITO_USER_POOLS)
        .variable("limit", "Int", 1000)
        .variable("owner", "String!", ownerId)
        .variable("sortDirection", "ModelSortDirection", ModelSortDirection.DESC)
        .variable("createdAt", "ModelStringKeyConditionInput", createdAtFilter)
        .selectionSet(
            SelectionSet(
                " ",
                hashSetOf(
                    SelectionSet(
                        "items",
                        hashSetOf(
                            SelectionSet("averageScorePercentage"),
                            SelectionSet("createdAt")
                        )
                    )
                )
            )
        )
        .build<PaginatedResult<MonthlyLifescore>>()

    val response = GrowthDayAPI.query(req)

    return response?.items?.toList() ?: emptyList()
}

data class WholeLifeCreatedAtFilter(
    val ge: String
)
