package com.growthday.growthday.models

import android.content.Context
import androidx.annotation.OptIn
import androidx.lifecycle.MutableLiveData
import androidx.media3.common.MediaItem
import androidx.media3.common.util.UnstableApi
import androidx.media3.exoplayer.ExoPlayer
import com.growthday.growthday.views.player.MediaPlayerUIState
import java.util.concurrent.TimeUnit


object MediaPlayerModel {
    private val tag = "MediaPlayerModel"

    val isPlaying = MutableLiveData(false)
    val exoPlayer = MutableLiveData<ExoPlayer?>(null)
    val totalDuration = MutableLiveData(0L)
    val currentTime = MutableLiveData(0L)
    val bufferedPercentage = MutableLiveData(0)
    val playbackSpeed = MutableLiveData(PlaybackSpeedOptions.x1)

    fun add(mediaItems: List<MediaItem?>) {
        exoPlayer.value?.let {
            it.stop()
            it.clearMediaItems()
            it.addMediaItems(mediaItems.filterNotNull())

            it.prepare()
        }
        if (MediaPlayerUIState.isVisible.value == false) {
            MediaPlayerUIState.isVisible.postValue(true)
        }
    }

    fun seekBack() {
        exoPlayer.value?.seekBack()
    }

    fun seekForward() {
        exoPlayer.value?.seekForward()
    }

    fun play() {
        isPlaying.postValue(true)
        exoPlayer.value?.play()
    }

    fun setPlaybackSpeed(speed: PlaybackSpeedOptions) {
        playbackSpeed.postValue(speed)
        exoPlayer.value?.setPlaybackSpeed(speed.value)
    }

    fun pause() {
        isPlaying.postValue(false)
        exoPlayer.value?.pause()
    }

    fun nextMediaItem() {
        exoPlayer.value?.seekToNext()
    }

    fun previousMediaItem() {
        exoPlayer.value?.seekToPrevious()
    }

    @OptIn(UnstableApi::class)
    fun initialize(context: Context) {
        val player = ExoPlayer.Builder(context).build()
        player.playWhenReady = true
        exoPlayer.postValue(player)
    }

    fun destroy() {
        exoPlayer.value?.stop()
        exoPlayer.value?.release()
        exoPlayer.postValue(null)
    }

    fun Long.toHourMinSecString(): String {
        return if (this == 0L) {
            "00:00"
        } else {
            val hours = TimeUnit.MILLISECONDS.toHours(this)
            val minutes = TimeUnit.MILLISECONDS.toMinutes(this) - TimeUnit.HOURS.toMinutes(hours)
            val seconds = TimeUnit.MILLISECONDS.toSeconds(this) - TimeUnit.MINUTES.toSeconds(TimeUnit.MILLISECONDS.toMinutes(this))

            if (hours > 0) {
                String.format("%02d:%02d:%02d", hours, minutes, seconds)
            } else {
                String.format("%02d:%02d", minutes, seconds)
            }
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
