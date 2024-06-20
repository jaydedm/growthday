package com.growthday.growthday.models.mediaPlayer

import androidx.annotation.OptIn
import androidx.lifecycle.LiveData
import androidx.lifecycle.MutableLiveData
import androidx.lifecycle.ViewModel
import androidx.media3.common.MediaItem
import androidx.media3.common.util.UnstableApi
import androidx.media3.session.MediaController
import com.growthday.growthday.views.player.MediaPlayerUIState

class MediaPlayerViewModel : ViewModel() {
    var mediaController: MediaController? = null
    val isPlaying: LiveData<Boolean> = MediaPlaybackStatusListener.isPlaying
    val mediaItemDuration: LiveData<Long> = MediaPlaybackStatusListener.mediaItemDuration
    val currentPosition: LiveData<Long> = MediaPlaybackStatusListener.currentPosition
    val currentMediaItem: LiveData<MediaItem?> = MediaPlaybackStatusListener.currentMediaItem
    val playbackSpeed = MutableLiveData(PlaybackSpeedOptions.x1)

    fun add(mediaItems: List<MediaItem?>) {
        mediaController?.apply {
            stop()
            clearMediaItems()
            MediaPlayerUIState.apply {
                isVisible.value?.let { visible ->
                    if (!visible) {
                        isVisible.postValue(true)
                    }
                }
            }
            setMediaItems(mediaItems.filterNotNull())
            playWhenReady = true
            prepare()
        }
    }

    fun seekBack() {
        mediaController?.seekBack()
    }

    fun seekForward() {
        mediaController?.seekForward()
    }

    fun play() {
        mediaController?.play()
    }

    @OptIn(UnstableApi::class)
    fun pause() {
        mediaController?.pause()
        MediaPlayerAnalyticsListener.instance?.handlePauseEvent()
    }

    fun seekTo(newPosition: Long) {
        mediaController?.seekTo(newPosition)
    }

    fun setPlaybackSpeed(speed: PlaybackSpeedOptions) {
        mediaController?.setPlaybackSpeed(speed.value)
        playbackSpeed.postValue(speed)
    }

    @OptIn(UnstableApi::class)
    fun close() {
        mediaController?.apply {
            stop()
            clearMediaItems()
        }
    }
}

enum class PlaybackSpeedOptions(val value: Float) {
    x_25(.25f),
    x_50(.5f),
    x_75(.75f),
    x1(1.0f),
    x1_25(1.25f),
    x1_75(1.75f),
    x2(2.0f);

    override fun toString(): String = when (this) {
        x_25 -> "0.25x"
        x_50 -> "0.5x"
        x_75 -> "0.75x"
        x1 -> "Normal"
        x1_25 -> "1.25x"
        x1_75 -> "1.75x"
        x2 -> "2x"
    }
}

