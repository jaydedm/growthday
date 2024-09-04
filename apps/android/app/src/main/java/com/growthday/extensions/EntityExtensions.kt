package com.growthday.extensions

import android.content.Context
import android.net.Uri
import android.os.Bundle
import android.util.Log
import androidx.annotation.OptIn
import androidx.media3.common.MediaItem
import androidx.media3.common.MediaMetadata
import androidx.media3.common.MimeTypes
import androidx.media3.common.util.UnstableApi
import androidx.navigation.NavHostController
import com.amplifyframework.core.model.LazyModelList
import com.amplifyframework.core.model.LazyModelReference
import com.amplifyframework.core.model.LoadedModelList
import com.amplifyframework.core.model.LoadedModelReference
import com.amplifyframework.datastore.generated.model.Asset
import com.amplifyframework.datastore.generated.model.AssetType
import com.amplifyframework.datastore.generated.model.Entity
import com.amplifyframework.datastore.generated.model.EntityImageType
import com.amplifyframework.datastore.generated.model.EntityRelations
import com.amplifyframework.datastore.generated.model.EntityType
import com.amplifyframework.datastore.generated.model.RecentlyPlayed
import com.growthday.models.Challenge
import com.growthday.models.RecentlyPlayedModel
import com.growthday.models.mediaPlayer.MediaPlayerViewModel
import com.growthday.services.api.queries.getEntity
import com.growthday.views.player.MediaPlayerUIState
import com.growthday.views.player.PlayerMode
import kotlinx.datetime.LocalDate

private const val TAG = "EntityExtensions"
private const val TEXT_LESSON_URL = "https://fast.wistia.com/embed/medias/ujef37gur7.m3u8"

suspend fun Entity.act(context: ActionContext) {
    context.playerModel?.stop()
    MediaPlayerUIState.mode.postValue(PlayerMode.PortraitFull)
    MediaPlayerUIState.isVisible.postValue(true)
    when (entityType) {
        EntityType.REPLAY -> {
            try {
                val recentlyPlayed: RecentlyPlayed? =
                    RecentlyPlayedModel.getItems().firstOrNull { it.entityId == slugId }
                if (recentlyPlayed == null) {
                    RecentlyPlayedModel.createReplayRecentlyPlayed(this)
                }
                getMediaItems()
            } catch (e: Exception) {
                Log.e(TAG, "Error preparing MediaItems for Replay: ${e.message}")
                context.playerModel?.setError()
                emptyList()
            }
        }

        EntityType.FEATURED_VIDEO -> {
            try {
                val recentlyPlayed: RecentlyPlayed? =
                    RecentlyPlayedModel.getItems().firstOrNull { it.entityId == slugId }
                if (recentlyPlayed == null) {
                    RecentlyPlayedModel.createFeaturedVideoRecentlyPlayed(this)
                }
                getMediaItems()
            } catch (e: Exception) {
                Log.e(TAG, "Error preparing MediaItems for Featured Video: ${e.message}")
                context.playerModel?.setError()
                emptyList()
            }
        }

        EntityType.COURSE_LESSON -> {
            try {
                getEntity(
                    slugId = rootSlugId,
                    withChildren = true
                )?.let { course ->
                    var recentlyPlayed: RecentlyPlayed? =
                        RecentlyPlayedModel.getItems().firstOrNull { it.entityId == course.slugId }

                    course.getChildList().let { childList ->
                        if (recentlyPlayed == null) {
                            recentlyPlayed =
                                RecentlyPlayedModel.createLessonRecentlyPlayed(course, this)
                        }

                        val completedLessonIds = recentlyPlayed?.children
                            ?.filter { it.playbackPercentage >= RecentlyPlayedModel.COMPLETION_THRESHOLD }
                            ?.map { it.entityId }
                            .orEmpty()

                        val mediaItems = childList.flatMap { childEntity ->
                            childEntity.getMediaItems()
                        }

                        val startIndex =
                            mediaItems.indexOfFirst { it.mediaId == slugId }.coerceAtLeast(0)
                        mediaItems.subList(startIndex, mediaItems.size)
                            .filter { it.mediaId !in completedLessonIds || it.mediaId == slugId }
                    }
                }
            } catch (e: Exception) {
                Log.e(TAG, "Error preparing MediaItems for Course Lesson: ${e.message}")
                context.playerModel?.setError()
                emptyList()
            }
        }

        EntityType.COURSE -> {
            try {
                getEntity(
                    slugId = slugId,
                    withChildren = true
                )?.let { course ->
                    var recentlyPlayed: RecentlyPlayed? =
                        RecentlyPlayedModel.getItems().firstOrNull { it.entityId == slugId }
                    course.getChildList().sortedBy { it.order }.let { childList ->
                        if (recentlyPlayed == null) {
                            recentlyPlayed = RecentlyPlayedModel.createCourseRecentlyPlayed(course)
                        }

                        // Create a map of entityId to RecentlyPlayedChild for quick lookup
                        val recentlyPlayedMap =
                            recentlyPlayed?.children?.associateBy { it.entityId }

                        // Build list of completed lesson ids
                        val completedLessonIds = recentlyPlayed?.children
                            ?.filter { it.playbackPercentage >= RecentlyPlayedModel.COMPLETION_THRESHOLD }
                            ?.map { it.entityId }
                            .orEmpty()

                        // Filter out completed media items, sort remaining lessons by lastPlayedAt
                        childList.flatMap { childEntity ->
                            childEntity.getMediaItems()
                        }
                            .filter { it.mediaId !in completedLessonIds }
                            .sortedByDescending { recentlyPlayedMap?.get(it.mediaId)?.lastPlayedAt }
                    }
                }
            } catch (e: Exception) {
                Log.e(TAG, "Error preparing MediaItems for Course: ${e.message}")
                context.playerModel?.setError()
                emptyList()
            }
        }

        else -> emptyList()
    }?.apply {
        if (isNotEmpty()) {
            context.playerModel?.initialize()
            context.playerModel?.add(this)
        } else {
            context.playerModel?.setError()
        }
    }
}

