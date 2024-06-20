package com.growthday.growthday.services.api.queries

import com.amplifyframework.api.aws.AuthorizationType
import com.amplifyframework.api.graphql.PaginatedResult
import com.amplifyframework.datastore.generated.model.RecentlyPlayed
import com.growthday.growthday.services.api.CustomQueryOperation
import com.growthday.growthday.services.api.GrowthDayAPI

suspend fun listRecentlyPlayedByEntityId(entityId: String): List<RecentlyPlayed>? {
    val req = GrowthDayAPI.buildBaseCustomListRequest<RecentlyPlayed>().newBuilder()
        .operation(CustomQueryOperation.LIST_RECENTLY_PLAYED_BY_ENTITY_ID)
        .variable("entityId", "ID!", entityId)
        .authorizationType(AuthorizationType.AMAZON_COGNITO_USER_POOLS)
        .build<PaginatedResult<RecentlyPlayed>>()
    return GrowthDayAPI.query(req)?.items?.toList()
}
