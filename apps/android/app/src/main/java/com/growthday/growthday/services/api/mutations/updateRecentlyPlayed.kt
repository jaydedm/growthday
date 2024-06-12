package com.growthday.growthday.services.api.mutations

import android.util.Log
import com.amplifyframework.api.ApiException
import com.amplifyframework.api.graphql.model.ModelMutation
import com.amplifyframework.datastore.generated.model.RecentlyPlayed
import com.amplifyframework.kotlin.core.Amplify
import com.growthday.growthday.models.RecentlyPlayedInput
import com.growthday.growthday.services.api.GrowthDayAPI

suspend fun updateRecentlyPlayed(input: RecentlyPlayedInput) {
    try {
        val recentlyPlayed: RecentlyPlayed = RecentlyPlayed.builder()
            .lastPlayedAt(computeLastPlayedAt())
            .playbackPercentage(2.5)
            .entityType(input.entityType)
            .entityId(input.entityId)
            .build()
        GrowthDayAPI.mutate(ModelMutation.create(recentlyPlayed))
    } catch (e: ApiException) {
        Log.e("UpdateRecentlyPlayed", "Update failed", e)
    }
}
