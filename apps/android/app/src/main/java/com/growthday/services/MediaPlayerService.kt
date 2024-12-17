package com.growthday.services

import android.app.PendingIntent
import android.content.Intent
import android.widget.Toast
import androidx.annotation.OptIn
import androidx.lifecycle.MutableLiveData
import androidx.media3.cast.CastPlayer
import androidx.media3.cast.SessionAvailabilityListener
import androidx.media3.common.PlaybackException
import androidx.media3.common.Player
import androidx.media3.common.util.Log
import androidx.media3.common.util.UnstableApi
import androidx.media3.exoplayer.ExoPlayer
import androidx.media3.session.MediaSession
import androidx.media3.session.MediaSessionService
import com.google.android.gms.cast.framework.CastContext
import com.growthday.MainActivity
import com.growthday.domain.repository.RecentlyPlayedRepository
import com.growthday.domain.usecase.BrickMediaUseCase
import com.growthday.domain.usecase.GetDashboardCardItemByEntityIdUseCase
import com.growthday.domain.usecase.GetMediaControllerUseCase
import com.growthday.domain.usecase.IsMediaBrickedUseCase
import com.growthday.domain.usecase.TrackGrowthLoopStepEventUseCase
import com.growthday.domain.usecase.UpsertGrowthLoopProgressUseCase
import com.growthday.models.mediaPlayer.CastPlayerProgressListener
import com.growthday.models.mediaPlayer.CastPlayerStatusListener
import com.growthday.models.mediaPlayer.ExoPlayerProgressListener
import com.growthday.models.mediaPlayer.ExoPlayerStatusListener
import com.growthday.models.mediaPlayer.GrowthLoopProgressListener
import com.growthday.models.mediaPlayer.MediaPlayerAnalyticsListener
import com.growthday.models.mediaPlayer.PlayNBrickListener
import com.growthday.models.mediaPlayer.ViewerHeartbeatListener
import dagger.hilt.android.AndroidEntryPoint
import java.util.UUID
import javax.inject.Inject

private const val TAG = "MediaPlayerService"

@AndroidEntryPoint
class MediaPlayerService : MediaSessionService() {
    @Inject
    lateinit var recentlyPlayedRepository: RecentlyPlayedRepository

    @Inject
    lateinit var getDashboardCardByEntityId: GetDashboardCardItemByEntityIdUseCase

    @Inject
    lateinit var upsertGrowthLoopProgress: UpsertGrowthLoopProgressUseCase

    @Inject
    lateinit var trackGrowthLoopStepEventUseCase: TrackGrowthLoopStepEventUseCase

    @Inject
    lateinit var isMediaBricked: IsMediaBrickedUseCase

    @Inject
    lateinit var brickMedia: BrickMediaUseCase

    @Inject
    lateinit var getMediaControllerUseCase: GetMediaControllerUseCase

    private var exoPlayer: Player? = null
    private var castPlayer: Player? = null
    private var currentPlayer: Player? = null
    private val maxRetryCount = 3
    private var retryCount = 0

    companion object {
        var mediaSession: MediaSession? = null
        val isCasting = MutableLiveData(false)
        lateinit var castPlayerProgressListener: CastPlayerProgressListener
        lateinit var castPlayerStatusListener: CastPlayerStatusListener
        lateinit var exoPlayerProgressListener: ExoPlayerProgressListener
        lateinit var exoPlayerStatusListener: ExoPlayerStatusListener
    }

    override fun onGetSession(controllerInfo: MediaSession.ControllerInfo): MediaSession? =
        mediaSession

    @OptIn(UnstableApi::class)
    override fun onCreate() {
        super.onCreate()
        val sessionId = UUID.randomUUID().toString()
        val pendingIntent = createPendingIntent()

        initExoPlayer()
        initCastPlayer()

        exoPlayer?.let {
            mediaSession = MediaSession.Builder(this, it)
                .setId(sessionId)
                .setSessionActivity(pendingIntent)
                .build()
            currentPlayer = it
        }
    }

