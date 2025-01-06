package com.growthday.services.repository

import android.content.ComponentName
import android.content.Context
import androidx.media3.common.MediaItem
import androidx.media3.common.Player
import androidx.media3.session.MediaController
import androidx.media3.session.SessionToken
import com.google.common.util.concurrent.MoreExecutors
import com.growthday.domain.repository.MediaPlayerRepository
import com.growthday.services.MediaPlayerService
import dagger.hilt.android.qualifiers.ApplicationContext
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class MediaPlayerRepositoryImpl @Inject constructor(
    @ApplicationContext private val context: Context
) : MediaPlayerRepository {
    private val mediaController = MutableStateFlow<MediaController?>(null)
    private val currentMediaItem = MutableStateFlow<MediaItem?>(null)

    private val mediaItemListener = object : Player.Listener {
        override fun onMediaItemTransition(mediaItem: MediaItem?, reason: Int) {
            currentMediaItem.value = mediaItem
        }
    }

    override fun initialize() {
        val mediaSessionToken = SessionToken(
            context,
            ComponentName(context, MediaPlayerService::class.java)
        )

        val mediaControllerFuture = MediaController.Builder(context, mediaSessionToken).buildAsync()
        mediaControllerFuture.addListener(
            {
                val controller = mediaControllerFuture.get()
                controller.addListener(mediaItemListener)
                mediaController.value = controller
            },
            MoreExecutors.directExecutor()
        )
    }

    override fun getMediaController(): StateFlow<MediaController?> {
        return mediaController.asStateFlow()
    }

    override fun getCurrentMediaItemFlow(): StateFlow<MediaItem?> {
        return currentMediaItem.asStateFlow()
    }
}
