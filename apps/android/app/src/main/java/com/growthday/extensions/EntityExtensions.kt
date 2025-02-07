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
import com.amplifyframework.datastore.generated.model.CommunityItemEntityInfo
import com.amplifyframework.datastore.generated.model.Entity
import com.amplifyframework.datastore.generated.model.EntityImageType
import com.amplifyframework.datastore.generated.model.EntityRelations
import com.amplifyframework.datastore.generated.model.EntityType
import com.amplifyframework.datastore.generated.model.RecentlyPlayed
import com.growthday.domain.repository.RecentlyPlayedRepository
import com.growthday.enums.Entitlement
import com.growthday.enums.PlayerMode
import com.growthday.models.Challenge
import com.growthday.models.PaywallProviderViewModel
import com.growthday.models.mediaPlayer.MediaPlayerViewModel
import com.growthday.models.state.MediaPlayerUIState
import com.growthday.services.RevenueCatService
import com.growthday.services.api.queries.getEntity
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.datetime.LocalDate

private const val TAG = "EntityExtensions"
private const val TEXT_LESSON_URL = "https://fast.wistia.com/embed/medias/ujef37gur7.m3u8"

suspend fun Entity.act(
    context: ActionContext,
    fetchAdditionalFields: Boolean = true,
    recommendationId: String? = null,
    checkEntitlement: Boolean = true,
) {
    fun proceed() {
        CoroutineScope(Dispatchers.Main).launch {
            prepareContent(
                context = context,
                fetchAdditionalFields = fetchAdditionalFields,
                recommendationId = recommendationId
            )
        }
    }

    RevenueCatService.setAttributes(
        mapOf(
            "content_id" to id
        )
    )

    if (checkEntitlement) {
        requiredEntitlements?.let {
            // Handle ultra paywall
            if (
                requiredEntitlements.contains("06_ULTRA") &&
                !RevenueCatService.hasValidEntitlement(
                    listOf(
                        Entitlement.ULTRA
                    )
                )
            ) {
                context.paywallProvider.showUltraPaywall()
            } else {
                proceed()
            }
        }
    } else {
        proceed()
    }
}

suspend fun Entity.actDailyFire(context: ActionContext) {
    context.playerModel?.stop()
    MediaPlayerUIState.mode.postValue(PlayerMode.FULL)
    MediaPlayerUIState.isVisible.postValue(true)
    this.getMediaItems(
        recommendationId = null
    ).let { items ->
        context.playerModel?.initialize()
        context.playerModel?.add(items)
    }
}

fun Entity.getImageUrl(): String? = images?.firstOrNull()?.url

fun Challenge.getPortraitImageUrl(): String? =
    images?.map { it }?.firstOrNull { it.imageType == EntityImageType.PORTRAIT }?.url

fun Challenge.getImageUrl(): String? = images?.firstOrNull()?.url

