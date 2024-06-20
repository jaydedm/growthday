package com.growthday.growthday.services.api.mutations

import android.util.Log
import com.amplifyframework.api.ApiException
import com.amplifyframework.api.aws.AppSyncGraphQLRequest
import com.amplifyframework.api.aws.AuthorizationType
import com.amplifyframework.api.graphql.model.ModelMutation
import com.amplifyframework.core.model.temporal.Temporal
import com.amplifyframework.datastore.generated.model.EntityImage
import com.amplifyframework.datastore.generated.model.EntityType
import com.amplifyframework.datastore.generated.model.RecentlyPlayed
import com.amplifyframework.datastore.generated.model.RecentlyPlayedChild
import com.growthday.growthday.services.api.GrowthDayAPI

suspend fun createRecentlyPlayed(input: CreateRecentlyPlayedInput): RecentlyPlayed? {
    try {
        val recentlyPlayed: RecentlyPlayed = RecentlyPlayed.builder()
            .lastPlayedAt(input.lastPlayedAt)
            .playbackPercentage(input.playbackPercentage)
            .entityType(input.entityType)
            .entityId(input.entityId)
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

data class CreateRecentlyPlayedInput(
    val images: List<EntityImage>,
    val children: List<RecentlyPlayedChild>? = null,
    val entityType: EntityType,
    val playbackPercentage: Double,
    val entityId: String,
    val owner: String,
    val lastPlayedAt: Temporal.DateTime
)
