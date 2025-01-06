package com.growthday.models.mediaPlayer

import android.util.Log
import androidx.annotation.OptIn
import androidx.media3.cast.CastPlayer
import androidx.media3.common.Tracks
import androidx.media3.common.util.UnstableApi
import androidx.media3.exoplayer.ExoPlayer
import com.amplifyframework.datastore.generated.model.EntityType
import com.amplifyframework.datastore.generated.model.RecentlyPlayed
import com.amplifyframework.datastore.generated.model.RecentlyPlayedChild
import com.growthday.domain.repository.RecentlyPlayedRepository
import com.growthday.domain.usecase.CreateCourseCertificateUseCase
import com.growthday.extensions.getCustomMetadata
import com.growthday.extensions.isTextLesson
import com.growthday.services.api.requests.RecentlyPlayedRequests
import com.growthday.services.api.requests.UpdateRecentlyPlayedInput
import com.growthday.utils.isoTemporalDateTime
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import javax.inject.Inject

/**
 * [MediaPlayerProgressListener] is responsible for recording updates to [RecentlyPlayed] items
 * while the media is playing.
 * */
abstract class MediaPlayerProgressListener(
    private val recentlyPlayedRepository: RecentlyPlayedRepository,
    private val createCourseCertificate: CreateCourseCertificateUseCase,
) : BasePlayerListener() {
    override val TAG = "MediaPlayerProgressListener"
    override var job: Job? = null

    private val recentlyPlayedForCurrentMedia
        get() = recentlyPlayedRepository.items.value?.firstOrNull {
            it.entityId == currentMediaItem?.mediaId || it.entityId == currentMediaItem?.getCustomMetadata()?.parentId
        }

    /**
     * @see [Player.Listener.onIsPlayingChanged]
     * If [isPlaying], starts a new [_updateRecentlyPlayedProgressJob] if it doesn't exist
     * Otherwise, cancels the current [_updateRecentlyPlayedProgressJob]
     */
    override fun onIsPlayingChanged(isPlaying: Boolean) {
        super.onIsPlayingChanged(isPlaying)
        if (isPlaying || currentMediaItem?.isTextLesson() == true) {
            job = startJob()
        } else {
            stopJob()
        }
    }

    /**
     * @see [Player.Listener.onTracksChanged]
     * Use the [recentlyPlayedForCurrentMedia] to resume playback from the previous position
     * */
    override fun onTracksChanged(tracks: Tracks) {
        super.onTracksChanged(tracks)
        if (tracks.isEmpty) return
        try {
            currentMediaItem?.let {
                if (it.isTextLesson()) {
                    CoroutineScope(Dispatchers.Main).launch {
                        updateCoursePlaybackProgress()
                    }
                }
            }
            recentlyPlayedForCurrentMedia?.let { recentlyPlayed ->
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
        } catch (e: Exception) {
            Log.e(TAG, "Error while handling onTracksChanged: ${e.message}")
        }
    }

    override fun startJob(): Job {
        return CoroutineScope(Dispatchers.Main).launch {
            while (isPlaying || currentMediaItem?.isTextLesson() == true) {
                updatePlaybackProgress()
                delay(15000)
            }
        }
    }

    suspend fun updatePlaybackProgress() {
        recentlyPlayedForCurrentMedia?.entityType?.let {
            when (it) {
                EntityType.REPLAY -> updateReplayPlaybackProgress()
                EntityType.COURSE -> updateCoursePlaybackProgress()
                EntityType.FEATURED_VIDEO -> updateFeaturedVideoPlaybackProgress()
                EntityType.DAILYFIRE -> updateDailyFirePlaybackProgress()
                else -> {}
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
            recentlyPlayedForCurrentMedia?.let {
                val input = UpdateRecentlyPlayedInput(
                    images = it.images ?: emptyList(),
                    entityType = it.entityType,
                    entityId = it.entityId,
                    lastPlayedAt = isoTemporalDateTime(),
                    playbackPercentage = getCurrentPlaybackPercentage(),
                    id = it.id
                )
                RecentlyPlayedRequests.update(it, input)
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
        recentlyPlayedForCurrentMedia?.let {
            val input = UpdateRecentlyPlayedInput(
                images = it.images ?: emptyList(),
                entityType = it.entityType,
                entityId = it.entityId,
                lastPlayedAt = isoTemporalDateTime(),
                playbackPercentage = getCurrentPlaybackPercentage(),
                id = it.id
            )
            RecentlyPlayedRequests.update(it, input)
        }
    }

    private suspend fun updateDailyFirePlaybackProgress() {
        recentlyPlayedForCurrentMedia?.let {
            val input = UpdateRecentlyPlayedInput(
                images = it.images ?: emptyList(),
                entityType = it.entityType,
                entityId = it.entityId,
                lastPlayedAt = isoTemporalDateTime(),
                playbackPercentage = getCurrentPlaybackPercentage(),
                id = it.id
            )
            RecentlyPlayedRequests.update(it, input)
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
            recentlyPlayedForCurrentMedia?.let { recentlyPlayed ->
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
                                    .completeTime(lastPlayedAt)
                                    .lastPlayedAt(lastPlayedAt)
                                    .build()
                            )
                        } else {
                            updatedLessons.add(
                                RecentlyPlayedChild.builder()
                                    .lastPlayedAt(lastPlayedAt)
                                    .playbackPercentage(100.00)
                                    .completeTime(lastPlayedAt)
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
                    var updatedCompleteTime = recentlyPlayed.completeTime
                    if (updatedCompleteTime == null && updatedLessons.all { it.completeTime != null }) {
                        updatedCompleteTime = lastPlayedAt
                        createCourseCertificate.invoke(
                            entityId = recentlyPlayed.entityId,
                        )
                    }
                    val input = UpdateRecentlyPlayedInput(
                        children = updatedLessons,
                        images = recentlyPlayed.images ?: emptyList(),
                        entityType = recentlyPlayed.entityType,
                        entityId = recentlyPlayed.entityId,
                        lastPlayedAt = lastPlayedAt,
                        playbackPercentage = courseProgress,
                        completeTime = updatedCompleteTime,
                        id = recentlyPlayed.id
                    )
                    RecentlyPlayedRequests.update(recentlyPlayed, input)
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
                    val lastPlayedAt = isoTemporalDateTime()
                    val playbackPercentage = getCurrentPlaybackPercentage()
                    var updatedCompleteTime = recentLesson.completeTime
                    if (updatedCompleteTime == null && playbackPercentage >= RecentlyPlayedRepository.COMPLETION_THRESHOLD) {
                        updatedCompleteTime = lastPlayedAt
                    }
                    recentLesson.copyOfBuilder()
                        .lastPlayedAt(lastPlayedAt)
                        .completeTime(updatedCompleteTime)
                        .playbackPercentage(playbackPercentage)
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

}

@OptIn(UnstableApi::class)
class CastPlayerProgressListener @Inject constructor(
    recentlyPlayedRepository: RecentlyPlayedRepository,
    createCourseCertificate: CreateCourseCertificateUseCase,
    override val player: CastPlayer
) : MediaPlayerProgressListener(
    recentlyPlayedRepository,
    createCourseCertificate
)

class ExoPlayerProgressListener @Inject constructor(
    recentlyPlayedRepository: RecentlyPlayedRepository,
    createCourseCertificate: CreateCourseCertificateUseCase,
    override val player: ExoPlayer
) : MediaPlayerProgressListener(
    recentlyPlayedRepository,
    createCourseCertificate
)
