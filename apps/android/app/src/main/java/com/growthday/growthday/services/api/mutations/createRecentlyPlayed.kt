package com.growthday.growthday.services.api.mutations

import android.util.Log
import com.amplifyframework.api.ApiException
import com.amplifyframework.api.aws.AppSyncGraphQLRequest
import com.amplifyframework.api.aws.AuthorizationType
import com.amplifyframework.api.graphql.GraphQLRequest
import com.amplifyframework.api.graphql.model.ModelMutation
import com.amplifyframework.core.model.Model
import com.amplifyframework.core.model.temporal.Temporal
import com.amplifyframework.datastore.generated.model.RecentlyPlayed
import com.amplifyframework.kotlin.core.Amplify
import com.growthday.growthday.models.RecentlyPlayedInput
import com.growthday.growthday.services.api.GrowthDayAPI
import java.time.ZoneId
import java.time.ZonedDateTime
import java.time.format.DateTimeFormatter

suspend fun createRecentlyPlayed(input: RecentlyPlayedInput) {
    try {
        val recentlyPlayed: RecentlyPlayed = RecentlyPlayed.builder()
            .lastPlayedAt(computeLastPlayedAt())
            .playbackPercentage(1.5) // TODO
            .entityType(input.entityType)
            .entityId(input.entityId)
            .build()
        GrowthDayAPI.mutate(ModelMutation.create(recentlyPlayed))
    } catch (e: ApiException) {
        Log.e("CreateRecentlyPlayed", "Create failed", e)
    }
}

fun computeLastPlayedAt(): Temporal.DateTime {
    val zonedDateTime = ZonedDateTime.now().withZoneSameInstant(ZoneId.of("UTC"))
    val formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd'T'HH:mm:ss.SSSX")
    val formattedDateTime = zonedDateTime.format(formatter)
    return Temporal.DateTime(formattedDateTime)
}
