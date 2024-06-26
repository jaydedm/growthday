package com.growthday.growthday.models.mediaPlayer

import androidx.lifecycle.LiveData
import androidx.lifecycle.MutableLiveData
import androidx.media3.common.MediaItem
import androidx.media3.common.Player
import androidx.media3.common.Tracks
import com.amplifyframework.core.model.temporal.Temporal
import com.amplifyframework.datastore.generated.model.EntityType
import com.amplifyframework.datastore.generated.model.RecentlyPlayed
import com.amplifyframework.datastore.generated.model.RecentlyPlayedChild
import com.growthday.growthday.extensions.getCurrentMediaItems
import com.growthday.growthday.extensions.getCustomMetadata
import com.growthday.growthday.models.AuthSessionModel
import com.growthday.growthday.services.api.mutations.CreateRecentlyPlayedInput
import com.growthday.growthday.services.api.mutations.UpdateRecentlyPlayedInput
import com.growthday.growthday.services.api.mutations.createRecentlyPlayed
import com.growthday.growthday.services.api.mutations.updateRecentlyPlayed
import com.growthday.growthday.services.api.queries.getEntity
import com.growthday.growthday.services.api.queries.listRecentlyPlayedByEntityId
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import java.time.ZoneId
import java.time.ZonedDateTime
import java.time.format.DateTimeFormatter



/**
 * [MediaPlayerProgressListener] is responsible for creating and updating RecentlyPlayed entries
 * */
class MediaPlayerProgressListener(private val player: Player) : Player.Listener {
    private var recordRecentlyPlayedJob: Job? = null
    private var currentMediaItem: MediaItem? = null
    private var currentMediaItems: List<MediaItem?> = emptyList()
    private var isPlaying = false
    companion object {
        const val LESSON_COMPLETION_THRESHOLD = 95.0
        private val _recentlyPlayed = MutableLiveData<RecentlyPlayed?>(null)
        val recentlyPlayed: LiveData<RecentlyPlayed?> = _recentlyPlayed
    }

    /***
     * Called when the playback state changes.
     * Does nothing when state changes to [Player.STATE_READY]
     * In all other cases, cancels the [recordRecentlyPlayedJob]
     */
    override fun onPlaybackStateChanged(playbackState: Int) {
        super.onPlaybackStateChanged(playbackState)
        when (playbackState) {
            Player.STATE_READY -> {}
            else -> {
                isPlaying = false
                recordRecentlyPlayedJob?.cancel()
                recordRecentlyPlayedJob = null
            }
        }
    }

    /**
     * When user seeks to a new position, we update the local recentlyPlayed state
     * with the new playbackPercentage
     *
     * @see [Player.Listener.onPositionDiscontinuity]
     */
    override fun onPositionDiscontinuity(
        oldPosition: Player.PositionInfo,
        newPosition: Player.PositionInfo,
        reason: Int
    ) {
        super.onPositionDiscontinuity(oldPosition, newPosition, reason)
        if (reason == Player.DISCONTINUITY_REASON_SEEK && isPlaying && oldPosition.mediaItemIndex == newPosition.mediaItemIndex) {
            recentlyPlayed.value?.let {
                if (it.children.isEmpty()) {
                    _recentlyPlayed.postValue(
                        it.copyOfBuilder()
                            .playbackPercentage(getCurrentPlaybackPercentage())
                            .build()
                    )
                } else {
                    val updatedLessons = updateRecentlyPlayedCourseLessons(it.children)
                    _recentlyPlayed.postValue(
                        it.copyOfBuilder()
                            .children(updatedLessons)
                            .playbackPercentage(computeCourseProgress(updatedLessons))
                            .build()
                    )
                }
            }
        }
    }

    /**
     * Called when the currentMediaItem changes, resets internal state during the transition
     */
    override fun onMediaItemTransition(mediaItem: MediaItem?, reason: Int) {
        super.onMediaItemTransition(mediaItem, reason)
        currentMediaItem = mediaItem
    }

    /**
     * @see [Player.Listener.onIsPlayingChanged]
     * If [isPlaying], starts a new [recordRecentlyPlayedJob] if it doesn't exist
     * Otherwise, cancels the current [recordRecentlyPlayedJob]
     */
    override fun onIsPlayingChanged(isPlaying: Boolean) {
        super.onIsPlayingChanged(isPlaying)
        this.isPlaying = isPlaying
        if (isPlaying) {
            recordRecentlyPlayedJob.let {
                if (it == null) {
                    recordRecentlyPlayedJob = startRecordingJob()
                }
            }
        } else {
            recordRecentlyPlayedJob?.cancel()
            recordRecentlyPlayedJob = null
        }
    }

