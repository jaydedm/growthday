package com.growthday.growthday.models.extensions

import android.content.Context
import android.net.Uri
import androidx.media3.common.MediaItem
import androidx.media3.common.MediaMetadata
import androidx.navigation.NavHostController
import com.amplifyframework.core.model.LazyModelList
import com.amplifyframework.core.model.LoadedModelList
import com.amplifyframework.core.model.LoadedModelReference
import com.amplifyframework.datastore.generated.model.Asset
import com.amplifyframework.datastore.generated.model.Entity
import com.amplifyframework.datastore.generated.model.EntityImageType
import com.amplifyframework.datastore.generated.model.EntityRelations
import com.amplifyframework.datastore.generated.model.EntityType
import com.growthday.growthday.models.CustomTag
import com.growthday.growthday.models.MediaPlayerModel
import com.growthday.growthday.models.RecentlyPlayedInput
import com.growthday.growthday.services.api.queries.getCourse
import java.time.LocalDateTime
import java.util.Locale

suspend fun Entity.act(context: ActionContext) {
    when (entityType) {
        EntityType.REPLAY -> {
            mediaItems()
        }

        EntityType.COURSE_LESSON -> {
            getCourse(rootSlugId)?.let { course ->
                (course.children as LoadedModelReference).value?.entities.let { childList ->
                    (childList as LoadedModelList).items.sortedBy { it.order }.flatMap { childEntity ->
                        childEntity.mediaItems()
                    }
                }
            }
        }

        EntityType.COURSE -> {
            getCourse(slugId)?.let { course ->
                (course.children as LoadedModelReference).value?.entities.let { childList ->
                    (childList as LoadedModelList).items.sortedBy { it.order }.flatMap { childEntity ->
                        childEntity.mediaItems()
                    }
                }
            }
        }

        else -> emptyList()
    }?.apply {
        if (isNotEmpty()) {
            MediaPlayerModel.reset()
            MediaPlayerModel.initialize(
                context.appContext,
                this
            )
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
        else -> ""
    }
}

private suspend fun Entity.mediaItems(): List<MediaItem> {
    return when (entityType) {
        EntityType.COURSE_CHAPTER -> {
            (children as LoadedModelReference<EntityRelations>).let { childRef ->
                (childRef.value?.entities as LoadedModelList<Entity>).items.sortedBy { it.order }.flatMap { entity ->
                    (entity.assets as LoadedModelList<Asset>).items.mapNotNull { asset ->
                        this.prepareMediaItem(asset)
                    }
                }
            }
        }

        EntityType.COURSE_LESSON, EntityType.REPLAY -> {
            fetchAssets().mapNotNull {
                prepareMediaItem(it)
            }
        }

        else -> emptyList()
    }
}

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

private fun Entity.prepareMediaItem(asset: Asset): MediaItem? {
    return asset.asMediaItem()?.buildUpon()
        ?.setMediaMetadata(buildMediaItemMetadata())
        ?.setTag(
            CustomTag(
                videoPlayer = asset.assetType.name.split("_").first().lowercase(Locale.US),
                shareUrl = getShareUrl(),
                recentlyPlayedInput = RecentlyPlayedInput(
                    slugId,
                    entityType,
                    images?.filter { it.imageType == EntityImageType.BACKGROUND },
                    LocalDateTime.now()
                )
            )
        )
        ?.build()
}

private fun Entity.buildMediaItemMetadata(): MediaMetadata {
    return MediaMetadata.Builder()
        .setTitle(title)
        .setArtworkUri(Uri.parse(images?.firstOrNull()?.url ?: ""))
        .setDescription(description)
        .build()
}

/**
 * Context object to be provided to Entity.act()
 * */
data class ActionContext(
    val player: MediaPlayerModel? = null,
    val navController: NavHostController? = null,
    val appContext: Context
)
