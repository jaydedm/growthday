package com.growthday.growthday.models.mediaPlayer

import androidx.annotation.OptIn
import androidx.lifecycle.LiveData
import androidx.lifecycle.MutableLiveData
import androidx.lifecycle.ViewModel
import androidx.lifecycle.asFlow
import androidx.media3.common.MediaItem
import androidx.media3.common.util.UnstableApi
import androidx.media3.session.MediaController
import com.amplifyframework.datastore.generated.model.RecentlyPlayed
import com.growthday.growthday.extensions.getMediaItems
import com.growthday.growthday.services.api.queries.getEntity
import com.growthday.growthday.views.player.MediaPlayerUIState
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.collectLatest
import kotlinx.coroutines.launch

class MediaPlayerViewModel : ViewModel() {
    var mediaController: MediaController? = null
    val isPlaying: LiveData<Boolean> = MediaPlaybackStatusListener.isPlaying
    val mediaItemDuration: LiveData<Long> = MediaPlaybackStatusListener.mediaItemDuration
    val currentPosition: LiveData<Long> = MediaPlaybackStatusListener.currentPosition
    val currentMediaItem: LiveData<MediaItem?> = MediaPlaybackStatusListener.currentMediaItem
    val playbackSpeed = MutableLiveData(PlaybackSpeedOptions.x1)
    val recentlyPlayed: LiveData<RecentlyPlayed?> =
        MediaPlayerProgressListener.recentlyPlayed
    private val currentMediaItems: LiveData<List<MediaItem>> =
        MediaPlaybackStatusListener.currentMediaItems

    companion object {
        var instance: MediaPlayerViewModel? = null
        private fun registerInstance(instance: MediaPlayerViewModel) {
            MediaPlayerViewModel.instance = instance
        }
    }

    init {
        registerInstance(this)
    }

    fun add(mediaItems: List<MediaItem?>, autoPlay: Boolean = true) {
        mediaController?.apply {
            stop()
            clearMediaItems()
            setMediaItems(mediaItems.filterNotNull())
            playWhenReady = autoPlay
            prepare()
        }
    }

    suspend fun changeTrack(newMediaId: String) {
        mediaController?.apply {
            currentMediaItems.value?.let { mediaItems ->
                val existingItemIndex = mediaItems.indexOfFirst { it.mediaId == newMediaId }
                if (existingItemIndex != -1) {
                    seekTo(existingItemIndex, 0)
                } else {
                    getEntity(newMediaId)?.getMediaItems()?.firstOrNull()?.let { newMediaItem ->
                        val insertIndex = mediaItems.indexOfFirst {
                            (it.mediaMetadata.trackNumber
                                ?: Int.MIN_VALUE) > (newMediaItem.mediaMetadata.trackNumber
                                ?: Int.MIN_VALUE)
                        }.let { index ->
                            if (index == -1) mediaItems.size else index // If no larger order found, insert at the end
                        }
                        addMediaItem(insertIndex, newMediaItem)
                        seekTo(insertIndex, 0)
                    }
                }
            }
        }
    }

    fun togglePlayPause() {
        if (isPlaying.value == true) {
            pause()
        } else {
            play()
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
    fun stop() {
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