    /**
     * @see [Player.Listener.onTracksChanged]
     * If a mediaItem has previous playback progress, resume from that position
     * */
    override fun onTracksChanged(tracks: Tracks) {
        super.onTracksChanged(tracks)
        if (tracks.isEmpty) return
        currentMediaItems = player.getCurrentMediaItems()
        player.apply { // TODO: Should this seek be done in playback status listener?
            currentMediaItem?.getCustomMetadata()?.playbackPercentage?.let {
                if (it > 0.0) {
                    val playbackPercentage = it / 100
                    val targetPosition = duration.coerceAtLeast(0L) * playbackPercentage
                    seekTo(targetPosition.toLong())
                }
            }
        }
    }

    /**
     * Starts a new [recordRecentlyPlayedJob]
     * */
    private fun startRecordingJob(): Job {
        return CoroutineScope(Dispatchers.Main).launch {
            while (isPlaying) {
                recordRecentlyPlayed()
                delay(15000)
            }
        }
    }

    /**
     * Records the current media item's playback progress
     */
    private suspend fun recordRecentlyPlayed() {
        currentMediaItem?.getCustomMetadata()?.let { meta ->
            when (meta.entityType) {
                EntityType.REPLAY -> recordRecentlyPlayedReplay()
                EntityType.COURSE_LESSON -> recordRecentlyPlayedCourse()
                else -> {}
            }
        }
    }


    /***
     * Records RecentlyPlayed for a course
     * If the entityId of the [RecentlyPlayed] stored in internal state doesn't match the current mediaItem's parentId,
     * attempt to fetch the correct [RecentlyPlayed] via [listRecentlyPlayedByEntityId]
     *
     * If the result from [listRecentlyPlayedByEntityId] is empty, create a new [RecentlyPlayed] for the course
     * Otherwise, update the existing [RecentlyPlayed]
     */
    private suspend fun recordRecentlyPlayedCourse() {
        currentMediaItem?.apply {
            getCustomMetadata()?.parentId?.let {
                if (recentlyPlayed.value?.entityId != it) {
                    listRecentlyPlayedByEntityId(it)?.firstOrNull()?.let { existingRecentlyPlayed ->
                        _recentlyPlayed.value = existingRecentlyPlayed
                        updateCoursePlaybackProgress()
                    } ?: createRecentlyPlayedCourse(courseId = it, lessonId = mediaId)
                } else {
                    updateCoursePlaybackProgress()
                }
            }
        }
    }

    /**
     * Records RecentlyPlayed for a replay
     *
     * If the entityId of the [RecentlyPlayed] stored in internal state doesn't match the current mediaItem's mediaId,
     * attempt to fetch the correct [RecentlyPlayed] via [listRecentlyPlayedByEntityId]
     *
     * If the result from [listRecentlyPlayedByEntityId] is empty, create a new [RecentlyPlayed] for the replay
     * Otherwise, update the existing [RecentlyPlayed]
     */
    private suspend fun recordRecentlyPlayedReplay() {
        currentMediaItem?.apply {
            if (recentlyPlayed.value?.entityId != mediaId) {
                listRecentlyPlayedByEntityId(mediaId)?.firstOrNull()?.let {
                    _recentlyPlayed.value = it
                    updateReplayPlaybackProgress()
                } ?: createRecentlyPlayedReplay(replayId = mediaId)
            } else {
                updateReplayPlaybackProgress()
            }
        }
    }

    /**
     * Creates a new [RecentlyPlayed] for a course
     *
     * Fetches the Course entity and its children via [getEntity]
     * Builds the [RecentlyPlayed] object and calls [createRecentlyPlayed]
     * Stores the new [RecentlyPlayed] in internal state
     *
     * @param courseId The id of the Course entity
     * @param lessonId The id of the current mediaItem
     */
    private suspend fun createRecentlyPlayedCourse(courseId: String, lessonId: String) {
        getEntity(courseId, true)?.let { course ->

            val userId = AuthSessionModel.getUser().userId
            val lastPlayedAt = computeLastPlayedAt()

            // TODO: Do we really need to include all (unplayed) children here?
            val recentlyPlayedChildren = listOf(RecentlyPlayedChild.builder()
                .lastPlayedAt(lastPlayedAt)
                .playbackPercentage(getCurrentPlaybackPercentage())
                .entityId(lessonId)
                .build())

            val input = CreateRecentlyPlayedInput(
                images = course.images,
                children = recentlyPlayedChildren,
                entityType = EntityType.COURSE,
                entityId = course.slugId,
                owner = "$userId::$userId",
                lastPlayedAt = lastPlayedAt,
                playbackPercentage = 0.0
            )
            createRecentlyPlayed(input)?.let {
                _recentlyPlayed.postValue(it)
            }
        }
    }

