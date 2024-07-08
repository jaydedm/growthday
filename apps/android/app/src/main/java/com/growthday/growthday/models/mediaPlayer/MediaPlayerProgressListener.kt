package com.growthday.growthday.models.mediaPlayer

import androidx.annotation.OptIn
import androidx.lifecycle.LiveData
import androidx.lifecycle.MutableLiveData
import androidx.media3.cast.CastPlayer
import androidx.media3.common.Player
import androidx.media3.common.Tracks
import androidx.media3.common.util.UnstableApi
import androidx.media3.exoplayer.ExoPlayer
import com.amplifyframework.datastore.generated.model.EntityType
import com.amplifyframework.datastore.generated.model.RecentlyPlayed
import com.amplifyframework.datastore.generated.model.RecentlyPlayedChild
import com.growthday.growthday.extensions.getCurrentMediaItems
import com.growthday.growthday.extensions.getCustomMetadata
import com.growthday.growthday.models.RecentlyPlayedModel
import com.growthday.growthday.services.api.mutations.UpdateRecentlyPlayedInput
import com.growthday.growthday.services.api.mutations.updateRecentlyPlayed
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch

/**
 * [MediaPlayerProgressListener] is responsible for recording updates to [RecentlyPlayed] items
 * while the media is playing.
 * */
abstract class MediaPlayerProgressListener : Player.Listener {
    abstract val player: Player
    private val _isPlaying get() = player.isPlaying
    private var _updateProgressJob: Job? = null
    private val _recentlyPlayed = MutableLiveData<RecentlyPlayed?>(null)
    private val _currentRecentlyPlayed
        get() = RecentlyPlayedModel.getItems().firstOrNull {
            it.entityId == currentMediaItem?.mediaId || it.entityId == currentMediaItem?.getCustomMetadata()?.parentId
        }
    private val _currentPosition get() = player.currentPosition
    private val _mediaItemDuration get() = player.duration
    val currentMediaItem get() = player.currentMediaItem
    val currentMediaItems get() = player.getCurrentMediaItems()
    val recentlyPlayed: LiveData<RecentlyPlayed?> = _recentlyPlayed

    fun reset() {
        _recentlyPlayed.postValue(null)
    }

    /***
     * Called when the playback state changes.
     * Does nothing when state changes to [Player.STATE_READY]
     * In all other cases, cancels the [_updateProgressJob]
     */
    override fun onPlaybackStateChanged(playbackState: Int) {
        super.onPlaybackStateChanged(playbackState)
        when (playbackState) {
            Player.STATE_READY -> {}
            else -> {
                _updateProgressJob?.cancel()
                _updateProgressJob = null
            }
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
            _updateProgressJob.let {
                if (it == null) {
                    _updateProgressJob = startProgressUpdateJob()
                }
            }
        } else {
            _updateProgressJob?.cancel()
            _updateProgressJob = null
        }
    }

    /**
     * @see [Player.Listener.onTracksChanged]
     * Use the [_currentRecentlyPlayed] to resume playback from the previous position
     * */
    override fun onTracksChanged(tracks: Tracks) { // TODO: Use progress to fast forward
        super.onTracksChanged(tracks)
        if (tracks.isEmpty) return
        _currentRecentlyPlayed?.let {
            player.apply {
                var targetPosition = 0L
                if (it.children != null && it.children.isNotEmpty()) {
                    val playbackPercentage = it.children.firstOrNull { child ->
                        child.entityId == currentMediaItem?.mediaId
                    }?.playbackPercentage ?: 0.0
                    targetPosition =
                        (duration.coerceAtLeast(0L) * (playbackPercentage / 100)).toLong()
                } else {
                    val playbackPercentage = it.playbackPercentage
                    targetPosition =
                        (duration.coerceAtLeast(0L) * (playbackPercentage / 100)).toLong()
                }
                seekTo(targetPosition)
            }
        }
    }

    /**
     * Starts a new [_updateProgressJob]
     * */
    private fun startProgressUpdateJob(): Job {
        return CoroutineScope(Dispatchers.Main).launch {
            while (_isPlaying) {
                _currentRecentlyPlayed?.entityType?.let {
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
        _currentRecentlyPlayed?.let {
            val input = UpdateRecentlyPlayedInput(
                images = it.images ?: emptyList(),
                entityType = it.entityType,
                entityId = it.entityId,
                lastPlayedAt = RecentlyPlayedModel.computeLastPlayedAt(),
                playbackPercentage = getCurrentPlaybackPercentage(),
                id = it.id
            )
            updateRecentlyPlayed(it, input)?.let { updatedRecentlyPlayed ->
                _recentlyPlayed.postValue(updatedRecentlyPlayed)
            }
        }
    }

    /**
     * Updates an existing [RecentlyPlayed] for a FeaturedVideo
     *
     * Builds the [RecentlyPlayed] object and calls [updateRecentlyPlayed]
     * Stores the updated [RecentlyPlayed] in internal state
     */
    private suspend fun updateFeaturedVideoPlaybackProgress() {
        _currentRecentlyPlayed?.let {
            val input = UpdateRecentlyPlayedInput(
                images = it.images ?: emptyList(),
                entityType = it.entityType,
                entityId = it.entityId,
                lastPlayedAt = RecentlyPlayedModel.computeLastPlayedAt(),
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
        val lastPlayedAt = RecentlyPlayedModel.computeLastPlayedAt()
        _currentRecentlyPlayed?.let {
            val updatedLessons = updateRecentlyPlayedCourseLessons(it.children).toMutableList()
            if (it.children.none { lesson -> lesson.entityId == currentMediaItem?.mediaId }) {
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
                images = it.images ?: emptyList(),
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
                    .lastPlayedAt(RecentlyPlayedModel.computeLastPlayedAt())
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
     * Computes the current playback percentage of a mediaItem
     */
    private fun getCurrentPlaybackPercentage(): Double {
        val percentage = (_currentPosition.toDouble() / _mediaItemDuration.toDouble()) * 100
        return String.format("%.1f", percentage).toDouble()
    }
}

@OptIn(UnstableApi::class)
class CastPlayerProgressListener(override val player: CastPlayer) : MediaPlayerProgressListener()
class ExoPlayerProgressListener(override val player: ExoPlayer) : MediaPlayerProgressListener()
