package com.growthday.models.mediaPlayer

import android.util.Log
import androidx.annotation.OptIn
import androidx.media3.cast.CastPlayer
import androidx.media3.common.Player
import androidx.media3.common.Tracks
import androidx.media3.common.util.UnstableApi
import androidx.media3.exoplayer.ExoPlayer
import com.amplifyframework.datastore.generated.model.EntityType
import com.amplifyframework.datastore.generated.model.RecentlyPlayed
import com.amplifyframework.datastore.generated.model.RecentlyPlayedChild
import com.growthday.domain.repository.RecentlyPlayedRepository
import com.growthday.extensions.getCustomMetadata
import com.growthday.extensions.isLiveEvent
import com.growthday.extensions.isTextLesson
import com.growthday.services.api.mutations.UpdateRecentlyPlayedInput
import com.growthday.services.api.mutations.updateRecentlyPlayed
import com.growthday.utils.isoTemporalDateTime
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.isActive
import kotlinx.coroutines.launch
import java.util.Locale
import javax.inject.Inject

/**
 * [MediaPlayerProgressListener] is responsible for recording updates to [RecentlyPlayed] items
 * while the media is playing.
 * */
abstract class MediaPlayerProgressListener(
    private val recentlyPlayedRepository: RecentlyPlayedRepository
) : Player.Listener {
    private val TAG = "MediaPlayerProgressListener"
    abstract val player: Player
    private val viewerHeartbeat = ViewerHeartbeat()
    private val _isPlaying get() = player.isPlaying
    private var _updateHeartbeatJob: Job? = null
    private var _updateProgressJob: Job? = null
    private val _recentlyPlayedForCurrentMedia
        get() = recentlyPlayedRepository.items.value?.firstOrNull {
            it.entityId == currentMediaItem?.mediaId || it.entityId == currentMediaItem?.getCustomMetadata()?.parentId
        }
    private val _currentPosition get() = player.currentPosition
    private val _mediaItemDuration get() = player.duration
    val currentMediaItem get() = player.currentMediaItem

    /***
     * Called when the playback state changes.
     * Does nothing when state changes to [Player.STATE_READY]
     * In all other cases, cancels the [_updateProgressJob]
     */
    override fun onPlaybackStateChanged(playbackState: Int) {
        super.onPlaybackStateChanged(playbackState)
        when (playbackState) {
            Player.STATE_READY -> {}
            else -> cancelJobs()
        }
    }

    /**
     * @see [Player.Listener.onIsPlayingChanged]
     * If [isPlaying], starts a new [_updateProgressJob] if it doesn't exist
     * Otherwise, cancels the current [_updateProgressJob]
     */
    override fun onIsPlayingChanged(isPlaying: Boolean) {
        super.onIsPlayingChanged(isPlaying)
        if (isPlaying) {
            updateProgress(
                isTextLesson = false,
                isLiveEvent = currentMediaItem?.isLiveEvent() == true
            )
        } else {
            if (currentMediaItem?.isTextLesson() == true) {
                updateProgress(
                    isTextLesson = true,
                    isLiveEvent = false
                )
            } else {
                cancelJobs()
            }
        }
    }

    private fun cancelJobs() {
        _updateHeartbeatJob?.cancel()
        _updateHeartbeatJob = null

        _updateProgressJob?.cancel()
        _updateProgressJob = null
    }

    private fun updateProgress(isTextLesson: Boolean, isLiveEvent: Boolean) {
        if (isLiveEvent) {
            _updateHeartbeatJob.let {
                if (it == null) {
                    _updateHeartbeatJob = startHeartbeatUpdateJob()
                }
            }
        } else {
            _updateProgressJob.let {
                if (it == null) {
                    _updateProgressJob = startProgressUpdateJob(isTextLesson)
                }
            }
        }
    }

    private fun startHeartbeatUpdateJob(): Job {
        return CoroutineScope(Dispatchers.IO).launch {
            try {
                while (isActive) {
                    viewerHeartbeat.updateHeartbeat()
                    delay(30000)
                }
            } catch (e: Exception) {
                Log.e(TAG, "Error in heartbeat update job: ${e.message}")
            }
        }
    }
    private fun startHeartbeat(mediaId: String?) {
        mediaId?.let {
            CoroutineScope(Dispatchers.IO).launch {
                viewerHeartbeat.startHeartbeat(it)
            }
        }
    }

    /**
     * @see [Player.Listener.onTracksChanged]
     * Use the [_recentlyPlayedForCurrentMedia] to resume playback from the previous position
     * */
    override fun onTracksChanged(tracks: Tracks) {
        super.onTracksChanged(tracks)
        if (tracks.isEmpty) return
        try {
            if (currentMediaItem?.isLiveEvent() == true) {
                startHeartbeat(currentMediaItem?.mediaId)
            } else {
                _recentlyPlayedForCurrentMedia?.let { recentlyPlayed ->
                    val playbackPercentage = recentlyPlayed.children
                        ?.firstOrNull { it.entityId == player.currentMediaItem?.mediaId }
                        ?.playbackPercentage
                        ?: recentlyPlayed.playbackPercentage

                    val targetPosition =
                        if (player.currentMediaItem == player.getMediaItemAt(player.currentMediaItemIndex) && playbackPercentage >= RecentlyPlayedRepository.COMPLETION_THRESHOLD) {
                            0L
                        } else {
                            (player.duration.coerceAtLeast(0L) * (playbackPercentage / 100)).toLong()
                        }
                    player.seekTo(targetPosition)
                }
            }
        } catch (e: Exception) {
            Log.e(TAG, "Error while handling onTracksChanged: ${e.message}")
        }
    }

    /**
     * Starts a new [_updateProgressJob]
     * */
    private fun startProgressUpdateJob(isTextLesson: Boolean): Job {
        return CoroutineScope(Dispatchers.Main).launch {
            while (_isPlaying || isTextLesson) {
                _recentlyPlayedForCurrentMedia?.entityType?.let {
                    when (it) {
                        EntityType.REPLAY -> updateReplayPlaybackProgress()
                        EntityType.COURSE -> updateCoursePlaybackProgress()
                        EntityType.FEATURED_VIDEO -> updateFeaturedVideoPlaybackProgress()
                        else -> {}
                    }
                }
                delay(15000)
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
        try {
            _recentlyPlayedForCurrentMedia?.let {
                val input = UpdateRecentlyPlayedInput(
                    images = it.images ?: emptyList(),
                    entityType = it.entityType,
                    entityId = it.entityId,
                    lastPlayedAt = isoTemporalDateTime(),
                    playbackPercentage = getCurrentPlaybackPercentage(),
                    id = it.id
                )
                updateRecentlyPlayed(it, input)
            }
        } catch (e: Exception) {
            Log.e(TAG, "Error while updating replay progress: ${e.message}")
        }
    }

    /**
     * Updates an existing [RecentlyPlayed] for a FeaturedVideo
     *
     * Builds the [RecentlyPlayed] object and calls [updateRecentlyPlayed]
     * Stores the updated [RecentlyPlayed] in internal state
     */
    private suspend fun updateFeaturedVideoPlaybackProgress() {
        _recentlyPlayedForCurrentMedia?.let {
            val input = UpdateRecentlyPlayedInput(
                images = it.images ?: emptyList(),
                entityType = it.entityType,
                entityId = it.entityId,
                lastPlayedAt = isoTemporalDateTime(),
                playbackPercentage = getCurrentPlaybackPercentage(),
                id = it.id
            )
            updateRecentlyPlayed(it, input)
        }
    }

    /**
     *  Updates an existing [RecentlyPlayed] for a Course
     *
     *  Builds the [RecentlyPlayed] object and calls [updateRecentlyPlayed]
     *  Stores the updated [RecentlyPlayed] in internal state
     */
    private suspend fun updateCoursePlaybackProgress() {
        try {
            val lastPlayedAt = isoTemporalDateTime()
            _recentlyPlayedForCurrentMedia?.let { recentlyPlayed ->
                recentlyPlayed.children?.let { children ->
                    val updatedLessons = updateRecentlyPlayedCourseLessons(children).toMutableList()
                    val isTextLesson = currentMediaItem?.isTextLesson()
                    if (isTextLesson == true) {
                        val lesson =
                            updatedLessons.find { it.entityId == currentMediaItem?.mediaId }
                        if (lesson != null) {
                            updatedLessons.remove(lesson)
                            updatedLessons.add(
                                lesson.copyOfBuilder()
                                    .playbackPercentage(100.00)
                                    .lastPlayedAt(lastPlayedAt)
                                    .build()
                            )
                        } else {
                            updatedLessons.add(
                                RecentlyPlayedChild.builder()
                                    .lastPlayedAt(lastPlayedAt)
                                    .playbackPercentage(100.00)
                                    .entityId(currentMediaItem?.mediaId)
                                    .build()
                            )
                        }
                    } else if (children.none { lesson -> lesson.entityId == currentMediaItem?.mediaId }) {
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
                        images = recentlyPlayed.images ?: emptyList(),
                        entityType = recentlyPlayed.entityType,
                        entityId = recentlyPlayed.entityId,
                        lastPlayedAt = lastPlayedAt,
                        playbackPercentage = courseProgress,
                        id = recentlyPlayed.id
                    )
                    updateRecentlyPlayed(recentlyPlayed, input)
                }
            }
        } catch (e: Exception) {
            Log.e(TAG, "Error while updating course progress: ${e.message}")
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
        return try {
            lessons.map { recentLesson ->
                if (recentLesson.entityId == currentMediaItem?.mediaId) {
                    // Update the existing lesson
                    recentLesson.copyOfBuilder()
                        .lastPlayedAt(isoTemporalDateTime())
                        .playbackPercentage(getCurrentPlaybackPercentage())
                        .build()
                } else {
                    // Return the lesson unchanged
                    recentLesson
                }
            }
        } catch (e: Exception) {
            Log.e(TAG, "Error while updating course lesson progress: ${e.message}")
            emptyList()
        }
    }

    /**
     * Computes the progress of a course based on the number of completed lessons
     */
    private fun computeCourseProgress(lessons: List<RecentlyPlayedChild?>): Double {
        return try {
            if (lessons.isNotEmpty()) {
                val numCompletedLessons = lessons.filterNotNull().filter {
                    it.playbackPercentage == 100.0
                }
                val progress = (numCompletedLessons.size.toDouble() / lessons.size.toDouble()) * 100
                return progress
            }
            return 0.0
        } catch (e: Exception) {
            Log.e(TAG, "Error while computing course progress: ${e.message}")
            0.0
        }

    }

    /**
     * Computes the current playback percentage of a mediaItem
     */
    private fun getCurrentPlaybackPercentage(): Double {
        try {
            val percentage = (_currentPosition.toDouble() / _mediaItemDuration.toDouble()) * 100
            return String.format(Locale.US, "%.1f", percentage).toDouble()
        } catch (e: Exception) {
            Log.e(TAG, "Error while computing current playback percentage: ${e.message}")
            return 0.0
        }
    }
}

@OptIn(UnstableApi::class)
class CastPlayerProgressListener @Inject constructor(
    recentlyPlayedRepository: RecentlyPlayedRepository,
    override val player: CastPlayer
) : MediaPlayerProgressListener(recentlyPlayedRepository)

class ExoPlayerProgressListener @Inject constructor(
    recentlyPlayedRepository: RecentlyPlayedRepository,
    override val player: ExoPlayer
) : MediaPlayerProgressListener(recentlyPlayedRepository)
