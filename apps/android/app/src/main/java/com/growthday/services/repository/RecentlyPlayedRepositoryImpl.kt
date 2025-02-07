package com.growthday.services.repository

import com.amplifyframework.api.aws.AppSyncGraphQLRequest
import com.amplifyframework.api.aws.AuthorizationType
import com.amplifyframework.api.graphql.model.ModelSubscription
import com.amplifyframework.datastore.generated.model.Entity
import com.amplifyframework.datastore.generated.model.EntityType
import com.amplifyframework.datastore.generated.model.RecentlyPlayed
import com.amplifyframework.datastore.generated.model.RecentlyPlayedChild
import com.amplifyframework.kotlin.core.Amplify
import com.growthday.domain.repository.RecentlyPlayedRepository
import com.growthday.extensions.getChildList
import com.growthday.models.AuthSessionModel
import com.growthday.services.DataDogService
import com.growthday.services.api.GrowthDayAPI
import com.growthday.services.api.requests.CreateRecentlyPlayedInput
import com.growthday.services.api.requests.RecentlyPlayedRequests
import com.growthday.utils.isoTemporalDateTime
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.catch
import kotlinx.coroutines.launch
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class RecentlyPlayedRepositoryImpl @Inject constructor(
) : RecentlyPlayedRepository {
    private val coroutineScope = CoroutineScope(SupervisorJob() + Dispatchers.Main)
    private var onCreate: Job? = null
    private var onUpdate: Job? = null
    private val _lastUpdatedRecentlyPlayed = MutableStateFlow<RecentlyPlayed?>(null)
    private val _items = MutableStateFlow<List<RecentlyPlayed>?>(null)
    override val items: StateFlow<List<RecentlyPlayed>?> = _items
    override val lastUpdatedRecentlyPlayed: StateFlow<RecentlyPlayed?> = _lastUpdatedRecentlyPlayed

    override suspend fun prepare() {
        if (_items.value == null) {
            RecentlyPlayedRequests.listBy().let { _items.value = it }
        }
        startCreateSubscription()
        startUpdateSubscription()
    }

    override suspend fun reset() {
        _items.value = null
        _lastUpdatedRecentlyPlayed.value = null
        onCreate?.cancel()
        onUpdate?.cancel()
    }

    override suspend fun createCourseRecentlyPlayed(course: Entity): RecentlyPlayed? {
        var result: RecentlyPlayed? = null
        try {
            coroutineScope.launch {
                val owner = AuthSessionModel.getUser().userId
                var children: List<RecentlyPlayedChild>? = null
                children = course.getChildList()
                    .flatMap {
                        when (it.entityType) {
                            EntityType.COURSE_LESSON -> listOf(it)
                            EntityType.COURSE_CHAPTER -> it.getChildList()
                            else -> emptyList()
                        }
                    }
                    .filter { it.entityType == EntityType.COURSE_LESSON }
                    .sortedBy { it.order }
                    .map {
                        RecentlyPlayedChild.builder()
                            .lastPlayedAt(isoTemporalDateTime())
                            .playbackPercentage(0.0)
                            .entityId(it.id)
                            .build()
                    }

                val input = CreateRecentlyPlayedInput(
                    images = course.images,
                    children = children,
                    entityType = course.entityType,
                    playbackPercentage = 0.0,
                    entityId = course.id,
                    owner = owner,
                    lastPlayedAt = isoTemporalDateTime(),
                )
                result = RecentlyPlayedRequests.create(input)
            }
        } catch (e: Exception) {
            recordFailedRecentlyPlayedCreationFor(course, e)
        }
        return result
    }

    override suspend fun createLessonRecentlyPlayed(
        course: Entity,
        selectedLesson: Entity
    ): RecentlyPlayed? {
        var result: RecentlyPlayed? = null
        try {
            var children: List<RecentlyPlayedChild>? = null
            coroutineScope.launch {
                val owner = Amplify.Auth.getCurrentUser().userId
                val lesson = course.getChildList()
                    .flatMap { it.getChildList() }
                    .filter { it.entityType == EntityType.COURSE_LESSON }
                    .firstOrNull { it.id == selectedLesson.id }
                lesson?.let {
                    children = listOf(
                        RecentlyPlayedChild.builder()
                            .lastPlayedAt(isoTemporalDateTime())
                            .playbackPercentage(0.0)
                            .entityId(it.id)
                            .build()
                    )
                }
                val input = CreateRecentlyPlayedInput(
                    images = course.images,
                    children = children,
                    entityType = course.entityType,
                    playbackPercentage = 0.0,
                    entityId = course.id,
                    owner = owner,
                    lastPlayedAt = isoTemporalDateTime(),
                )
                result = RecentlyPlayedRequests.create(input)
            }
        } catch (e: Exception) {
            recordFailedRecentlyPlayedCreationFor(selectedLesson, e)
        }
        return result
    }

    override suspend fun createReplayRecentlyPlayed(replay: Entity): RecentlyPlayed? {
        var result: RecentlyPlayed? = null
        try {
            coroutineScope.launch {
                val owner = Amplify.Auth.getCurrentUser().userId
                val input = CreateRecentlyPlayedInput(
                    images = replay.images,
                    entityType = EntityType.REPLAY,
                    entityId = replay.id,
                    owner = owner,
                    lastPlayedAt = isoTemporalDateTime(),
                    playbackPercentage = 0.0
                )
                result = RecentlyPlayedRequests.create(input)
            }
        } catch (e: Exception) {
            recordFailedRecentlyPlayedCreationFor(replay, e)
        }
        return result
    }

    override suspend fun createFeaturedVideoRecentlyPlayed(featuredVideo: Entity): RecentlyPlayed? {
        var result: RecentlyPlayed? = null
        try {
            coroutineScope.launch {
                val owner = Amplify.Auth.getCurrentUser().userId
                val input = CreateRecentlyPlayedInput(
                    images = featuredVideo.images ?: emptyList(),
                    entityType = EntityType.FEATURED_VIDEO,
                    entityId = featuredVideo.id,
                    owner = owner,
                    lastPlayedAt = isoTemporalDateTime(),
                    playbackPercentage = 0.0
                )
                result = RecentlyPlayedRequests.create(input)
            }
        } catch (e: Exception) {
            recordFailedRecentlyPlayedCreationFor(featuredVideo, e)
        }
        return result
    }

    override suspend fun createGrowthRecVideoRecentlyPlayed(featuredVideo: Entity): RecentlyPlayed? {
        var result: RecentlyPlayed? = null
        try {
            coroutineScope.launch {
                val owner = Amplify.Auth.getCurrentUser().userId
                val input = CreateRecentlyPlayedInput(
                    images = featuredVideo.images ?: emptyList(),
                    entityType = EntityType.GROWTH_REC,
                    entityId = featuredVideo.id,
                    owner = owner,
                    lastPlayedAt = isoTemporalDateTime(),
                    playbackPercentage = 0.0
                )
                result = RecentlyPlayedRequests.create(input)
            }
        } catch (e: Exception) {
            recordFailedRecentlyPlayedCreationFor(featuredVideo, e)
        }
        return result
    }

    override suspend fun createDailyFireRecentlyPlayed(dailyFire: Entity): RecentlyPlayed? {
        var result: RecentlyPlayed? = null
        try {
            coroutineScope.launch {
                val owner = Amplify.Auth.getCurrentUser().userId
                val input = CreateRecentlyPlayedInput(
                    images = dailyFire.images ?: emptyList(),
                    entityType = EntityType.FEATURED_VIDEO,
                    entityId = dailyFire.id,
                    owner = owner,
                    lastPlayedAt = isoTemporalDateTime(),
                    playbackPercentage = 0.0
                )
                result = RecentlyPlayedRequests.create(input)
            }
        } catch (e: Exception) {
            recordFailedRecentlyPlayedCreationFor(dailyFire, e)
        }
        return result
    }

    override fun getRecentlyPlayedBy(entityId: String): RecentlyPlayed? {
        return _items.value?.firstOrNull { it.entityId == entityId }
    }

    private fun startCreateSubscription() {
        onCreate?.cancel()
        onCreate = coroutineScope.launch {
            try {
                val req =
                    (ModelSubscription.onCreate(RecentlyPlayed::class.java) as AppSyncGraphQLRequest).newBuilder()
                        .authorizationType(AuthorizationType.AMAZON_COGNITO_USER_POOLS)
                        .build<RecentlyPlayed>()
                GrowthDayAPI.subscribe(req)
                    .catch {
                        DataDogService.logException(
                            message = "RecentlyPlayedRepository - Failed to process Update subscription event",
                            throwable = it
                        )
                    }
                    .collect {
                        updateLocalRecentlyPlayed(it.data)
                    }
            } catch (e: Exception) {
                DataDogService.logException(
                    message = "RecentlyPlayedRepository - Failed to establish onCreate Subscription",
                    throwable = e
                )
            }
        }
    }

    private fun startUpdateSubscription() {
        onUpdate?.cancel()
        onUpdate = coroutineScope.launch {
            try {
                val req =
                    (ModelSubscription.onUpdate(RecentlyPlayed::class.java) as AppSyncGraphQLRequest).newBuilder()
                        .authorizationType(AuthorizationType.AMAZON_COGNITO_USER_POOLS)
                        .build<RecentlyPlayed>()
                GrowthDayAPI.subscribe(req)
                    .catch {
                        DataDogService.logException(
                            message = "RecentlyPlayedRepository - Failed to process Update subscription event",
                            throwable = it
                        )
                    }
                    .collect {
                        updateLocalRecentlyPlayed(it.data)
                    }
            } catch (e: Exception) {
                DataDogService.logException(
                    message = "RecentlyPlayedRepository - Failed to establish onUpdate Subscription",
                    throwable = e
                )
            }
        }
    }


    private fun updateLocalRecentlyPlayed(newRecentlyPlayed: RecentlyPlayed) {
        try {
            _lastUpdatedRecentlyPlayed.value = newRecentlyPlayed
            _items.value.let { recentlyPlayedList ->
                val updatedRecentlyPlayedItems =
                    recentlyPlayedList?.toMutableList() ?: mutableListOf()
                val index = recentlyPlayedList?.indexOfFirst { item ->
                    item.entityId == newRecentlyPlayed.entityId
                } ?: -1
                if (index != -1) {
                    updatedRecentlyPlayedItems[index] = newRecentlyPlayed
                } else {
                    updatedRecentlyPlayedItems.add(newRecentlyPlayed)
                }
                _items.value =
                    (updatedRecentlyPlayedItems.sortedByDescending { it.lastPlayedAt })
            }
        } catch (e: Exception) {
            DataDogService.logException(
                message = "RecentlyPlayedRepository - Failed to update local RecentlyPlayed",
                throwable = e
            )
        }
    }

    private fun recordFailedRecentlyPlayedCreationFor(entity: Entity, e: Exception) {
        DataDogService.logException(
            message = "RecentlyPlayedRepository - Failed to create RecentlyPlayed for ${entity.entityType}",
            throwable = e,
            attributes = mapOf(
                "entityID" to entity.id,
                "title" to entity.title,
                "parentId" to entity.rootEntityId,
            )
        )
    }
}
