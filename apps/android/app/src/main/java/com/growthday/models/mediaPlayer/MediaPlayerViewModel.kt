package com.growthday.models.mediaPlayer

import androidx.annotation.OptIn
import androidx.lifecycle.LiveData
import androidx.lifecycle.MutableLiveData
import androidx.lifecycle.ViewModel
import androidx.lifecycle.asFlow
import androidx.lifecycle.viewModelScope
import androidx.media3.common.MediaItem
import androidx.media3.common.util.UnstableApi
import androidx.media3.session.MediaController
import com.amplifyframework.datastore.generated.model.Entity
import com.amplifyframework.datastore.generated.model.EntityType
import com.amplifyframework.datastore.generated.model.RecentlyPlayed
import com.growthday.domain.repository.RecentlyPlayedRepository
import com.growthday.domain.usecase.GetMediaControllerUseCase
import com.growthday.extensions.getCustomMetadata
import com.growthday.extensions.getMediaItems
import com.growthday.extensions.isLiveEvent
import com.growthday.services.DataDogService
import com.growthday.services.MediaPlayerService
import com.growthday.services.api.queries.getEntity
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.collectLatest
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import javax.inject.Inject

/**
 * The [MediaPlayerViewModel] interface contains the state of the current Media3 Player instance and
 * exposes methods to control playback.
 * */
