package com.growthday.extensions

import android.util.Log
import com.amplifyframework.datastore.generated.model.EntityType
import com.amplifyframework.datastore.generated.model.RecentlyPlayed
import com.growthday.domain.repository.RecentlyPlayedRepository
import com.growthday.enums.Entitlement
import com.growthday.enums.PlayerMode
import com.growthday.models.state.MediaPlayerUIState
import com.growthday.services.RevenueCatService
import com.growthday.services.api.queries.getEntity

private val TAG = "RecentlyPlayedExtensions"

suspend fun RecentlyPlayed.act(context: ActionContext) {
    RevenueCatService.setAttributes(
        mapOf(
            "content_id" to entityId
        )
    )
    when (entityType) {
        EntityType.COURSE -> {

            try {
                getEntity(
                    slugId = entityId,
                    withChildren = true
                )?.let { course ->

                    if (requiresUltraEntitlement(course.requiredEntitlements)) {
                        context.paywallProvider.showUltraPaywall()
                        return
                    }

                    val childList = course.getChildList().sortedBy { it.order }

                    // Create a map of entityId to RecentlyPlayedChild for quick lookup
                    val recentlyPlayedMap = this.children.associateBy { it.entityId }

                    // Build list of completed lesson ids
                    val completedLessonIds = this.children
                        .filter { it.playbackPercentage > RecentlyPlayedRepository.COMPLETION_THRESHOLD }
                        .map { it.entityId }

                    val lessonMediaItems = childList.flatMap { childEntity ->
                        childEntity.getMediaItems(recommendationId = null)
                    }

                    if (childList.size == completedLessonIds.size) {
                        lessonMediaItems.sortedByDescending { recentlyPlayedMap[it.mediaId]?.lastPlayedAt }
                    } else {
                        lessonMediaItems
                            .filter { it.mediaId !in completedLessonIds }
                            .sortedByDescending { recentlyPlayedMap[it.mediaId]?.lastPlayedAt }
                    }
                }
            } catch (e: Exception) {
                Log.e(TAG, "Error preparing Course media items from RecentlyPlayed: ${e.message}")
                emptyList()
            }
        }

        EntityType.REPLAY -> {
            try {
                getEntity(entityId)?.let { replay ->
                    if (requiresUltraEntitlement(replay.requiredEntitlements)) {
                        context.paywallProvider.showUltraPaywall()
                        return
                    }
                    replay.getMediaItems(recommendationId = null)
                }
            } catch (e: Exception) {
                Log.e(TAG, "Error preparing Replay media items from RecentlyPlayed: ${e.message}")
                emptyList()
            }
        }

        else -> null
    }?.let { mediaItems ->
        context.playerModel?.stop()
        MediaPlayerUIState.mode.postValue(PlayerMode.FULL)
        MediaPlayerUIState.isVisible.postValue(true)
        if (mediaItems.isNotEmpty()) {
            context.playerModel?.initialize()
            context.playerModel?.add(mediaItems)
        }
    }
}

private suspend fun requiresUltraEntitlement(
    requiredEntitlements: List<String>,
): Boolean {
    return requiredEntitlements.contains("06_ULTRA") && !RevenueCatService.hasValidEntitlement(
        listOf(
            Entitlement.ULTRA
        )
    )
}

fun RecentlyPlayed.getImageUrl(): String? {
    return images?.firstOrNull()?.url
}
