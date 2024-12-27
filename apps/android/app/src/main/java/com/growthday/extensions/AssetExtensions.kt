package com.growthday.extensions

import android.net.Uri
import androidx.media3.common.MediaItem
import androidx.media3.common.MediaMetadata
import androidx.media3.common.MimeTypes
import com.amplifyframework.datastore.generated.model.Asset
import com.amplifyframework.datastore.generated.model.AssetType

/**
 * Converts an [Asset] to a [MediaItem]
 */
fun Asset.asMediaItem(): MediaItem? {
    return when (this.assetType) {
        AssetType.AUDIO_URL -> locator
        AssetType.VIDEO_URL -> locator
        AssetType.LIVE_ROOM_URL -> locator
        AssetType.VIMEO_ID -> null
        AssetType.WISTIA_ID -> "https://fast.wistia.com/embed/medias/${locator}.m3u8"
        AssetType.YOUTUBE_ID -> null
        else -> null
    }?.let { url ->
        MediaItem.Builder()
            .setUri(Uri.parse(url))
            .setMimeType(mimeType())
            .build()
    }
}

fun Asset.mimeType(): String {
    // TODO: Determine other/correct mimetypes
    return when (this.assetType) {
        AssetType.AUDIO_URL -> MimeTypes.AUDIO_MP4
        AssetType.VIDEO_URL -> MimeTypes.APPLICATION_M3U8
        AssetType.VIMEO_ID -> MimeTypes.APPLICATION_M3U8
        AssetType.WISTIA_ID -> MimeTypes.APPLICATION_M3U8
        AssetType.YOUTUBE_ID -> MimeTypes.APPLICATION_M3U8
        else -> MimeTypes.APPLICATION_M3U8
    }
}

fun Asset.mediaType(): Int {
    return when (this.assetType) {
        AssetType.AUDIO_URL -> MediaMetadata.MEDIA_TYPE_AUDIO_BOOK
        else -> MediaMetadata.MEDIA_TYPE_VIDEO
    }
}
