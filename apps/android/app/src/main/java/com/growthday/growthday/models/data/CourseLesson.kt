package com.growthday.growthday.models.data

import android.net.Uri
import androidx.media3.common.MediaItem
import androidx.media3.common.MediaMetadata
import com.amplifyframework.datastore.generated.model.EntityType
import com.growthday.growthday.models.CustomMediaMetaData
import com.growthday.growthday.models.VideoPlayerType

data class CourseLesson(private val entity: Entity, val courseSlugId: String? = null): Entity(), Playable {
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
        context.player?.apply {
            reset()
            initialize(context.appContext, this@CourseLesson.mediaItems)
        }
        context.navController?.popBackStack()
    }

    private fun asMediaItem(): MediaItem? =
        playbackContents?.items?.firstOrNull()?.locator?.let { locator ->
            val metadata = MediaMetadata.Builder()
                .setTitle(title)
                .setDescription(description)
                .build()

            val customMetadata = CustomMediaMetaData(
                videoPlayer = VideoPlayerType.wistia,
                shareUrl = courseSlugId?.let { courseSlug ->
                    this.slugId?.let { lessonSlug ->
                        "https://app.growthday.com/learn/courses/${courseSlug}/${lessonSlug}"
                    }
                }
            )

            MediaItem.Builder()
                .setUri(Uri.parse("https://fast.wistia.com/embed/medias/${locator}.m3u8"))
                .setMediaId(slugId ?: id)
                .setTag(customMetadata)
                .setMediaMetadata(metadata)
                .build()
        }
}
