package com.growthday.models

import android.util.Log
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.amplifyframework.api.ApiException
import com.amplifyframework.api.aws.AppSyncGraphQLRequest
import com.amplifyframework.api.aws.AuthorizationType
import com.amplifyframework.api.graphql.model.ModelSubscription
import com.amplifyframework.core.model.temporal.Temporal
import com.amplifyframework.datastore.generated.model.Entity
import com.amplifyframework.datastore.generated.model.EntityType
import com.amplifyframework.datastore.generated.model.RecentlyPlayed
import com.amplifyframework.datastore.generated.model.RecentlyPlayedChild
import com.amplifyframework.kotlin.core.Amplify
import com.growthday.extensions.getChildList
import com.growthday.services.api.GrowthDayAPI
import com.growthday.services.api.mutations.CreateRecentlyPlayedInput
import com.growthday.services.api.mutations.createRecentlyPlayed
import com.growthday.services.api.queries.listUserRecentlyPlayed
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.FlowPreview
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.catch
import kotlinx.coroutines.launch
import java.time.ZoneId
import java.time.ZonedDateTime
import java.time.format.DateTimeFormatter

class RecentlyPlayedModel : ViewModel() {
    private val _recentlyPlayed = MutableStateFlow<List<RecentlyPlayed>>(emptyList())
    val recentlyPlayed: StateFlow<List<RecentlyPlayed>> = _recentlyPlayed

    companion object {
        private const val TAG = "RecentlyPlayedModel"
        const val COMPLETION_THRESHOLD = 95.0
        private var instance: RecentlyPlayedModel? = null

        private fun registerInstance(instance: RecentlyPlayedModel) {
            this.instance = instance
        }

        fun getItems(): List<RecentlyPlayed> {
            return this.instance?.recentlyPlayed?.value ?: emptyList()
        }

        fun createCourseRecentlyPlayed(entity: Entity): RecentlyPlayed? {
            return this.instance?.createCourseRecentlyPlayed(entity)
        }

        fun createLessonRecentlyPlayed(course: Entity, selectedLesson: Entity): RecentlyPlayed? {
            return this.instance?.createLessonRecentlyPlayed(course, selectedLesson)
        }

        fun createReplayRecentlyPlayed(entity: Entity): RecentlyPlayed? {
            return this.instance?.createReplayRecentlyPlayed(entity)
        }

        fun createFeaturedVideoRecentlyPlayed(entity: Entity): RecentlyPlayed? {
            return this.instance?.createFeaturedVideoRecentlyPlayed(entity)
        }

        /**
         * Computes the last played at time for a [RecentlyPlayed]
         */
        fun computeLastPlayedAt(): Temporal.DateTime {
            val zonedDateTime = ZonedDateTime.now().withZoneSameInstant(ZoneId.of("UTC"))
            val formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd'T'HH:mm:ss.SSSX")
            val formattedDateTime = zonedDateTime.format(formatter)
            return Temporal.DateTime(formattedDateTime)
        }
    }