    private fun createPendingIntent(): PendingIntent {
        val intent = Intent(this, MainActivity::class.java)
        intent.flags = Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP
        val pendingIntent = PendingIntent.getActivity(
            this,
            0,
            intent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
        return pendingIntent
    }

    @OptIn(UnstableApi::class)
    private fun initExoPlayer() {
        try {
            val player = ExoPlayer.Builder(this).build()
            exoPlayerProgressListener = ExoPlayerProgressListener(
                recentlyPlayedRepository = recentlyPlayedRepository,
                player = player
            )
            player.addListener(
                GrowthLoopProgressListener(
                    upsertGrowthLoopProgress = upsertGrowthLoopProgress,
                    getDashboardCardByEntityId = getDashboardCardByEntityId,
                    trackGrowthLoopStepEvent = trackGrowthLoopStepEventUseCase,
                    player = player
                )
            )
            exoPlayerStatusListener = ExoPlayerStatusListener()
            player.addListener(ViewerHeartbeatListener(player))
            player.addListener(exoPlayerStatusListener)
            player.addListener(exoPlayerProgressListener)
            player.addAnalyticsListener(MediaPlayerAnalyticsListener(player))
            player.addListener(
                PlayNBrickListener(
                    getMediaControllerUseCase = getMediaControllerUseCase,
                    brickMedia = brickMedia,
                    isMediaBricked = isMediaBricked,
                    player
                )
            )
            // Add error handling and retry logic
            player.addListener(object : Player.Listener {
                override fun onPlayerError(error: PlaybackException) {
                    handlePlaybackError(player, error)
                }
            })
            exoPlayer = player
        } catch (e: IllegalStateException) {
            Log.e(TAG, "IllegalStateException during ExoPlayer initialization", e)
        } catch (e: RuntimeException) {
            Log.e(TAG, "RuntimeException during ExoPlayer initialization", e)
        } catch (e: Exception) {
            Log.e(TAG, "Unexpected error during ExoPlayer initialization", e)
        }
    }

    private fun handlePlaybackError(player: ExoPlayer, error: PlaybackException) {
        if (retryCount < maxRetryCount) {
            retryCount++
            val retryDelay = (5000L * retryCount) // Exponential backoff delay

            // Retry playback after delay
            android.os.Handler(mainLooper).postDelayed({
                recoverPlayback(player)
            }, retryDelay)
        } else {
            android.os.Handler(mainLooper).post {
                Toast.makeText(this, "Playback failed.. Please try again later.", Toast.LENGTH_LONG).show()
            }
        }
    }

    private fun recoverPlayback(player: ExoPlayer) {
        val currentMediaItem = player.currentMediaItem
        val playbackPosition = player.currentPosition

        if (currentMediaItem != null) {
            player.setMediaItem(currentMediaItem)
            player.seekTo(playbackPosition)
            player.prepare()
            player.play()
            retryCount = 0
        }
    }

    @OptIn(UnstableApi::class)
    private fun initCastPlayer() {
        try {
            val castContext = CastContext.getSharedInstance(this)
            val player = CastPlayer(castContext).apply {
                castPlayerProgressListener = CastPlayerProgressListener(
                    recentlyPlayedRepository = recentlyPlayedRepository,
                    player = this@apply
                )
                castPlayerStatusListener = CastPlayerStatusListener()
                addListener(
                    GrowthLoopProgressListener(
                        upsertGrowthLoopProgress = upsertGrowthLoopProgress,
                        getDashboardCardByEntityId = getDashboardCardByEntityId,
                        trackGrowthLoopStepEvent = trackGrowthLoopStepEventUseCase,
                        player = this@apply
                    )
                )
                addListener(ViewerHeartbeatListener(this))
                addListener(castPlayerStatusListener)
                addListener(castPlayerProgressListener)

                setSessionAvailabilityListener(
                    object : SessionAvailabilityListener {
                        override fun onCastSessionAvailable() {
                            switchToPlayer(this@apply)
                            isCasting.postValue(true)
                        }

                        override fun onCastSessionUnavailable() {
                            exoPlayer?.let {
                                switchToPlayer(it)
                                isCasting.postValue(false)
                            }
                        }
                    }
                )
            }
            castPlayer = player
        } catch (e: IllegalStateException) {
            Log.e(TAG, "IllegalStateException during CastPlayer initialization", e)
        } catch (e: RuntimeException) {
            Log.e(TAG, "RuntimeException during CastPlayer initialization", e)
        } catch (e: Exception) {
            Log.e(TAG, "Unexpected error during CastPlayer initialization", e)
        }
    }

    @OptIn(UnstableApi::class)
    private fun switchToPlayer(newPlayer: Player) {
        // TODO: Pass all currentMediaItems between players; prune completed items
        currentPlayer?.let { oldPlayer ->
            if (oldPlayer is CastPlayer) {
                newPlayer.playWhenReady = false
            } else {
                // SWITCHING TO CAST PLAYER
                oldPlayer.currentMediaItem?.let {
                    newPlayer.setMediaItem(it)
                }
                newPlayer.playWhenReady = oldPlayer.playWhenReady
                oldPlayer.stop()
            }

            newPlayer.prepare()
            mediaSession?.player = newPlayer
            currentPlayer = newPlayer
        }
    }

    override fun onTaskRemoved(rootIntent: Intent?) {
        releaseResources()
        super.onTaskRemoved(rootIntent)
    }

    override fun onDestroy() {
        releaseResources()
        super.onDestroy()
    }

    private fun releaseResources() {
        mediaSession?.run {
            player.release()
            release()
        }
        exoPlayer?.release()
        castPlayer?.release()
        mediaSession = null
        exoPlayer = null
        castPlayer = null
        stopForeground(STOP_FOREGROUND_REMOVE)
        stopSelf()
    }
}