fun Entity.getShareUrl(): String {
    return when (entityType) {
        EntityType.REPLAY -> "https://app.growthday.com/learn/replays/$id"
        EntityType.COURSE_LESSON -> "https://app.growthday.com/learn/courses/$rootEntityId/$id"
        EntityType.DAILYFIRE -> "https://app.growthday.com/campaign/daily-fire"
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
suspend fun Entity.getMediaItems(recommendationId: String?): List<MediaItem> {
    return when (entityType) {
        EntityType.COURSE_CHAPTER -> {
            (children as LoadedModelReference<EntityRelations>).let { lessonsRef ->
                (lessonsRef.value?.entities as LoadedModelList<Entity>).items.sortedBy { it.order }
                    .flatMap { lesson ->
                        lesson.getMediaItems(recommendationId)
                    }
            }
        }

        EntityType.COURSE_LESSON, EntityType.REPLAY, EntityType.DAILYFIRE, EntityType.FEATURED_VIDEO, EntityType.GROWTH_REC -> {
            val assets = fetchAssets()

            val textLessons = if (assets.isEmpty() && entityType == EntityType.COURSE_LESSON) {
                listOf(prepareTextLessonMediaItem())
            } else {
                emptyList()
            }

            val videoAssets = assets.filter {
                it.assetType in setOf(
                    AssetType.VIDEO_URL,
                    AssetType.VIMEO_ID,
                    AssetType.WISTIA_ID,
                    AssetType.YOUTUBE_ID
                )
            }

            val audioAssets = assets.filter { it.assetType == AssetType.AUDIO_URL }

            val preferredAssets = videoAssets.ifEmpty { audioAssets }

            return preferredAssets.takeIf { it.isNotEmpty() }
                ?.mapNotNull { prepareMediaItem(it, recommendationId) }
                ?: assets.mapNotNull { prepareMediaItem(it, recommendationId) }.toMutableList()
                    .plus(textLessons)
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
suspend fun Entity.prepareMediaItem(asset: Asset, recommendationId: String?): MediaItem? {
    val parentId = if (entityType == EntityType.COURSE_LESSON) rootEntityId else null

    val resourcesUrl = fetchAssets()
        .filter { it.assetType == AssetType.PDF_URL && Uri.parse(it.locator).isAbsolute }
        .mapNotNull { it.locator }
        .joinToString(", ")

    val customMetadata = Bundle().apply {
        putString("parentId", parentId)
        putString("recommendationId", recommendationId)
        putString("entityType", entityType.name)
        putString("assetType", asset.assetType.name)
        putString("shareUrl", getShareUrl())
        putString("resourceUrls", resourcesUrl)
    }

    val metadata = MediaMetadata.Builder()
        .setTitle(title)
        .setMediaType(asset.mediaType())
        .setArtist(" ") // TODO: Implement custom lockscreen media player notification, for now just hiding this so it doesn't show 'Unknown'
        .setTrackNumber(order ?: 0)
        .setExtras(customMetadata)
        .setArtworkUri(Uri.parse(images?.firstOrNull()?.url.orEmpty()))
        .setDescription(description)
        .build()

    val mediaItem = asset.asMediaItem()?.buildUpon()
        ?.setMediaId(id)
        ?.setMediaMetadata(metadata)
        ?.build()
    return mediaItem
}

fun Entity.prepareTextLessonMediaItem(): MediaItem {
    val customMetadata = Bundle().apply {
        putString("parentId", rootEntityId)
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
        .setMediaId(id)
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

private suspend fun Entity.prepareContent(
    context: ActionContext,
    fetchAdditionalFields: Boolean = true,
    recommendationId: String?,
) {
    context.playerModel?.stop()
    MediaPlayerUIState.mode.postValue(PlayerMode.FULL)
    MediaPlayerUIState.isVisible.postValue(true)

    when (entityType) {
        EntityType.REPLAY -> {
            try {
                context.playerModel?.recordRecentlyPlayed(this)
                getMediaItems(recommendationId)
            } catch (e: Exception) {
                Log.e(TAG, "Error preparing MediaItems for Replay: ${e.message}")
                context.playerModel?.setError()
                emptyList()
            }
        }

        EntityType.GROWTH_REC -> {
            try {
                context.playerModel?.recordRecentlyPlayed(this)
                getMediaItems(recommendationId)
            } catch (e: Exception) {
                Log.e(TAG, "Error preparing MediaItems for Growth Rec: ${e.message}")
                context.playerModel?.setError()
                emptyList()
            }
        }

        EntityType.FEATURED_VIDEO -> {
            try {
                context.playerModel?.recordRecentlyPlayed(this)
                getMediaItems(recommendationId)
            } catch (e: Exception) {
                Log.e(TAG, "Error preparing MediaItems for Featured Video: ${e.message}")
                context.playerModel?.setError()
                emptyList()
            }
        }

        EntityType.COURSE_LESSON -> {
            try {
                var course: Entity? = null

                if (fetchAdditionalFields) {
                    getEntity(rootEntityId, withChildren = true)?.let {
                        course = it
                    }
                }

                course?.let { course ->
                    val recentlyPlayed = context.playerModel?.recordRecentlyPlayed(
                        this,
                        course
                    )
                    course.getChildList().let { childList ->
                        val completedLessonIds = recentlyPlayed?.children
                            ?.filter { it.playbackPercentage >= RecentlyPlayedRepository.COMPLETION_THRESHOLD }
                            ?.map { it.entityId }
                            .orEmpty()

                        val mediaItems = childList.flatMap { childEntity ->
                            childEntity.getMediaItems(recommendationId)
                        }

                        val startIndex =
                            mediaItems.indexOfFirst { it.mediaId == id }.coerceAtLeast(0)

                        if (completedLessonIds.size == mediaItems.size) {
                            mediaItems.subList(startIndex, mediaItems.size)
                        } else {
                            mediaItems.subList(startIndex, mediaItems.size)
                                .filter { it.mediaId !in completedLessonIds || it.mediaId == id }
                        }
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
                var fullCourse: Entity? = this

                if (fetchAdditionalFields) {
                    getEntity(id, withChildren = true)?.let {
                        fullCourse = it
                    }
                }

                fullCourse?.let { course ->
                    course.getChildList().sortedBy { it.order }.let { childList ->

                        val recentlyPlayed = context.playerModel?.recordRecentlyPlayed(course)

                        // Create a map of entityId to RecentlyPlayedChild for quick lookup
                        val recentlyPlayedMap =
                            recentlyPlayed?.children?.associateBy { it.entityId }

                        // Build list of completed lesson ids
                        val completedLessonIds = recentlyPlayed?.children
                            ?.filter { it.playbackPercentage >= RecentlyPlayedRepository.COMPLETION_THRESHOLD }
                            ?.map { it.entityId }
                            .orEmpty()

                        val lessonMediaItems = childList.flatMap { childEntity ->
                            childEntity.getMediaItems(recommendationId)
                        }

                        if (childList.size == completedLessonIds.size) {
                            // Don't filter out completed lessons, otherwise no mediaItems will be loaded into the player
                            lessonMediaItems.sortedByDescending { recentlyPlayedMap?.get(it.mediaId)?.lastPlayedAt }
                        } else {
                            // Filter out completed media items, sort remaining lessons by lastPlayedAt
                            lessonMediaItems
                                .filter { it.mediaId !in completedLessonIds }
                                .sortedByDescending { recentlyPlayedMap?.get(it.mediaId)?.lastPlayedAt }
                        }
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

fun CommunityItemEntityInfo.getThumbImageUrl(): String? =
    images?.map { it }?.firstOrNull { it.imageType == EntityImageType.THUMBNAIL }?.url

/**
 * Context object to be provided to Entity.act()
 * */
data class ActionContext(
    val playerModel: MediaPlayerViewModel? = null,
    val navController: NavHostController? = null,
    val paywallProvider: PaywallProviderViewModel,
    val appContext: Context,
)

/**
 * Custom metadata object, created with values from MediaItemMetadata.extras
 * */
data class CustomMetadata(
    val parentId: String?,
    val recommendationId: String?,
    val entityType: EntityType,
    val assetType: AssetType,
    val shareUrl: String?,
    val liveState: String?,
    val resourceUrls: List<String>?,
)
