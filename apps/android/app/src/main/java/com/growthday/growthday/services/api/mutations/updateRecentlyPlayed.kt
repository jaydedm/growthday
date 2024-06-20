package com.growthday.growthday.services.api.mutations

import com.amplifyframework.api.aws.AppSyncGraphQLRequest
import com.amplifyframework.api.aws.AuthorizationType
import com.amplifyframework.api.graphql.model.ModelMutation
import com.amplifyframework.core.model.temporal.Temporal
import com.amplifyframework.datastore.generated.model.EntityImage
import com.amplifyframework.datastore.generated.model.EntityType
import com.amplifyframework.datastore.generated.model.RecentlyPlayed
import com.amplifyframework.datastore.generated.model.RecentlyPlayedChild
import com.growthday.growthday.services.api.GrowthDayAPI

suspend fun updateRecentlyPlayed(
    recentlyPlayed: RecentlyPlayed,
    input: UpdateRecentlyPlayedInput
): RecentlyPlayed? {
    val req = (ModelMutation.update(recentlyPlayed) as AppSyncGraphQLRequest).newBuilder()
        .authorizationType(AuthorizationType.AMAZON_COGNITO_USER_POOLS)
        .variable("input", "UpdateRecentlyPlayedInput!", input)
        .build<RecentlyPlayed>()
    return GrowthDayAPI.mutate(req)
}

data class UpdateRecentlyPlayedInput(
    val images: List<EntityImage>,
    val children: List<RecentlyPlayedChild>? = null,
    val entityType: EntityType,
    val playbackPercentage: Double,
    val entityId: String,
    val id: String,
    val lastPlayedAt: Temporal.DateTime
)