fun Entity.getImageUrl(): String? = images?.firstOrNull()?.url

fun Challenge.getPortraitImageUrl(): String? =
    images?.map { it }?.firstOrNull { it.imageType == EntityImageType.PORTRAIT }?.url

fun Challenge.getImageUrl(): String? = images?.firstOrNull()?.url

fun Entity.getShareUrl(): String {
    return when (entityType) {
        EntityType.REPLAY -> "https://app.growthday.com/learn/replays/$slugId"
        EntityType.COURSE_LESSON -> "https://app.growthday.com/learn/courses/$rootSlugId/$slugId"
        EntityType.DAILYFIRE -> "https://app.growthday.com/dailyfire"
        EntityType.FEATURED_VIDEO -> {
            try {
                // This gives us a string like "YYYY-MM-DD"
                val dateString = publishAt.format()

                val localDate = LocalDate.parse(dateString)

                // This gives us a string like "DDMMYY"
                val formattedDate = buildString {
                    append(localDate.dayOfMonth.toString().padStart(2, '0'))
                    append(localDate.monthNumber.toString().padStart(2, '0'))
                    append((localDate.year % 100).toString().padStart(2, '0'))
                }
                "https://app.growthday.com/featured?dt=$formattedDate"
            } catch (e: Exception) {
                println("Error formatting date: ${e.message}")
                ""
            }
        }

        else -> ""
    }
}

/**
 * Creates the list of [MediaItem]s from the [Entity]'s assets
 *
 * For an Entity of type [EntityType.COURSE_CHAPTER], the list of [MediaItem]s will be built from
 * the assets of each Lesson in the Chapter
 */
