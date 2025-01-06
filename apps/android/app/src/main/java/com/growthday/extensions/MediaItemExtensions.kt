package com.growthday.extensions

import androidx.media3.common.MediaItem
import androidx.media3.common.MediaMetadata
import com.amplifyframework.datastore.generated.model.EntityLiveState

fun MediaItem.isTextLesson(): Boolean {
    return this.mediaMetadata.mediaType == MediaMetadata.MEDIA_TYPE_MIXED
}

fun MediaItem.isLiveEvent(): Boolean {
    return this.getCustomMetadata()?.liveState == EntityLiveState.LIVE.name
}

fun MediaItem.isAudioOnly(): Boolean {
    return this.mediaMetadata.mediaType == MediaMetadata.MEDIA_TYPE_AUDIO_BOOK
}

fun MediaItem.hasResources(): Boolean {
    return this.getCustomMetadata()?.resourceUrls?.isNotEmpty() == true
}
