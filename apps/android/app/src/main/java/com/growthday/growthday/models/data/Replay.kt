package com.growthday.growthday.models.data

import androidx.media3.common.MediaItem
import com.amplifyframework.datastore.generated.model.EntityImage
import com.amplifyframework.datastore.generated.model.EntityType
import com.amplifyframework.datastore.generated.model.EntityVisibility
import com.growthday.growthday.models.CustomTag
import com.growthday.growthday.services.api.GrowthDayAPI
import com.growthday.growthday.services.api.requests.listEntityAssets

data class Replay(private val entity: Entity) : Entity(), Searchable {
    override val title: String = entity.title
    override val entityType: EntityType = entity.entityType
    override val description: String = entity.description
    override val visibility: EntityVisibility = entity.visibility
    override val slugId: String = entity.slugId
    override val images: List<EntityImage>? = entity.images
    override val imageUrl: String? = entity.imageUrl
    override var mediaItems: List<MediaItem?> = emptyList()
    override var assets = entity.assets

    override suspend fun act(context: ActionContext) {
        if (assets == null) {
            assets = GrowthDayAPI.query(listEntityAssets(slugId))?.assets?.items
        }
        context.player?.apply {
            assets?.map {
                it.asMediaItem()?.buildUpon()?.setMediaMetadata(
                    buildMetadata(this@Replay)
                )?.setTag(
                    CustomTag(
                        videoPlayer = it.videoPlayerType(),
                        shareUrl = shareUrl
                    )
                )?.build()
            }?.apply {
                if (isNotEmpty()) {
                    reset()
                    initialize(
                        context.appContext,
                        this.mapNotNull { it }
                    )
                }
            }
        }
    }
}
