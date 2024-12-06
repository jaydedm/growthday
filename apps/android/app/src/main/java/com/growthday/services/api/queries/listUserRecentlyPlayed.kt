package com.growthday.services.api.queries

import com.amplifyframework.api.aws.AuthorizationType
import com.amplifyframework.api.aws.SelectionSet
import com.amplifyframework.api.graphql.PaginatedResult
import com.amplifyframework.datastore.generated.model.EntityType.COURSE
import com.amplifyframework.datastore.generated.model.EntityType.GROWTH_REC
import com.amplifyframework.datastore.generated.model.EntityType.REPLAY
import com.amplifyframework.datastore.generated.model.RecentlyPlayed
import com.growthday.services.api.CustomQueryOperation
import com.growthday.services.api.GrowthDayAPI

suspend fun listUserRecentlyPlayed(owner: String, limit: Int = 20): List<RecentlyPlayed> {
    val entityTypes: List<String> = listOf(REPLAY.name, COURSE.name, GROWTH_REC.name)
    val entityTypeMap = entityTypes.map { type ->
        mapOf("entityType" to mapOf("eq" to type))
    }
    val filter = mapOf("or" to entityTypeMap)

    val req = GrowthDayAPI.buildBaseCustomListRequest<RecentlyPlayed>().newBuilder()
        .operation(CustomQueryOperation.LIST_RECENTLY_PLAYED_BY_OWNER_AND_LAST_PLAYED_AT)
        .authorizationType(AuthorizationType.AMAZON_COGNITO_USER_POOLS)
        .variable("limit", "Int", limit)
        .variable("owner", "String!", owner)
        .variable("sortDirection", "ModelSortDirection", "DESC")
        .variable("filter", "ModelRecentlyPlayedFilterInput", filter)
        .selectionSet(
            SelectionSet(
                " ",
                hashSetOf(
                    SelectionSet(
                        "items",
                        hashSetOf(
                            SelectionSet("id"),
                            SelectionSet("entityId"),
                            SelectionSet("entityType"),
                            SelectionSet("playbackPercentage"),
                            SelectionSet(
                                "children",
                                hashSetOf(
                                    SelectionSet("entityId"),
                                    SelectionSet("lastPlayedAt"),
                                    SelectionSet("playbackPercentage"),
                                )
                            ),
                            SelectionSet(
                                "images",
                                hashSetOf(
                                    SelectionSet("imageType"),
                                    SelectionSet("height"),
                                    SelectionSet("width"),
                                    SelectionSet("url"),
                                )
                            )
                        )
                    )
                )
            )
        )
        .build<PaginatedResult<RecentlyPlayed>>()
    return GrowthDayAPI.query(req)?.items?.toList() ?: emptyList()
}