abstract class MediaPlayerViewModel(
    private val recentlyPlayedRepository: RecentlyPlayedRepository,
    private val getMediaController: GetMediaControllerUseCase,
) :
    ViewModel() {
    abstract val statusListener: MediaPlayerStatusListener
    abstract val progressListener: MediaPlayerProgressListener
    private val _currentMediaItems: LiveData<List<MediaItem>> get() = statusListener.currentMediaItems
    private val _playerState = MutableStateFlow(PlayerState.LOADING)
    private var _playbackExceptionObserver: Job? = null
    private var retryCount = 0
    private val maxRetryCount = 3
    val playerState: StateFlow<PlayerState> = _playerState
    val mediaController: MediaController? get() = getMediaController.invoke().value
    val isPlaying: LiveData<Boolean> get() = statusListener.isPlaying
    val currentPosition: LiveData<Long> get() = statusListener.currentPosition
    val currentMediaItem: LiveData<MediaItem?> get() = statusListener.currentMediaItem
    val mediaItemDuration: LiveData<Long> get() = statusListener.mediaItemDuration
    val recentlyPlayed: StateFlow<RecentlyPlayed?> =
        recentlyPlayedRepository.lastUpdatedRecentlyPlayed
    val playbackSpeed = MutableLiveData(PlaybackSpeedOptions.x1)

    fun initialize() {
        if (_playbackExceptionObserver == null) {
            _playbackExceptionObserver = playbackExceptionObserver()
        }
    }

    fun add(mediaItems: List<MediaItem?>) {
        mediaController?.apply {
            stop()
            clearMediaItems()
            setMediaItems(mediaItems.filterNotNull())
            prepare()
        }
    }

    fun setError() {
        _playerState.value = PlayerState.ERROR
    }

    fun play() {
        mediaController?.play()
    }

    open fun pause() {
        mediaController?.pause()
    }

    fun seekTo(newPosition: Long) {
        mediaController?.seekTo(newPosition)
    }

    fun seekBack() {
        mediaController?.seekBack()
    }

    fun seekForward() {
        mediaController?.seekForward()
    }

    /**
     * Stops the player, clears the media items, and resets the player state.
     * */
    fun stop() {
        currentMediaItem.value?.let {
            viewModelScope.launch {
                progressListener.updatePlaybackProgress()
            }
        }
        mediaController?.apply {
            stop()
            clearMediaItems()
        }
        _playerState.value = PlayerState.LOADING
    }

    fun setPlaybackSpeed(speed: PlaybackSpeedOptions) {
        mediaController?.setPlaybackSpeed(speed.value)
        playbackSpeed.postValue(speed)
    }

    fun togglePlayPause() {
        if (isPlaying.value == true) {
            pause()
        } else {
            play()
        }
    }

    fun recordRecentlyPlayed(entity: Entity, rootEntity: Entity? = null): RecentlyPlayed? {
        var result: RecentlyPlayed? = null
        viewModelScope.launch {
            val existingRecentlyPlayed = recentlyPlayedRepository.getRecentlyPlayedBy(entity.id)
            if (existingRecentlyPlayed != null) {
                result = existingRecentlyPlayed
            } else {
                result = when (entity.entityType) {
                    EntityType.COURSE -> {
                        recentlyPlayedRepository.createCourseRecentlyPlayed(entity)
                    }

                    EntityType.COURSE_LESSON -> {
                        rootEntity?.let {
                            recentlyPlayedRepository.createLessonRecentlyPlayed(it, entity)
                        }
                    }

                    EntityType.REPLAY -> {
                        recentlyPlayedRepository.createReplayRecentlyPlayed(entity)
                    }

                    EntityType.FEATURED_VIDEO -> {
                        recentlyPlayedRepository.createFeaturedVideoRecentlyPlayed(entity)
                    }

                    EntityType.DAILYFIRE -> {
                        recentlyPlayedRepository.createDailyFireRecentlyPlayed(entity)
                    }

                    EntityType.GROWTH_REC -> {
                        recentlyPlayedRepository.createGrowthRecVideoRecentlyPlayed(entity)
                    }

                    else -> null
                }
            }
        }
        return result
    }

    /**
     * [changeTrack] Is used to change tracks in the current playlist. Currently just for Courses, but could
     * be used in the future if we have other entities the contain multiple Playable Assets
     *
     * It first checks to see if the selected track exists in the current playlist; if so, the player seeks to that item
     * at the start position
     *
     * If the selected track is not present in the playlist, fetches the associated entity, builds the media item,
     * inserts it into the playlist in the appropriate position, and seeks to it.
     * */
    suspend fun changeTrack(newMediaId: String) {
        _playerState.value = PlayerState.LOADING
        mediaController?.apply {
            currentMediaItem?.let { currentMediaItem ->
                progressListener.updatePlaybackProgress()
            }
            _currentMediaItems.value?.let { mediaItems ->
                val existingItemIndex = mediaItems.indexOfFirst { it.mediaId == newMediaId }
                if (existingItemIndex != -1) {
                    seekTo(existingItemIndex, 0)
                } else {
                    val recommendationId = currentMediaItem?.getCustomMetadata()?.recommendationId
                    getEntity(newMediaId)?.getMediaItems(recommendationId = recommendationId)
                        ?.firstOrNull()?.let { newMediaItem ->
                            val insertIndex = mediaItems.indexOfFirst {
                                (it.mediaMetadata.trackNumber
                                    ?: Int.MIN_VALUE) > (newMediaItem.mediaMetadata.trackNumber
                                    ?: Int.MIN_VALUE)
                            }.let { index ->
                                if (index == -1) mediaItems.size else index // If no larger order found, insert at the end
                            }
                            addMediaItem(insertIndex, newMediaItem)
                            seekTo(insertIndex, 0)
                            _playerState.value = PlayerState.READY
                        }
                }
            }
        }
    }

    private fun playbackExceptionObserver(): Job {
        return viewModelScope.launch {
            statusListener.playbackException.asFlow().collectLatest { playbackException ->
                if (playbackException != null) {
                    mediaController?.currentMediaItem?.mediaId?.let {
                        DataDogService.logException(
                            message = "MediaPlayerViewModel - Failed to start playback for Entity",
                            throwable = playbackException,
                            attributes = mapOf(
                                "entityId" to it
                            )
                        )
                    }
                    handlePlaybackException()
                } else if (_playerState.value == PlayerState.ERROR) {
                    _playerState.value = PlayerState.READY
                }
            }
        }
    }

    private suspend fun handlePlaybackException() {
        mediaController?.apply {
            if (currentMediaItem?.isLiveEvent() == true) {
                handleLiveEventException()
            } else {
                mediaController?.apply {
                    _playerState.value = PlayerState.ERROR
                    val itemIndex = currentMediaItemIndex
                    removeMediaItem(itemIndex)
                    play()
                }
            }
        }
    }

    private suspend fun handleLiveEventException() {
        if (retryCount < maxRetryCount) {
            retryCount++
            val retryDelay = (5000L * retryCount) // Exponential backoff delay
            delay(retryDelay)
            recoverPlayback()
        } else {
            retryCount = 0
            withContext(Dispatchers.Main) {
                _playerState.value = PlayerState.ERROR
            }
        }
    }

    private fun recoverPlayback() {
        val currentMediaItem = mediaController?.currentMediaItem
        val playbackPosition = mediaController?.currentPosition

        if (currentMediaItem != null && playbackPosition != null) {
            mediaController?.setMediaItem(currentMediaItem)
            mediaController?.seekTo(playbackPosition)
            mediaController?.prepare()
            mediaController?.play()
            retryCount = 0
        }
    }
}

enum class PlayerState {
    LOADING,
    ERROR,
    READY,
}

@HiltViewModel
class CastPlayerViewModel @Inject constructor(
    recentlyPlayedRepository: RecentlyPlayedRepository,
    getMediaController: GetMediaControllerUseCase
) :
    MediaPlayerViewModel(
        recentlyPlayedRepository,
        getMediaController
    ) {
    override val statusListener: CastPlayerStatusListener by lazy { MediaPlayerService.castPlayerStatusListener }
    override val progressListener: CastPlayerProgressListener by lazy { MediaPlayerService.castPlayerProgressListener }
}

@HiltViewModel
class ExoPlayerViewModel @Inject constructor(
    recentlyPlayedRepository: RecentlyPlayedRepository,
    getMediaController: GetMediaControllerUseCase
) :
    MediaPlayerViewModel(
        recentlyPlayedRepository,
        getMediaController
    ) {
    override val statusListener: ExoPlayerStatusListener by lazy { MediaPlayerService.exoPlayerStatusListener }
    override val progressListener: ExoPlayerProgressListener by lazy { MediaPlayerService.exoPlayerProgressListener }

    @OptIn(UnstableApi::class)
    override fun pause() {
        super.pause()
        MediaPlayerAnalyticsListener.instance?.handlePauseEvent()
    }
}
