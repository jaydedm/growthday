package com.growthday.services.api.requests

import android.util.Log
import com.amplifyframework.api.ApiException
import com.amplifyframework.api.aws.AppSyncGraphQLRequest
import com.amplifyframework.api.aws.AuthorizationType
import com.amplifyframework.api.aws.SelectionSet
import com.amplifyframework.api.graphql.PaginatedResult
import com.amplifyframework.api.graphql.model.ModelMutation
import com.amplifyframework.core.model.temporal.Temporal
import com.amplifyframework.datastore.generated.model.EntityImage
import com.amplifyframework.datastore.generated.model.EntityType
import com.amplifyframework.datastore.generated.model.EntityType.COURSE
import com.amplifyframework.datastore.generated.model.EntityType.GROWTH_REC
import com.amplifyframework.datastore.generated.model.EntityType.REPLAY
import com.amplifyframework.datastore.generated.model.RecentlyPlayed
import com.amplifyframework.datastore.generated.model.RecentlyPlayedChild
import com.amplifyframework.kotlin.core.Amplify
import com.growthday.services.api.CustomQueryOperation
import com.growthday.services.api.GrowthDayAPI

object RecentlyPlayedRequests {
    suspend fun listBy(): List<RecentlyPlayed> {
        val owner = Amplify.Auth.getCurrentUser().userId
        val entityTypes: List<String> = listOf(REPLAY.name, COURSE.name, GROWTH_REC.name)
        val entityTypeMap = entityTypes.map { type ->
            mapOf("entityType" to mapOf("eq" to type))
        }
        val filter = mapOf(
            "or" to entityTypeMap,
            "completeTime" to mapOf("attributeExists" to false)
        )

        val req = GrowthDayAPI.buildBaseCustomListRequest<RecentlyPlayed>().newBuilder()
            .operation(CustomQueryOperation.LIST_RECENTLY_PLAYED_BY_OWNER_AND_LAST_PLAYED_AT)
            .authorizationType(AuthorizationType.AMAZON_COGNITO_USER_POOLS)
            .variable("limit", "Int", 20)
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
                                SelectionSet("completeTime"),
                                SelectionSet("id"),
                                SelectionSet("entityId"),
                                SelectionSet("entityType"),
                                SelectionSet("playbackPercentage"),
                                SelectionSet(
                                    "children",
                                    hashSetOf(
                                        SelectionSet("completeTime"),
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

    suspend fun create(input: CreateRecentlyPlayedInput): RecentlyPlayed? {
        try {
            val recentlyPlayed: RecentlyPlayed = RecentlyPlayed.builder()
                .entityId(input.entityId)
                .entityType(input.entityType)
                .lastPlayedAt(input.lastPlayedAt)
                .playbackPercentage(input.playbackPercentage)
                .images(input.images)
                .children(input.children)
                .owner(input.owner)
                .build()
            val req = (ModelMutation.create(recentlyPlayed) as AppSyncGraphQLRequest).newBuilder()
                .authorizationType(AuthorizationType.AMAZON_COGNITO_USER_POOLS)
                .build<RecentlyPlayed>()
            GrowthDayAPI.mutate(req)
            return recentlyPlayed
        } catch (e: ApiException) {
            Log.e("CreateRecentlyPlayed", "Create failed", e)
            return null
        }
    }

    suspend fun update(
        recentlyPlayed: RecentlyPlayed,
        input: UpdateRecentlyPlayedInput
    ): RecentlyPlayed? {
        val req = (ModelMutation.update(recentlyPlayed) as AppSyncGraphQLRequest).newBuilder()
            .authorizationType(AuthorizationType.AMAZON_COGNITO_USER_POOLS)
            .variable("input", "UpdateRecentlyPlayedInput!", input)
            .build<RecentlyPlayed>()
        return GrowthDayAPI.mutate(req)
    }
}

data class CreateRecentlyPlayedInput(
    val images: List<EntityImage>,
    val entityType: EntityType,
    val playbackPercentage: Double,
    val entityId: String,
    val owner: String,
    val lastPlayedAt: Temporal.DateTime,
    val children: List<RecentlyPlayedChild>? = null
)

data class UpdateRecentlyPlayedInput(
    val images: List<EntityImage>,
    val entityType: EntityType,
    val playbackPercentage: Double,
    val entityId: String,
    val id: String,
    val lastPlayedAt: Temporal.DateTime,
    val completeTime: Temporal.DateTime? = null,
    val children: List<RecentlyPlayedChild>? = null
)
