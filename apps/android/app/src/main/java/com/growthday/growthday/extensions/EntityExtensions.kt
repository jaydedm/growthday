package com.growthday.growthday.extensions

import android.content.Context
import android.net.Uri
import android.os.Bundle
import androidx.media3.common.MediaItem
import androidx.media3.common.MediaMetadata
import androidx.navigation.NavHostController
import com.amplifyframework.core.model.LazyModelList
import com.amplifyframework.core.model.LoadedModelList
import com.amplifyframework.core.model.LoadedModelReference
import com.amplifyframework.datastore.generated.model.Asset
import com.amplifyframework.datastore.generated.model.AssetType
import com.amplifyframework.datastore.generated.model.Entity
import com.amplifyframework.datastore.generated.model.EntityRelations
import com.amplifyframework.datastore.generated.model.EntityType
import com.amplifyframework.datastore.generated.model.RecentlyPlayed
import com.growthday.growthday.models.mediaPlayer.MediaPlayerViewModel
import com.growthday.growthday.services.api.queries.getEntity
import com.growthday.growthday.views.player.MediaPlayerUIState
import com.growthday.growthday.views.player.PlayerMode

suspend fun Entity.act(context: ActionContext) {
    MediaPlayerUIState.mode.postValue(PlayerMode.PortraitFull)
    MediaPlayerUIState.isVisible.postValue(true)
    when (entityType) {
        EntityType.REPLAY -> {
            getMediaItems()
        }

        EntityType.COURSE_LESSON -> {
            getEntity(
                slugId = rootSlugId,
                withChildren = true
            )?.let { course ->
                (course.children as LoadedModelReference).value?.entities.let { childList ->
                    (childList as LoadedModelList).items.sortedBy { it.order }
                        .flatMap { childEntity ->
                            val lessonMediaItems = childEntity.getMediaItems()
                            lessonMediaItems.subList((this.order - 1), lessonMediaItems.size)
                        }
                }
            }
        }

        EntityType.COURSE -> {
            getEntity(
                slugId = slugId,
                withChildren = true
            )?.let { course ->
                (course.children as LoadedModelReference).value?.entities.let { childList ->
                    (childList as LoadedModelList).items.sortedBy { it.order }
                        .flatMap { childEntity ->
                            childEntity.getMediaItems()

                        }
                }
            }
        }

        else -> emptyList()
    }?.apply {
        if (isNotEmpty()) {
            context.playerModel?.add(this)
        }
    }
}

fun Entity.getImageUrl(): String? {
    return images?.firstOrNull()?.url
}

fun Entity.getShareUrl(): String {
    return when (entityType) {
        EntityType.REPLAY -> "https://app.growthday.com/learn/replays/$slugId"
        EntityType.COURSE_LESSON -> "https://app.growthday.com/learn/courses/$rootSlugId/$slugId"
        EntityType.DAILYFIRE -> "https://app.growthday.com/dailyfire"
        else -> ""
    }
}

/**
 * Creates the list of [MediaItem]s from the [Entity]'s assets
 *
 * For an Entity of type [EntityType.COURSE_CHAPTER], the list of [MediaItem]s will be built from
 * the assets of each Lesson in the Chapter
 *
 * @param recentlyPlayed Optional, when provided, will result in the [RecentlyPlayed.playbackPercentage]
 * being included in the [MediaItem]s [CustomMetadata]
 */
suspend fun Entity.getMediaItems(recentlyPlayed: RecentlyPlayed? = null): List<MediaItem> {
    return when (entityType) {
        EntityType.COURSE_CHAPTER -> {
            (children as LoadedModelReference<EntityRelations>).let { lessonsRef ->
                (lessonsRef.value?.entities as LoadedModelList<Entity>).items.sortedBy { it.order }
                    .flatMap { lesson ->
                        (lesson.assets as LoadedModelList<Asset>).items.mapNotNull { asset ->
                            lesson.prepareMediaItem(asset, recentlyPlayed)
                        }
                    }
            }
        }

        EntityType.COURSE_LESSON, EntityType.REPLAY, EntityType.DAILYFIRE -> {
            fetchAssets().mapNotNull { asset ->
                prepareMediaItem(asset, recentlyPlayed)
            }
        }

        else -> emptyList()
    }
}


/**
 * Fetches assets for the entity if assets is a LazyModelList,
 * otherwise returns assets from the LoadedModelList
 * */
private suspend fun Entity.fetchAssets(): List<Asset> {
    return when (val assetList = assets) {
        is LazyModelList -> {
            val loadedAssets = mutableListOf<Asset>()
            var page = assetList.fetchPage()
            loadedAssets.addAll(page.items)
            while (page.hasNextPage) {
                val nextToken = page.nextToken
                page = assetList.fetchPage(nextToken)
                loadedAssets.addAll(page.items)
            }
            loadedAssets
        }

        is LoadedModelList -> assetList.items
        else -> emptyList()
    }
}

/**
 * Prepares a [MediaItem] from an [Asset], and optionally, [RecentlyPlayed]
 *
 * Builds and Attaches the [MediaMetadata] and [CustomMetadata] to a [MediaItem]
 */
fun Entity.prepareMediaItem(asset: Asset, recentlyPlayed: RecentlyPlayed? = null): MediaItem? {
    val parentId = if (entityType == EntityType.COURSE_LESSON) rootSlugId else null

    val customMetadata = Bundle().apply {
        putString("parentId", parentId)
        putString("entityType", entityType.name)
        putString("videoPlayer", asset.assetType.name)
        putString("shareUrl", getShareUrl())
    }

    recentlyPlayed?.let {
        val progress = when (entityType) {
            EntityType.REPLAY -> {
                it.playbackPercentage
            }

            EntityType.COURSE_LESSON -> {
                it.children?.firstOrNull { child -> child.entityId == slugId }?.playbackPercentage
                    ?: 0.0
            }

            else -> 0.0
        }
        customMetadata.putDouble("playbackPercentage", progress)
    }

    val metadata = MediaMetadata.Builder()
        .setTitle(title)
        .setExtras(customMetadata)
        .setArtworkUri(Uri.parse(images?.firstOrNull()?.url ?: ""))
        .setDescription(description)
        .build()

    val mediaItem = asset.asMediaItem()?.buildUpon()
        ?.setMediaId(slugId)
        ?.setMediaMetadata(metadata)
        ?.build()
    return mediaItem
}

/**
 * Context object to be provided to Entity.act()
 * */
data class ActionContext(
    val playerModel: MediaPlayerViewModel? = null,
    val navController: NavHostController? = null,
    val appContext: Context
)

/**
 * Custom metadata object, created with values from MediaItemMetadata.extras
 * */
data class CustomMetadata(
    val parentId: String?,
    val entityType: EntityType,
    val playbackPercentage: Double,
    val videoPlayer: AssetType,
    val shareUrl: String?
)
