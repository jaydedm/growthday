package com.growthday.growthday.models.data

import android.content.Context
import androidx.media3.common.MediaItem
import androidx.navigation.NavHostController
import com.amplifyframework.datastore.generated.model.EntityType
import com.growthday.growthday.models.MediaPlayerModel

open class Entity(
    open val id: String = "",
    open val slugId: String? = null,
    open val title: String = "",
    open val description: String? = null,
    open val entityType: EntityType? = null,
    open val images: ImageResponse? = null,
    open val playbackContents: PlaybackContents? = null,
    open val children: EntityResponse? = null,
) {

    /**
     * Invoked when an entity is tapped - Uses ActionContext object
     * to handle the action.
     * */
    open fun performAction(context: ActionContext) {}
    open val imageUrl: String? by lazy { generateImageUrl() }

    protected open fun generateImageUrl(): String? {
        return images?.items?.firstOrNull()?.url
    }

    /**
     * Converts the generic Entity into whichever concrete type
     * (Challenge, Cource, etc.), based on its entityType
     * @see EntityType
     * */
    fun transform(): Entity {
        return when (this.entityType) {
            EntityType.COURSE -> Course(this)
            EntityType.REPLAY -> Replay(this)
            EntityType.DAILYFIRE -> TODO()
            EntityType.FEATURED_VIDEO -> TODO()
            EntityType.COURSE_LESSON -> CourseLesson(this)
            EntityType.COURSE_CHAPTER -> CourseChapter(this)
            null -> throw IllegalArgumentException("Entity type must not be null")
        }
    }


}

interface Playable {
    val id: String
    val title: String
    val mediaItems: List<MediaItem?>
    val description: String?
}

data class Image(
    val url: String
)

data class ImageResponse(
    val items: List<Image>
)

data class PlaybackContent(
    val locator: String?,
    val assetType: String?
)

data class PlaybackContents(
    val items: List<PlaybackContent>
)

data class EntityResponse(
    val nextToken: String?,
    val items: List<Entity>,
    val total: Int?
)

/**
 * Context object to be provided to a passed Entity's performAction
 * */
data class ActionContext(
    val player: MediaPlayerModel? = null,
    val navController: NavHostController? = null,
    val appContext: Context
)
