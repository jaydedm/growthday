package com.growthday.extensions

import androidx.media3.common.MediaItem
import androidx.media3.common.MediaMetadata

fun MediaItem.isTextLesson(): Boolean {
    return this.mediaMetadata.mediaType == MediaMetadata.MEDIA_TYPE_MIXED
}