@OptIn(UnstableApi::class)
suspend fun Entity.getMediaItems(): List<MediaItem> {
    return when (entityType) {
        EntityType.COURSE_CHAPTER -> {
            (children as LoadedModelReference<EntityRelations>).let { lessonsRef ->
                (lessonsRef.value?.entities as LoadedModelList<Entity>).items.sortedBy { it.order }
                    .flatMap { lesson ->
                        lesson.getMediaItems()
                    }
            }
        }

        EntityType.COURSE_LESSON, EntityType.REPLAY, EntityType.DAILYFIRE, EntityType.FEATURED_VIDEO -> {
            val assets = fetchAssets()

            val textLessons = if (assets.isEmpty() && entityType == EntityType.COURSE_LESSON) {
                listOf(prepareTextLessonMediaItem())
            } else {
                emptyList()
            }

            val videoAssetTypes = setOf(
                AssetType.VIDEO_URL,
                AssetType.VIMEO_ID,
                AssetType.WISTIA_ID,
                AssetType.YOUTUBE_ID
            )

            return assets.filter { it.assetType in videoAssetTypes }
                .takeIf { it.isNotEmpty() }
                ?.mapNotNull { prepareMediaItem(it) }
                ?: assets.mapNotNull { prepareMediaItem(it) }.toMutableList().plus(textLessons)
                    .sortedBy { it.mediaMetadata.trackNumber }
        }

        else -> emptyList()
    }
}


/**
 * Fetches assets for the entity if assets is a LazyModelList,
 * otherwise returns assets from the LoadedModelList
 * */
suspend fun Entity.fetchAssets(): List<Asset> {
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
fun Entity.prepareMediaItem(asset: Asset): MediaItem? {
    val parentId = if (entityType == EntityType.COURSE_LESSON) rootSlugId else null

    val customMetadata = Bundle().apply {
        putString("parentId", parentId)
        putString("entityType", entityType.name)
        putString("assetType", asset.assetType.name)
        putString("shareUrl", getShareUrl())
    }

    val metadata = MediaMetadata.Builder()
        .setTitle(title)
        .setArtist(" ") // TODO: Implement custom lockscreen media player notification, for now just hiding this so it doesn't show 'Unknown'
        .setTrackNumber(order ?: 0)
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

fun Entity.prepareTextLessonMediaItem(): MediaItem {
    val customMetadata = Bundle().apply {
        putString("parentId", rootSlugId)
        putString("entityType", entityType.name)
        putString("shareUrl", getShareUrl())
    }

    val metadata = MediaMetadata.Builder()
        .setTitle(title)
        .setMediaType(MediaMetadata.MEDIA_TYPE_MIXED)
        .setArtist(" ") // TODO: Implement custom lockscreen media player notification, for now just hiding this so it doesn't show 'Unknown'
        .setTrackNumber(order ?: 0)
        .setExtras(customMetadata)
        .setArtworkUri(Uri.parse(images?.firstOrNull()?.url.orEmpty()))
        .setDescription(description)
        .build()

    val mediaItem = MediaItem.Builder()
        .setUri(Uri.parse(TEXT_LESSON_URL))
        .setMimeType(MimeTypes.APPLICATION_M3U8)
        .setMediaId(slugId)
        .setMediaMetadata(metadata)
        .build()
    return mediaItem
}

/**
 * [Entity.getChildList] either fetches the children (in the event they are not yet loaded, ie, [LazyModelReference],
 * or returns loaded children from the [LoadedModelReference]
 *
 * @return A list of child entities, sorted by their `order` property if applicable; empty list otherwise
 */
suspend fun Entity.getChildList(): List<Entity> {
    val childList = children?.let {
        when (it) {
            is LazyModelReference -> {
                it.fetchModel()?.entities
            }

            is LoadedModelReference -> {
                it.value?.entities
            }
        }
    }
    return when (childList) {
        is LazyModelList -> {
            val loadedChildren = mutableListOf<Entity>()
            var page = childList.fetchPage()
            loadedChildren.addAll(page.items)
            while (page.hasNextPage) {
                val nextToken = page.nextToken
                page = childList.fetchPage(nextToken)
                loadedChildren.addAll(page.items)
            }
            loadedChildren.sortedBy { it.order }
        }

        is LoadedModelList -> childList.items.sortedBy { it.order }
        else -> emptyList()
    }
}

/**
 * Context object to be provided to Entity.act()
 * */
data class ActionContext(
    val playerModel: MediaPlayerViewModel? = null,
    val navController: NavHostController? = null,
    val appContext: Context,
)

/**
 * Custom metadata object, created with values from MediaItemMetadata.extras
 * */
data class CustomMetadata(
    val parentId: String?,
    val entityType: EntityType,
    val assetType: AssetType,
    val shareUrl: String?,
)
