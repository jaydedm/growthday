package com.growthday.growthday.models

import android.content.Context
import androidx.lifecycle.MutableLiveData
import androidx.media3.common.MediaItem
import androidx.media3.exoplayer.ExoPlayer

object MediaPlayerModel {
    private val tag = "MediaPlayerModel"

    val isMinimized = MutableLiveData(false)
    val isVisible = MutableLiveData(false)
    val exoPlayer = MutableLiveData<ExoPlayer?>(null)

    fun add(mediaItems: List<MediaItem?>) {
        exoPlayer.value?.let {
            it.playWhenReady = true
            it.setMediaItems(mediaItems.filterNotNull())
            it.prepare()
        }
        isVisible.postValue(true)
    }

    fun close() {
        exoPlayer.value?.stop()
        isMinimized.postValue(false)
        isVisible.postValue(false)
    }

    fun minimize() {
        isMinimized.postValue(!isMinimized.value!!)
    }

    fun initialize(context: Context) {
        val player = ExoPlayer.Builder(context).build()
        exoPlayer.postValue(player)
    }

    fun destroy() {
        exoPlayer.value?.release()
        exoPlayer.postValue(null)
    }
}
