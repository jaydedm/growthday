package com.growthday.growthday.models.data

import android.net.Uri
import androidx.media3.common.MediaItem
import androidx.media3.common.MediaMetadata
import com.amplifyframework.datastore.generated.model.EntityType

data class CourseLesson(private val entity: Entity): Entity(), Playable {
    override val id: String = entity.id
    override val slugId: String? = entity.slugId
    override val title: String = entity.title
    override val description: String? = entity.description
    override val entityType: EntityType? = entity.entityType
    override val images: ImageResponse? = entity.images
    override val playbackContents: PlaybackContents? = entity.playbackContents
    override val children: EntityResponse? = entity.children
    override val imageUrl: String? = entity.imageUrl
    override val mediaItems: List<MediaItem?> = listOf(this.asMediaItem())

    override fun performAction(context: ActionContext) {
        context.player?.add(this.mediaItems)
        context.navController?.popBackStack()
    }

    private fun asMediaItem() : MediaItem? {
        var mediaItem: MediaItem? = null
        playbackContents?.let { content ->
            val locator: String? = if (content.items.isNotEmpty()) content.items.first().locator else null
            locator?.let {
                val metadata = MediaMetadata.Builder()
                    .setTitle(title)
                    .setDescription(description)
                    .build()

                mediaItem = MediaItem.Builder()
                    .setUri(Uri.parse("https://fast.wistia.com/embed/medias/${locator}.m3u8"))
                    .setMediaMetadata(metadata)
                    .build()
            }
        }
        return mediaItem
    }
}
