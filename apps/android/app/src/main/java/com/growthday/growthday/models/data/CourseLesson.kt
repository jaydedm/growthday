package com.growthday.growthday.models.data

import androidx.media3.common.MediaItem
import com.amplifyframework.datastore.generated.model.Asset
import com.amplifyframework.datastore.generated.model.EntityImage
import com.amplifyframework.datastore.generated.model.EntityType
import com.growthday.growthday.models.CustomTag
import com.growthday.growthday.services.api.GrowthDayAPI
import com.growthday.growthday.services.api.requests.getCourse

data class CourseLesson(private val entity: Entity) : Entity(), Searchable {
    override val slugId: String = entity.slugId
    override val rootSlugId: String? = entity.rootSlugId
    override val title: String = entity.title
    override val description: String = entity.description
    override val entityType: EntityType = entity.entityType
    override val images: List<EntityImage>? = entity.images
    override val imageUrl: String? = entity.imageUrl
    override var assets: List<Asset>? = entity.assets
    override var mediaItems: List<MediaItem?> = emptyList()

    init {
        assets?.apply {
            mediaItems = this.map {
                it.asMediaItem()?.buildUpon()?.setMediaMetadata(
                    buildMetadata(this@CourseLesson)
                )?.setTag(
                    CustomTag(
                        videoPlayer = it.videoPlayerType(),
                        shareUrl = shareUrl
                    )
                )?.build()
            }
        }
    }

    override suspend fun act(context: ActionContext) {
        GrowthDayAPI.query(getCourse(rootSlugId!!))?.let { res ->
            Course(Entity(res.course)).act(context)
        }
    }
}
