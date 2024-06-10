package com.growthday.growthday.models.data

import android.content.Context
import android.net.Uri
import androidx.media3.common.MediaItem
import androidx.media3.common.MediaMetadata
import androidx.navigation.NavHostController
import com.amplifyframework.datastore.generated.model.Asset
import com.amplifyframework.datastore.generated.model.AssetType
import com.amplifyframework.datastore.generated.model.EntityImage
import com.amplifyframework.datastore.generated.model.EntityType
import com.amplifyframework.datastore.generated.model.EntityVisibility
import com.growthday.growthday.models.MediaPlayerModel
import com.growthday.growthday.models.VideoPlayerType
import com.growthday.growthday.services.api.requests.CourseEntity

open class Entity(
    open val title: String = "",
    open val entityType: EntityType = EntityType.COURSE,
    open val description: String = "",
    open val visibility: EntityVisibility = EntityVisibility.UNLISTED,
    open val slugId: String = "",
    open val rootSlugId: String? = null,
    open val order: Int = 0,
    open val images: List<EntityImage>? = null,
    open var assets: List<Asset>? = null,
    open var children: List<Entity>? = null
) {
    open suspend fun act(context: ActionContext) {}
    open val imageUrl: String? by lazy {
        images?.firstOrNull()?.url
    }

    protected open val shareUrl: String by lazy {
        when (entityType) {
            EntityType.REPLAY -> "https://app.growthday.com/learn/replays/$slugId"
            EntityType.COURSE_LESSON -> "https://app.growthday.com/learn/courses/$rootSlugId/$slugId"
            else -> ""
        }
    }

    constructor(courseEntity: CourseEntity) : this(
        title = courseEntity.title,
        entityType = courseEntity.entityType,
        description = courseEntity.description,
        visibility = courseEntity.visibility,
        slugId = courseEntity.slugId,
        rootSlugId = courseEntity.rootSlugId,
        order = courseEntity.order,
        images = courseEntity.images,
        assets = courseEntity.assets?.items,
        children = courseEntity.children?.entities?.items?.map { Entity(it) }
    )

    /**
     * Converts the generic Entity into whichever concrete type
     * (Challenge, Course, etc.), based on its entityType
     * @see EntityType
     * */
    fun transform(): Entity? {
        return when (this.entityType) {
            EntityType.COURSE -> Course(this)
            EntityType.REPLAY -> Replay(this)
            EntityType.COURSE_LESSON -> CourseLesson(this)
            EntityType.COURSE_CHAPTER -> CourseChapter(this)
            else -> null
        }
    }
}

interface Searchable {
    var mediaItems: List<MediaItem?>

    fun buildMetadata(entity: Entity): MediaMetadata {
        return MediaMetadata.Builder()
            .setTitle(entity.title)
            .setArtworkUri(Uri.parse(entity.images?.firstOrNull()?.url ?: ""))
            .setDescription(entity.description)
            .build()
    }

    fun Asset.asMediaItem(): MediaItem? {
        return when (this.assetType) {
            AssetType.AUDIO_URL -> this.locator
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

    fun Asset.videoPlayerType(): VideoPlayerType {
        return when (this.assetType) {
            AssetType.VIMEO_ID -> VideoPlayerType.vimeo
            AssetType.WISTIA_ID -> VideoPlayerType.wistia
            AssetType.YOUTUBE_ID -> VideoPlayerType.youtube
            else -> VideoPlayerType.unknown
        }
    }
}

/**
 * Context object to be provided to a passed Entity's performAction
 * */
data class ActionContext(
    val player: MediaPlayerModel? = null,
    val navController: NavHostController? = null,
    val appContext: Context
)