    /**
     * Creates a new [RecentlyPlayed] for a replay
     *
     * Fetches the Replay entity via [getEntity]
     * Builds the [RecentlyPlayed] object and calls [createRecentlyPlayed]
     * Stores the new [RecentlyPlayed] in internal state
     *
     * @param replayId The id of the Replay entity
     */
    private suspend fun createRecentlyPlayedReplay(replayId: String) {
        getEntity(replayId)?.let { replay ->
            val userId = AuthSessionModel.getUser().userId
            val input = CreateRecentlyPlayedInput(
                images = replay.images,
                entityType = EntityType.REPLAY,
                entityId = replay.slugId,
                owner = "$userId::$userId",
                lastPlayedAt = computeLastPlayedAt(),
                playbackPercentage = getCurrentPlaybackPercentage()
            )
            createRecentlyPlayed(input)?.let {
                _recentlyPlayed.postValue(it)
            }
        }
    }

    /**
     * Updates an existing [RecentlyPlayed] for a Replay
     *
     * Builds the [RecentlyPlayed] object and calls [updateRecentlyPlayed]
     * Stores the updated [RecentlyPlayed] in internal state
     */
    private suspend fun updateReplayPlaybackProgress() {
        recentlyPlayed.value?.let {
            val input = UpdateRecentlyPlayedInput(
                images = it.images,
                entityType = it.entityType,
                entityId = it.entityId,
                lastPlayedAt = computeLastPlayedAt(),
                playbackPercentage = getCurrentPlaybackPercentage(),
                id = it.id
            )
            updateRecentlyPlayed(it, input)?.let { updatedRecentlyPlayed ->
                _recentlyPlayed.postValue(updatedRecentlyPlayed)
            }
        }

    }

    /**
     *  Updates an existing [RecentlyPlayed] for a Course
     *
     *  Builds the [RecentlyPlayed] object and calls [updateRecentlyPlayed]
     *  Stores the updated [RecentlyPlayed] in internal state
     */
    private suspend fun updateCoursePlaybackProgress() {
        recentlyPlayed.value?.let {
            val lastPlayedAt = computeLastPlayedAt()
            val updatedLessons = updateRecentlyPlayedCourseLessons(it.children).toMutableList()

            // Check if the currentMediaItem needs to be added as a new lesson
            if (currentMediaItem != null && it.children.none { lesson -> lesson.entityId == currentMediaItem?.mediaId }) {
                updatedLessons.add(
                    RecentlyPlayedChild.builder()
                        .lastPlayedAt(lastPlayedAt)
                        .playbackPercentage(getCurrentPlaybackPercentage())
                        .entityId(currentMediaItem?.mediaId)
                        .build()
                )
            }

            val courseProgress = computeCourseProgress(updatedLessons)

            val input = UpdateRecentlyPlayedInput(
                children = updatedLessons,
                images = it.images,
                entityType = it.entityType,
                entityId = it.entityId,
                lastPlayedAt = lastPlayedAt,
                playbackPercentage = courseProgress,
                id = it.id
            )
            updateRecentlyPlayed(it, input)?.let { updatedRecentlyPlayed ->
                _recentlyPlayed.postValue(updatedRecentlyPlayed)
            }
        }
    }

    /**
     *  [updateRecentlyPlayedCourseLessons] is a utility function that updates the [RecentlyPlayedChild]
     *  for the currentMediaItem.
     *
     *  It will update the playbackPercentage and lastPlayedAt fields of the existing lesson
     *
     *  @param lessons A list of [RecentlyPlayedChild]
     *  @return A list of [RecentlyPlayedChild] with the updated lesson
     */
    private fun updateRecentlyPlayedCourseLessons(lessons: List<RecentlyPlayedChild>): List<RecentlyPlayedChild> {
        return lessons.map { recentLesson ->
            if (recentLesson.entityId == currentMediaItem?.mediaId) {
                // Update the existing lesson
                recentLesson.copyOfBuilder()
                    .lastPlayedAt(computeLastPlayedAt())
                    .playbackPercentage(getCurrentPlaybackPercentage())
                    .build()
            } else {
                // Return the lesson unchanged
                recentLesson
            }
        }
    }

    /**
     * Computes the progress of a course based on the number of completed lessons
     */
    private fun computeCourseProgress(lessons: List<RecentlyPlayedChild?>): Double {
        if (lessons.isNotEmpty()) {
            val numCompletedLessons = lessons.filterNotNull().filter {
                it.playbackPercentage == 100.0
            }
            val progress = (numCompletedLessons.size.toDouble() / lessons.size.toDouble()) * 100
            return progress
        }
        return 0.0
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

    /**
     * Computes the current playback percentage of a mediaItem
     */
    private fun getCurrentPlaybackPercentage(): Double {
        val percentage = (player.currentPosition.toDouble() / player.duration.toDouble()) * 100
        return String.format("%.1f", percentage).toDouble()
    }
}

