package com.growthday.growthday.extensions

import com.amplifyframework.core.model.LoadedModelList
import com.amplifyframework.core.model.LoadedModelReference
import com.amplifyframework.datastore.generated.model.EntityType
import com.amplifyframework.datastore.generated.model.RecentlyPlayed
import com.growthday.growthday.services.api.queries.getEntity
import com.growthday.growthday.views.player.MediaPlayerUIState
import com.growthday.growthday.views.player.PlayerMode

suspend fun RecentlyPlayed.act(context: ActionContext) {
    MediaPlayerUIState.mode.postValue(PlayerMode.PortraitFull)
    MediaPlayerUIState.isVisible.postValue(true)
    when (entityType) {
        EntityType.COURSE -> {
            getEntity(
                slugId = entityId,
                withChildren = true
            )?.let { course ->
                val mediaItems =
                    (course.children as LoadedModelReference).value?.entities.let { childList ->
                        (childList as LoadedModelList).items.sortedBy { it.order }
                            .flatMap { childEntity ->
                                childEntity.getMediaItems(this)
                            }
                    }

                val lastPlayedAtId = this.children?.sortedBy { it.lastPlayedAt }?.last()?.entityId
                val lastPlayedAtIndex = mediaItems.indexOfFirst { it.mediaId == lastPlayedAtId }
                mediaItems.subList(lastPlayedAtIndex, (mediaItems.size))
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
