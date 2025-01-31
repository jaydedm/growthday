package com.growthday.extensions

import android.net.Uri
import android.util.Log
import androidx.annotation.OptIn
import androidx.media3.common.C
import androidx.media3.common.MediaItem
import androidx.media3.common.Player
import androidx.media3.common.Timeline
import androidx.media3.common.util.UnstableApi
import com.amplifyframework.datastore.generated.model.AssetType
import com.amplifyframework.datastore.generated.model.EntityType
import com.growthday.models.mediaPlayer.PlaybackQuality
import com.growthday.models.mediaPlayer.PlaybackTime

/**
 * Retrieves the playback quality information of the current media being played.
 *
 * This method iterates through the current tracks of the player, checks if a track is selected,
 * and then extracts its bitrate, frame rate, and resolution (height in pixels).
 *
 * @return A [PlaybackQuality] object containing the bitrate (in kbps), frame rate, and resolution.
 * If no track is selected or no valid track information is found, a default [PlaybackQuality] with
 * 0 bitrate, 0 frame rate, and "unknown" quality is returned.
 */
@OptIn(UnstableApi::class)
fun Player.getPlaybackQuality(): PlaybackQuality {
    currentTracks.groups.apply {
        for (i in currentTracks.groups.indices) {
            if (this[i].isSelected && this[i].length > 0) {
                val bitrate = (this[i].getTrackFormat(0).bitrate / 1000)
                val framerate = this[i].getTrackFormat(0).frameRate
                val quality = "${this[i].getTrackFormat(0).height}p"
                return PlaybackQuality(
                    bitrate,
                    framerate,
                    quality
                )
            }
        }
    }
    return PlaybackQuality(0, 0F, "unknown")
}

fun Player.getCurrentMediaItems(): List<MediaItem> {
    val mediaItems = mutableListOf<MediaItem>()
    for (i in 0 until this.currentTimeline.windowCount) {
        mediaItems.add(this.currentTimeline.getWindow(i, Timeline.Window()).mediaItem)
    }
    return mediaItems
}

/**
 * Calculates the total playback time and the current playback position including ad time.
 *
 * This method computes the playback time by iterating through the windows to calculate the total length
 * and current position, including any ad time.
 *
 * @param currentMediaItemIndex The index of the current media item.
 * @param currentPosition The current playback position in milliseconds.
 * @return A [PlaybackTime] total length (in seconds), and the current position including ad time (in seconds).
 */
fun Timeline.getPlaybackTime(currentMediaItemIndex: Int, currentPosition: Long): PlaybackTime {
    val (totalLengthMs, positionWithAdTime) = (0 until windowCount).fold(0L to 0) { acc, i ->
        val (totalLengthMsAcc, positionWithAdTimeAcc) = acc
        val window = getWindow(i, Timeline.Window())
        val windowDurationMs = if (window.durationMs != C.TIME_UNSET) window.durationMs else 0L
        val newTotalLengthMs = totalLengthMsAcc + windowDurationMs
        val newPositionWithAdTime = if (i == currentMediaItemIndex) {
            ((newTotalLengthMs - (windowDurationMs - currentPosition)) / 1000).toInt()
        } else {
            positionWithAdTimeAcc
        }

        newTotalLengthMs to newPositionWithAdTime
    }

    return PlaybackTime(
        totalLength = (totalLengthMs / 1000).toInt(),
        positionWithAdTime = positionWithAdTime
    )
}


/**
 * Unwraps the custom metadata from a given media item - CustomMetadata is set during
 * mediaItem creation, via Entity.prepareMediaItem extension function
 * @see CustomMetadata
 * */
// TODO: Can some sort of json serialization happen to build the CustomMetadata object from the mediaMetadata.extras?
fun MediaItem.getCustomMetadata(): CustomMetadata? {
    return try {
        val entityType = mediaMetadata.extras?.getString("entityType")?.let {
            EntityType.valueOf(it)
        }
        entityType?.let {
            val resourceUrlsString = mediaMetadata.extras?.getString("resourceUrls")

            val resourceUrls = resourceUrlsString
                ?.split(",")
                ?.map { item -> item.trim() }
                ?.filter { item -> Uri.parse(item).isAbsolute }
                ?: emptyList()

            CustomMetadata(
                parentId = mediaMetadata.extras?.getString("parentId"),
                entityType = it,
                assetType = mediaMetadata.extras?.getString("assetType")
                    ?.let { type -> AssetType.valueOf(type) } ?: AssetType.VIDEO_URL,
                shareUrl = mediaMetadata.extras?.getString("shareUrl"),
                liveState = mediaMetadata.extras?.getString("liveState"),
                recommendationId = mediaMetadata.extras?.getString("recommendationId"),
                resourceUrls = resourceUrls
            )
        }
    } catch (e: Exception) {
        Log.e("MediaPlayerProgressModule", "Error unwrapping custom metadata", e)
        null
    }

}
