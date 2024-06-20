package com.growthday.growthday.services

import android.content.Intent
import androidx.annotation.OptIn
import androidx.media3.common.util.UnstableApi
import androidx.media3.exoplayer.ExoPlayer
import androidx.media3.session.MediaSession
import androidx.media3.session.MediaSessionService
import com.growthday.growthday.models.mediaPlayer.MediaPlaybackStatusListener
import com.growthday.growthday.models.mediaPlayer.MediaPlayerAnalyticsListener
import com.growthday.growthday.models.mediaPlayer.MediaPlayerProgressListener
import java.util.UUID

class MediaPlayerService : MediaSessionService() {
    companion object {
        var mediaSession: MediaSession? = null
    }

    override fun onGetSession(controllerInfo: MediaSession.ControllerInfo): MediaSession? =
        mediaSession

    @OptIn(UnstableApi::class)
    override fun onCreate() {
        super.onCreate()
        val sessionId = UUID.randomUUID().toString()
        val player = ExoPlayer.Builder(this).build()
        player.addListener(MediaPlaybackStatusListener())
        player.addListener(MediaPlayerProgressListener(player))
        player.addAnalyticsListener(MediaPlayerAnalyticsListener(player))
        mediaSession = MediaSession.Builder(this, player).setId(sessionId).build()
    }

    @OptIn(UnstableApi::class)
    override fun onTaskRemoved(rootIntent: Intent?) {
        mediaSession?.run {
            player.release()
            release()
            mediaSession = null
        }
        stopForeground(STOP_FOREGROUND_REMOVE)
        stopSelf()
        super.onTaskRemoved(rootIntent)
    }

    @OptIn(UnstableApi::class)
    override fun onDestroy() {
        mediaSession?.run {
            player.release()
            release()
            mediaSession = null
        }
        stopForeground(STOP_FOREGROUND_REMOVE)
        stopSelf()
        super.onDestroy()
    }
}
