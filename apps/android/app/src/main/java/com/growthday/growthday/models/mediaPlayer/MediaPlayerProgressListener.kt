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
import com.growthday.growthday.models.RecentlyPlayedModel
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
    val currentMediaItem get() = player.currentMediaItem
    val currentMediaItems get() = player.getCurrentMediaItems()
    private val isPlaying get() = player.isPlaying
    private var updateProgressJob: Job? = null
    private val currentRecentlyPlayed
        get() = RecentlyPlayedModel.getItems().firstOrNull {
            it.entityId == currentMediaItem?.mediaId || it.entityId == currentMediaItem?.getCustomMetadata()?.parentId
        }
    companion object {
        private val _recentlyPlayed = MutableLiveData<RecentlyPlayed?>(null)
        val recentlyPlayed: LiveData<RecentlyPlayed?> = _recentlyPlayed
        fun reset() {
            _recentlyPlayed.postValue(null)
        }
    }

    /***
     * Called when the playback state changes.
     * Does nothing when state changes to [Player.STATE_READY]
     * In all other cases, cancels the [updateProgressJob]
     */
    override fun onPlaybackStateChanged(playbackState: Int) {
        super.onPlaybackStateChanged(playbackState)
        when (playbackState) {
            Player.STATE_READY -> {}
            else -> {
                updateProgressJob?.cancel()
                updateProgressJob = null
            }
        }
    }

    /**
     * @see [Player.Listener.onIsPlayingChanged]
     * If [isPlaying], starts a new [updateProgressJob] if it doesn't exist
     * Otherwise, cancels the current [updateProgressJob]
     */
    override fun onIsPlayingChanged(isPlaying: Boolean) {
        super.onIsPlayingChanged(isPlaying)
        if (isPlaying) {
            updateProgressJob.let {
                if (it == null) {
                    updateProgressJob = startProgressUpdateJob()
                }
            }
        } else {
            updateProgressJob?.cancel()
            updateProgressJob = null
        }
    }

    /**
     * @see [Player.Listener.onTracksChanged]
     * Use the [currentRecentlyPlayed] to resume playback from the previous position
     * */
    override fun onTracksChanged(tracks: Tracks) { // TODO: Use progress to fast forward
        super.onTracksChanged(tracks)
        if (tracks.isEmpty) return
        currentRecentlyPlayed?.let {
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
     * Starts a new [updateProgressJob]
     * */
    private fun startProgressUpdateJob(): Job {
        return CoroutineScope(Dispatchers.Main).launch {
            while (isPlaying) {
                currentRecentlyPlayed?.entityType?.let {
                    when (it) {
                        EntityType.REPLAY -> updateReplayPlaybackProgress()
                        EntityType.COURSE -> updateCoursePlaybackProgress()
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
        currentRecentlyPlayed?.let {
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
        val lastPlayedAt = computeLastPlayedAt()
        currentRecentlyPlayed?.let {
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

