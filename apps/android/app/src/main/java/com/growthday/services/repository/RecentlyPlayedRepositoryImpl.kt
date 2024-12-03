package com.growthday.services.repository

import android.util.Log
import com.amplifyframework.api.ApiException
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
import com.growthday.services.api.mutations.CreateRecentlyPlayedInput
import com.growthday.services.api.mutations.createRecentlyPlayed
import com.growthday.services.api.queries.listUserRecentlyPlayed
import com.growthday.utils.isoTemporalDateTime
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.FlowPreview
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
            val owner = Amplify.Auth.getCurrentUser().userId
            listUserRecentlyPlayed(owner = owner, limit = 20).let {
                _items.value = it
            }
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
                val firstLesson = course.getChildList()
                    .flatMap {
                        when (it.entityType) {
                            EntityType.COURSE_LESSON -> listOf(it)
                            EntityType.COURSE_CHAPTER -> it.getChildList()
                            else -> emptyList()
                        }
                    }
                    .filter { it.entityType == EntityType.COURSE_LESSON }
                    .sortedBy { it.order }
                    .firstOrNull()
                firstLesson?.let {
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
                result = createRecentlyPlayed(input)
            }
        } catch (e: Exception) {
            Log.e("RecentlyPlayedRepository", "Failed to create RecentlyPlayed for Course", e)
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
                result = createRecentlyPlayed(input)
            }
        } catch (e: Exception) {
            Log.e("RecentlyPlayedRepository", "Failed to create RecentlyPlayed for Lesson", e)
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
                result = createRecentlyPlayed(input)
            }
        } catch (e: Exception) {
            Log.e("RecentlyPlayedRepository", "Failed to create RecentlyPlayed for Replay", e)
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
                result = createRecentlyPlayed(input)
            }
        } catch (e: Exception) {
            Log.e(
                "RecentlyPlayedRepository",
                "Failed to create RecentlyPlayed for Featured Video",
                e
            )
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
                result = createRecentlyPlayed(input)
            }
        } catch (e: Exception) {
            Log.e(
                "RecentlyPlayedRepository",
                "Failed to create RecentlyPlayed for Daily Fire",
                e
            )
        }
        return result
    }

    override fun getRecentlyPlayedBy(entityId: String): RecentlyPlayed? {
        return _items.value?.firstOrNull { it.entityId == entityId }
    }

    @OptIn(ExperimentalCoroutinesApi::class, FlowPreview::class)
    private fun startCreateSubscription() {
        onCreate?.cancel()
        onCreate = coroutineScope.launch {
            try {
                val req =
                    (ModelSubscription.onCreate(RecentlyPlayed::class.java) as AppSyncGraphQLRequest).newBuilder()
                        .authorizationType(AuthorizationType.AMAZON_COGNITO_USER_POOLS)
                        .build<RecentlyPlayed>()
                Amplify.API.subscribe(req)
                    .catch {
                        val err = it
                        Log.e("RecentlyPlayedRepository", "onCreate Subscription Error:", err)
                    }
                    .collect {
                        updateLocalRecentlyPlayed(it.data)
                    }
            } catch (notEstablished: ApiException) {
                Log.e(
                    "RecentlyPlayedRepository",
                    "onCreate Subscription not established",
                    notEstablished
                )
            } catch (e: NullPointerException) {
                Log.e("RecentlyPlayedRepository", "NullPointerException", e)
            } catch (e: Exception) {
                Log.e("RecentlyPlayedRepository", "Unknown Exception", e)
            }
        }
    }

    @OptIn(ExperimentalCoroutinesApi::class, FlowPreview::class)
    private fun startUpdateSubscription() {
        onUpdate?.cancel()
        onUpdate = coroutineScope.launch {
            try {
                val req =
                    (ModelSubscription.onUpdate(RecentlyPlayed::class.java) as AppSyncGraphQLRequest).newBuilder()
                        .authorizationType(AuthorizationType.AMAZON_COGNITO_USER_POOLS)
                        .build<RecentlyPlayed>()
                Amplify.API.subscribe(req)
                    .catch {
                        val err = it
                        Log.e("RecentlyPlayedRepository", "onUpdate Subscription Error:", err)
                    }
                    .collect {
                        updateLocalRecentlyPlayed(it.data)
                    }
            } catch (notEstablished: ApiException) {
                Log.e(
                    "RecentlyPlayedRepository",
                    "onUpdate Subscription not established",
                    notEstablished
                )
            } catch (e: NullPointerException) {
                Log.e("RecentlyPlayedRepository", "NullPointerException", e)
            } catch (e: Exception) {
                Log.e("RecentlyPlayedRepository", "Unknown Exception", e)
            }
        }
    }


    private fun updateLocalRecentlyPlayed(newRecentlyPlayed: RecentlyPlayed) {
        _lastUpdatedRecentlyPlayed.value = newRecentlyPlayed
        _items.value.let { recentlyPlayedList ->
            val updatedRecentlyPlayedItems = recentlyPlayedList?.toMutableList() ?: mutableListOf()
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
    }
}
