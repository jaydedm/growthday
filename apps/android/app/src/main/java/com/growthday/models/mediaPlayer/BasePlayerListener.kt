package com.growthday.models.mediaPlayer

import android.util.Log
import androidx.media3.common.Player
import kotlinx.coroutines.Job
import java.util.Locale

abstract class BasePlayerListener : Player.Listener {
    protected abstract val TAG: String
    protected abstract var job: Job?
    protected abstract fun startJob(): Job
    protected abstract val player: Player
    val currentPosition get() = player.currentPosition
    val mediaItemDuration get() = player.duration
    val isPlaying get() = player.isPlaying
    val currentMediaItem get() = player.currentMediaItem

    protected fun stopJob() {
        job?.cancel()
        job = null
    }

    protected fun getCurrentPlaybackPercentage(): Double {
        try {
            val percentage = (currentPosition.toDouble() / mediaItemDuration.toDouble()) * 100
            return String.format(Locale.US, "%.1f", percentage).toDouble()
        } catch (e: Exception) {
            Log.e(TAG, "Error while computing current playback percentage: ${e.message}")
            return 0.0
        }
    }

    override fun onPlaybackStateChanged(playbackState: Int) {
        super.onPlaybackStateChanged(playbackState)
        when (playbackState) {
            Player.STATE_READY -> {}
            else -> stopJob()
        }
    }
}