    private fun createCourseRecentlyPlayed(course: Entity): RecentlyPlayed? {

        var result: RecentlyPlayed? = null
        try {
            viewModelScope.launch {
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
                            .lastPlayedAt(computeLastPlayedAt())
                            .playbackPercentage(0.0)
                            .entityId(it.slugId)
                            .build()
                    )
                }
                val input = CreateRecentlyPlayedInput(
                    images = course.images,
                    children = children,
                    entityType = course.entityType,
                    playbackPercentage = 0.0,
                    entityId = course.slugId,
                    owner = "$owner::$owner",
                    lastPlayedAt = computeLastPlayedAt(),
                )
                result = createRecentlyPlayed(input)
            }
        } catch (e: Exception) {
            Log.e(TAG, "Unknown Exception", e)
        }
        return result
    }

    fun createLessonRecentlyPlayed(course: Entity, selectedLesson: Entity): RecentlyPlayed? {
        var result: RecentlyPlayed? = null
        try {
            var children: List<RecentlyPlayedChild>? = null
            viewModelScope.launch {
                val owner = AuthSessionModel.getUser().userId
                val lesson = course.getChildList()
                    .flatMap { it.getChildList() }
                    .filter { it.entityType == EntityType.COURSE_LESSON }
                    .firstOrNull { it.slugId == selectedLesson.slugId }
                lesson?.let {
                    children = listOf(
                        RecentlyPlayedChild.builder()
                            .lastPlayedAt(computeLastPlayedAt())
                            .playbackPercentage(0.0)
                            .entityId(it.slugId)
                            .build()
                    )
                }
                val input = CreateRecentlyPlayedInput(
                    images = course.images,
                    children = children,
                    entityType = course.entityType,
                    playbackPercentage = 0.0,
                    entityId = course.slugId,
                    owner = "$owner::$owner",
                    lastPlayedAt = computeLastPlayedAt(),
                )
                result = createRecentlyPlayed(input)
            }
        } catch (e: Exception) {
            Log.e(TAG, "Unknown Exception", e)
        }
        return result
    }

    fun createReplayRecentlyPlayed(replay: Entity): RecentlyPlayed? {
        var result: RecentlyPlayed? = null
        try {
            viewModelScope.launch {
                val owner = AuthSessionModel.getUser().userId
                val input = CreateRecentlyPlayedInput(
                    images = replay.images,
                    entityType = EntityType.REPLAY,
                    entityId = replay.slugId,
                    owner = "$owner::$owner",
                    lastPlayedAt =  computeLastPlayedAt(),
                    playbackPercentage = 0.0
                )
                result = createRecentlyPlayed(input)
            }
        } catch (e: Exception) {
            Log.e(TAG, "Unknown Exception", e)
        }
        return result
    }

    fun createFeaturedVideoRecentlyPlayed(featuredVideo: Entity): RecentlyPlayed? {
        var result: RecentlyPlayed? = null
        try {
            viewModelScope.launch {
                val owner = AuthSessionModel.getUser().userId
                val input = CreateRecentlyPlayedInput(
                    images = featuredVideo.images ?: emptyList(),
                    entityType = EntityType.FEATURED_VIDEO,
                    entityId = featuredVideo.slugId,
                    owner = "$owner::$owner",
                    lastPlayedAt =  computeLastPlayedAt(),
                    playbackPercentage = 0.0
                )
                result = createRecentlyPlayed(input)
            }
        } catch (e: Exception) {
            Log.e(TAG, "Unknown Exception", e)
        }

        return result
    }

    @OptIn(ExperimentalCoroutinesApi::class, FlowPreview::class)
    private val onCreate = viewModelScope.launch {
        try {
            val req =
                (ModelSubscription.onCreate(RecentlyPlayed::class.java) as AppSyncGraphQLRequest).newBuilder()
                    .authorizationType(AuthorizationType.AMAZON_COGNITO_USER_POOLS)
                    .build<RecentlyPlayed>()
            Amplify.API.subscribe(req)
                .catch {
                    val err = it
                    Log.e(TAG, "onCreate Subscription Error:", err)
                }
                .collect {
                    updateLocalRecentlyPlayed(it.data)
                }
        } catch (notEstablished: ApiException) {
            Log.e(TAG, "onCreate Subscription not established", notEstablished)
        } catch (e: NullPointerException) {
            Log.e(TAG, "NullPointerException", e)
        } catch (e: Exception) {
            Log.e(TAG, "Unknown Exception", e)
        }
    }

    @OptIn(ExperimentalCoroutinesApi::class, FlowPreview::class)
    private val onUpdate = viewModelScope.launch {
        try {
            val req =
                (ModelSubscription.onUpdate(RecentlyPlayed::class.java) as AppSyncGraphQLRequest).newBuilder()
                    .authorizationType(AuthorizationType.AMAZON_COGNITO_USER_POOLS)
                    .build<RecentlyPlayed>()
            Amplify.API.subscribe(req)
                .catch {
                    val err = it
                    Log.e(TAG, "onUpdate Subscription Error:", err)
                }
                .collect {
                    it.data?.let { data ->
                        updateLocalRecentlyPlayed(data)
                    }
                }
        } catch (notEstablished: ApiException) {
            Log.e(TAG, "onUpdate Subscription not established", notEstablished)
        } catch (e: NullPointerException) {
            Log.e(TAG, "NullPointerException", e)
        } catch (e: Exception) {
            Log.e(TAG, "Unknown Exception", e)
        }

    }

    private fun updateLocalRecentlyPlayed(newRecentlyPlayed: RecentlyPlayed) {
        recentlyPlayed.value.let { recentlyPlayedList ->
            val updatedRecentlyPlayedItems = recentlyPlayedList.toMutableList()
            val index = recentlyPlayedList.indexOfFirst { item ->
                item.entityId == newRecentlyPlayed.entityId
            }
            if (index != -1) {
                updatedRecentlyPlayedItems[index] = newRecentlyPlayed
            } else {
                updatedRecentlyPlayedItems.add(newRecentlyPlayed)
            }
            _recentlyPlayed.value =
                (updatedRecentlyPlayedItems.sortedByDescending { it.lastPlayedAt })
        }
    }

    init {
        viewModelScope.launch {
            val owner = AuthSessionModel.getUser().userId
            listUserRecentlyPlayed(owner = "$owner::$owner", limit = 20).let {
                _recentlyPlayed.value = it
            }
        }
        registerInstance(this)
        onCreate.start()
        onUpdate.start()
    }

    override fun onCleared() {
        super.onCleared()
        onCreate.cancel()
        onUpdate.cancel()
    }

    /**
     * Computes the last played at time for a [RecentlyPlayed]
     */
    private fun computeLastPlayedAt(): Temporal.DateTime {
        val zonedDateTime = ZonedDateTime.now().withZoneSameInstant(ZoneId.of("UTC"))
        val formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd'T'HH:mm:ss.SSSX")
        val formattedDateTime = zonedDateTime.format(formatter)
        return Temporal.DateTime(formattedDateTime)
    }
}
