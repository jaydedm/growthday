package com.growthday.growthday.services.api.queries

import com.amplifyframework.api.aws.AuthorizationType
import com.amplifyframework.api.aws.SelectionSet
import com.amplifyframework.api.graphql.PaginatedResult
import com.amplifyframework.datastore.generated.model.DailyLifescore
import com.growthday.growthday.services.api.CustomQueryOperation
import com.growthday.growthday.services.api.GrowthDayAPI
import com.growthday.growthday.services.api.ModelSortDirection
import com.growthday.growthday.utils.Formatters
import java.time.LocalDateTime
import java.time.ZoneId
import java.time.ZoneOffset
import java.time.format.DateTimeFormatter

suspend fun getLastNDaysDailyLifescores(userId: String, nDays: Long): List<DailyLifescore> {
    val createdAtFilter = DailyCreatedAtFilter(
        ge = Formatters.nDaysAgoIsoString(nDays)
    )

    val req = GrowthDayAPI.buildBaseCustomListRequest<DailyLifescore>().newBuilder()
        .operation(CustomQueryOperation.LIST_DAILY_LIFESCORE_BY_OWNER_AND_CREATED_AT)
        .authorizationType(AuthorizationType.AMAZON_COGNITO_USER_POOLS)
        .variable("limit", "Int", 1000)
        .variable("owner", "String!", userId)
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
        .build<PaginatedResult<DailyLifescore>>()

    val response = GrowthDayAPI.query(req)

    return response?.items?.toList() ?: emptyList()
}

data class DailyCreatedAtFilter(
    val ge: String
)
