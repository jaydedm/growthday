package com.growthday.services.api.queries

import com.amplifyframework.api.aws.SelectionSet
import com.amplifyframework.api.graphql.PaginatedResult
import com.amplifyframework.datastore.generated.model.Entity
import com.amplifyframework.datastore.generated.model.EntityType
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
