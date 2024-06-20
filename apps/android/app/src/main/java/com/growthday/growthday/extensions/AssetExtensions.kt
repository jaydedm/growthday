package com.growthday.growthday.extensions

import android.net.Uri
import androidx.media3.common.MediaItem
import com.amplifyframework.datastore.generated.model.Asset
import com.amplifyframework.datastore.generated.model.AssetType

/**
 * Converts an [Asset] to a [MediaItem]
 */
fun Asset.asMediaItem(): MediaItem? {
    return when (this.assetType) {
        AssetType.AUDIO_URL -> null
        AssetType.VIDEO_URL -> null
        AssetType.VIMEO_ID -> null
        AssetType.WISTIA_ID -> "https://fast.wistia.com/embed/medias/${this.locator}.m3u8"
        AssetType.YOUTUBE_ID -> null
        else -> null
    }?.let { url ->
        MediaItem.Builder()
            .setUri(Uri.parse(url))
            .build()
    }
}
