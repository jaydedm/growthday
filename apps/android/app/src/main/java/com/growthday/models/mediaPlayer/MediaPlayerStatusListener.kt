package com.growthday.models.mediaPlayer

import androidx.lifecycle.LiveData
import androidx.lifecycle.MutableLiveData
import androidx.lifecycle.asFlow
import androidx.media3.common.MediaItem
import androidx.media3.common.PlaybackException
import androidx.media3.common.Player
import com.growthday.extensions.getCurrentMediaItems
import com.growthday.services.MediaPlayerService
import com.growthday.utils.isTextLesson
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.collectLatest
import kotlinx.coroutines.launch

/**
 * [MediaPlayerStatusListener] is a [Player.Listener] that monitors the playback status and updates
 * LiveData objects with the current playback state, media item duration, current position,
 * and the current media item.
 *
 * State values of this class are used by the Player view models to display
 * the current playback time and total duration of a media item in the player view.
 */
abstract class MediaPlayerStatusListener : Player.Listener {
    private val _isPlaying = MutableLiveData(false)
    private val _mediaItemDuration = MutableLiveData(0L)
    private val _currentPosition = MutableLiveData(0L)
    private val _currentMediaItem = MutableLiveData<MediaItem?>(null)
    private val _currentMediaItems = MutableLiveData<List<MediaItem>>(emptyList())
    private val _playbackException = MutableLiveData<PlaybackException?>(null)
    private val _isTextLesson = MutableLiveData<Boolean?>(null)
    val isTextLesson: LiveData<Boolean?> = _isTextLesson
    val playbackException: LiveData<PlaybackException?> = _playbackException
    val isPlaying: LiveData<Boolean> = _isPlaying
    val mediaItemDuration: LiveData<Long> = _mediaItemDuration
    val currentPosition: LiveData<Long> = _currentPosition
    val currentMediaItem: LiveData<MediaItem?> = _currentMediaItem
    val currentMediaItems: LiveData<List<MediaItem>> = _currentMediaItems

    init {
        observeCurrentPosition()
    }

    /**
     * Resets the playback status to its initial state.
     */
    fun reset() {
        _isPlaying.value = false
        _mediaItemDuration.value = 0L
        _currentPosition.value = 0L
        _currentMediaItem.value = null
    }

    override fun onEvents(player: Player, events: Player.Events) {
        super.onEvents(player, events)

        // Updates the media item duration and the current media item when tracks change
        if (events.contains(Player.EVENT_TRACKS_CHANGED)) {
            _currentMediaItem.postValue(player.currentMediaItem)
            _currentMediaItems.postValue(player.getCurrentMediaItems())
            player.currentMediaItem?.let {
                if (it.mediaMetadata.mediaType?.isTextLesson() == true) {
                    player.playWhenReady = false
                    _isTextLesson.postValue(true)
                } else {
                    player.playWhenReady = true
                    _isTextLesson.postValue(false)
                }
            }
        }

        if (events.contains(Player.EVENT_PLAYBACK_STATE_CHANGED)) {
            if (player.playbackState == Player.STATE_READY) {
                _mediaItemDuration.postValue(player.duration.coerceAtLeast(0L))
                _currentPosition.postValue(player.currentPosition.coerceAtLeast(0L))
            }

        }
    }

    override fun onPlayerErrorChanged(error: PlaybackException?) {
        super.onPlayerErrorChanged(error)
        _playbackException.postValue(error)
    }

    /**
     * Called when a media item transition occurs.
     * (ie, going from one lesson to another, starting playback for a different entity, etc)
     * Resets the playback status during the transition
     *
     * @param mediaItem The new media item.
     * @param reason The reason for the media item transition.
     */
    override fun onMediaItemTransition(mediaItem: MediaItem?, reason: Int) {
        super.onMediaItemTransition(mediaItem, reason)
        if (mediaItem == null) {
            reset()
        }
    }

    /**
     * Called when a position discontinuity occurs (ie, seek).
     * Updates the current playback position.
     *
     * @param oldPosition The previous playback position.
     * @param newPosition The new playback position.
     * @param reason The reason for the position discontinuity.
     */
    override fun onPositionDiscontinuity(
        oldPosition: Player.PositionInfo,
        newPosition: Player.PositionInfo,
        reason: Int
    ) {
        super.onPositionDiscontinuity(oldPosition, newPosition, reason)
        if (reason == Player.DISCONTINUITY_REASON_SEEK && oldPosition.positionMs > 0) {
            _currentPosition.postValue(newPosition.positionMs)
        }
    }


    override fun onIsPlayingChanged(isPlaying: Boolean) {
        super.onIsPlayingChanged(isPlaying)
        _isPlaying.value = isPlaying
    }

    /**
     * Called when the tracks in the playlist change.
     * Updates the media item duration and the current media item.
     *
     * @param tracks The new tracks.
     */

    /**
     * Observes the current playback position and updates it every second while the media is playing.
     */
    private fun observeCurrentPosition() {
        CoroutineScope(Dispatchers.Main).launch {
            isPlaying.asFlow().collectLatest { playing ->
                while (playing) {
                    MediaPlayerService.mediaSession?.let {
                        _currentPosition.postValue(it.player.currentPosition)
                    }
                    delay(1000L) // update every second
                }
            }
        }
    }
}

class ExoPlayerStatusListener : MediaPlayerStatusListener()
class CastPlayerStatusListener : MediaPlayerStatusListener()
