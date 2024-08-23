package com.growthday.services.api.queries

import com.amplifyframework.api.aws.AuthorizationType
import com.amplifyframework.api.graphql.PaginatedResult
import com.amplifyframework.datastore.generated.model.DailyLifescore
import com.growthday.services.api.CustomQueryOperation
import com.growthday.services.api.GrowthDayAPI
import com.growthday.services.api.ModelSortDirection
import com.growthday.utils.Formatters

suspend fun getLastNDaysDailyLifescores(ownerId: String, nDays: Long): List<DailyLifescore> {
    val createdAtFilter = DailyCreatedAtFilter(
        ge = Formatters.nDaysAgoIsoString(nDays)
    )

    val req = GrowthDayAPI.buildBaseCustomListRequest<DailyLifescore>().newBuilder()
        .operation(CustomQueryOperation.LIST_DAILY_LIFESCORE_BY_OWNER_AND_CREATED_AT)
        .authorizationType(AuthorizationType.AMAZON_COGNITO_USER_POOLS)
        .variable("limit", "Int", 1000)
        .variable("owner", "String!", ownerId)
        .variable("sortDirection", "ModelSortDirection", ModelSortDirection.DESC)
        .variable("createdAt", "ModelStringKeyConditionInput", createdAtFilter)
        .build<PaginatedResult<DailyLifescore>>()

    val response = GrowthDayAPI.query(req)

    return response?.items?.toList() ?: emptyList()
}

data class DailyCreatedAtFilter(
    val ge: String
)
