package com.growthday.growthday.extensions

import com.amplifyframework.datastore.generated.model.EntityType
import com.amplifyframework.datastore.generated.model.RecentlyPlayed
import com.growthday.growthday.models.mediaPlayer.MediaPlayerProgressListener.Companion.LESSON_COMPLETION_THRESHOLD
import com.growthday.growthday.services.api.queries.getEntity
import com.growthday.growthday.views.player.MediaPlayerUIState
import com.growthday.growthday.views.player.PlayerMode

suspend fun RecentlyPlayed.act(context: ActionContext) {
    context.playerModel?.stop()
    MediaPlayerUIState.mode.postValue(PlayerMode.PortraitFull)
    MediaPlayerUIState.isVisible.postValue(true)
    when (entityType) {
        EntityType.COURSE -> {
            getEntity(
                slugId = entityId,
                withChildren = true
            )?.let { course ->
                val childList = course.getChildList().sortedBy { it.order }

                // Create a map of entityId to RecentlyPlayedChild for quick lookup
                val recentlyPlayedMap = this.children.associateBy { it.entityId }

                // Build list of completed lesson ids
                val completedLessonIds = this.children
                    .filter { it.playbackPercentage > LESSON_COMPLETION_THRESHOLD }
                    .map { it.entityId }

                // Filter out completed media items, sort remaining lessons by lastPlayedAt
                childList.flatMap { childEntity ->
                    childEntity.getMediaItems(this)
                }
                    .filter { it.mediaId !in completedLessonIds }
                    .sortedByDescending { recentlyPlayedMap[it.mediaId]?.lastPlayedAt }
            }
        }

        EntityType.REPLAY -> {
            getEntity(entityId)?.getMediaItems(this)
        }

        else -> null
    }?.let { mediaItems ->
        context.playerModel?.add(mediaItems)
    }
}


fun RecentlyPlayed.getImageUrl(): String? {
    return images?.firstOrNull()?.url
}
