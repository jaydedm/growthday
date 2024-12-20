package com.growthday.extensions

import com.amplifyframework.datastore.generated.model.RecommendedItem
import com.growthday.enums.PlayerMode
import com.growthday.models.state.MediaPlayerUIState
import com.growthday.services.api.queries.getEntity

suspend fun RecommendedItem.act(context: ActionContext) {
    context.playerModel?.stop()
    MediaPlayerUIState.mode.postValue(PlayerMode.FULL)
    MediaPlayerUIState.isVisible.postValue(true)
    try {
        getEntity(slugId = id, withChildren = true)?.let { item ->
            val childList = item.getChildList().sortedBy { it.order }

            childList.flatMap { childEntity ->
                childEntity.getMediaItems()
            }
        }
    } catch (e: Exception) {
        emptyList()
    }?.let { mediaItems ->
        if (mediaItems.isNotEmpty()) {
            context.playerModel?.initialize()
            context.playerModel?.add(mediaItems)
        }
    }
}

fun RecommendedItem.getImageUrl(): String? {
    return images?.firstOrNull()?.url
}
