package com.growthday.growthday.models

import android.content.Context
import android.net.Uri
import androidx.lifecycle.MutableLiveData
import androidx.media3.common.MediaItem
import androidx.media3.exoplayer.ExoPlayer

object MediaPlayerModel {
    private val tag = "MediaPlayerModel"

    val isMinimized = MutableLiveData(false)
    val isVisible = MutableLiveData(false)
    val exoPlayer = MutableLiveData<ExoPlayer?>(null)

    fun addEntities(entity: Entity) {
        exoPlayer.value?.let {
            val mediaItems = getMediaItems(entity)
            it.playWhenReady = true
            it.setMediaItems(mediaItems)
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

    private fun getMediaItems(entity: Entity): List<MediaItem> {
        val playerItems: MutableList<MediaItem> = mutableListOf()

        fun handleMediaItem(mediaItem: Entity) {
            mediaItem.playbackContents?.let { content ->
                val locator: String? = if (content.items.isNotEmpty()) content.items.first().locator else null
                locator?.let {
                    playerItems.add(
                        MediaItem.fromUri(
                            Uri.parse("https://fast.wistia.com/embed/medias/${it}.m3u8")
                        )
                    )
                }
            }
            mediaItem.children?.forEach { entity ->
                handleMediaItem(entity)
            }
        }

        handleMediaItem(entity)
        return playerItems
    }
}
