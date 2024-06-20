package com.growthday.growthday.models.mediaPlayer

import androidx.annotation.OptIn
import androidx.media3.common.MediaItem
import androidx.media3.common.PlaybackException
import androidx.media3.common.Player
import androidx.media3.common.util.UnstableApi
import androidx.media3.exoplayer.analytics.AnalyticsListener
import com.growthday.growthday.extensions.getCurrentMediaItems
import com.growthday.growthday.extensions.getCustomMetadata
import com.growthday.growthday.extensions.getPlaybackQuality
import com.growthday.growthday.extensions.getPlaybackTime
import com.growthday.growthday.services.MediaPlayerService
import com.growthday.growthday.services.analytics.AnalyticsService
import com.growthday.growthday.services.analytics.PlaybackEvent
import com.growthday.growthday.services.analytics.PlaybackEventType
import com.growthday.growthday.views.player.MediaPlayerUIState
import com.growthday.growthday.views.player.PlayerMode

@UnstableApi
/**
 * [MediaPlayerAnalyticsListener] is responsible for tracking and logging various playback events
 * and states using the [AnalyticsListener] interface provided by ExoPlayer. This includes buffering, seeking,
 * playback state changes, and errors. Events are handled by the [AnalyticsService].
 *
 * @property player The [Player] instance to which this listener is attached.
 */
class MediaPlayerAnalyticsListener(private val player: Player) : AnalyticsListener {
    private var isBuffering = false
    private var bufferStartTimeMs: Long? = null
    private var elapsedBufferSec: Int = 0
    private var averageFrameRate: Int = 0
    private var isSeeking = false
    private var isPlaying = false
    private var isPaused = false

    companion object {
        var instance: MediaPlayerAnalyticsListener? = null
        private fun registerInstance(instance: MediaPlayerAnalyticsListener) {
            Companion.instance = instance
        }
    }

    init {
        registerInstance(this)
    }

    /**
     * Resets the internal state of the analytics listener.
     */
    fun reset() {
        isBuffering = false
        bufferStartTimeMs = null
        elapsedBufferSec = 0
        averageFrameRate = 0
        isSeeking = false
        isPlaying = false
    }

    /**
     * Called when a media item transition occurs.
     * Resets the internal state of the analytics listener during the transition.
     *
     * @param eventTime The event time.
     * @param mediaItem The new media item.
     * @param reason The reason for the media item transition.
     */
    override fun onMediaItemTransition(
        eventTime: AnalyticsListener.EventTime,
        mediaItem: MediaItem?,
        reason: Int
    ) {
        super.onMediaItemTransition(eventTime, mediaItem, reason)
        if (mediaItem == null) {
            reset()
        }
    }

    /**
     * Called when the playback state changes.
     * Handles the four playback states: [Player.STATE_READY], [Player.STATE_BUFFERING], [Player.STATE_ENDED], and [Player.STATE_IDLE].
     *
     * @param eventTime The event time.
     * @param state The new playback state.
     */
    @OptIn(UnstableApi::class)
    override fun onPlaybackStateChanged(
        eventTime: AnalyticsListener.EventTime,
        state: Int
    ) {
        super.onPlaybackStateChanged(eventTime, state)
        when (state) {
            Player.STATE_READY -> handlePlaybackStateReady()
            Player.STATE_BUFFERING -> handlePlaybackStateBuffering()
            Player.STATE_ENDED -> handlePlaybackStateEnded()
            Player.STATE_IDLE -> {
                isPlaying = false
                return
            }

            else -> {}
        }
    }

    /**
     * Called when a position discontinuity occurs (ie, seek).
     *
     * @param eventTime The event time.
     * @param oldPosition The previous playback position.
     * @param newPosition The new playback position.
     * @param reason The reason for the position discontinuity.
     */
    @OptIn(UnstableApi::class)
    override fun onPositionDiscontinuity(
        eventTime: AnalyticsListener.EventTime,
        oldPosition: Player.PositionInfo,
        newPosition: Player.PositionInfo,
        reason: Int
    ) {
        super.onPositionDiscontinuity(eventTime, oldPosition, newPosition, reason)
        if (reason == Player.DISCONTINUITY_REASON_SEEK) {
            handleSeekStartedEvent(oldPosition, newPosition)
        }
    }

    /**
     * Called when the playing state changes.
     *
     * @param eventTime The event time.
     * @param isPlaying The new playing state.
     */
    @OptIn(UnstableApi::class)
    override fun onIsPlayingChanged(
        eventTime: AnalyticsListener.EventTime,
        isPlaying: Boolean
    ) {
        super.onIsPlayingChanged(eventTime, isPlaying)
        handleIsPlayingChangedEvent(isPlaying)
    }

    /**
     * Called when the playback suppression reason changes.
     *
     * @param eventTime The event time.
     * @param playbackSuppressionReason The new playback suppression reason.
     * @see [AnalyticsListener.onPlaybackSuppressionReasonChanged]
     */
    @OptIn(UnstableApi::class)
    override fun onPlaybackSuppressionReasonChanged(
        eventTime: AnalyticsListener.EventTime,
        playbackSuppressionReason: Int
    ) {
        super.onPlaybackSuppressionReasonChanged(eventTime, playbackSuppressionReason)
        trackPlaybackSuppressionEvent(playbackSuppressionReason)
    }

    /**
     * Called when a player error occurs.
     *
     * @param eventTime The event time.
     * @param error The playback exception.
     * @see [AnalyticsListener.onPlayerError]
     */
    @OptIn(UnstableApi::class)
    override fun onPlayerError(
        eventTime: AnalyticsListener.EventTime,
        error: PlaybackException
    ) {
        super.onPlayerError(eventTime, error)
        trackPlayerError(error)
    }

    /**
     * Records analytics events when [isPlaying] changes,
     * and updates specific internal state items accordingly.
     *
     * @param isPlaying The new playing state.
     */
    private fun handleIsPlayingChangedEvent(isPlaying: Boolean) {
        this.isPlaying = isPlaying

        if (!isPlaying) {
            return
        }

        if (isSeeking) {
            isSeeking = false
            elapsedBufferSec = 0
            if (!isPaused) return
        }

        val eventType = if (isPaused) {
            isPaused = false
            PlaybackEventType.PLAYBACK_RESUMED
        } else {
            PlaybackEventType.PLAYBACK_STARTED
        }

        getPlaybackProperties(eventType).let { properties ->
            AnalyticsService.track(PlaybackEvent(properties))
        }
    }

    /**
     * Records the seek started Analytics event and updates the internal state accordingly.
     *
     * @param oldPosition The previous playback position.
     * @param newPosition The new playback position.
     */
    private fun handleSeekStartedEvent(
        oldPosition: Player.PositionInfo,
        newPosition: Player.PositionInfo
    ) {
        if (!isSeeking) {
            isSeeking = true
            getPlaybackProperties(
                eventType = PlaybackEventType.SEEK_STARTED,
                positionOverride = (oldPosition.positionMs / 1000).toInt(),
                seekPosition = (newPosition.positionMs / 1000).toInt(),
            ).let {
                AnalyticsService.track(
                    PlaybackEvent(it)
                )
            }
        }
    }

    /**
     * Tracks the playback suppression Analytics event.
     *
     * @param playbackSuppressionReason The playback suppression reason.
     */
    private fun trackPlaybackSuppressionEvent(playbackSuppressionReason: Int) {
        val message = when (playbackSuppressionReason) {
            0 -> "Unknown"
            1 -> "Audio focus loss"
            2 -> "Unsuitable Audio Route"
            else -> "Unsuitable Audio Output"
        }
        getPlaybackProperties(
            eventType = PlaybackEventType.PLAYBACK_INTERRUPTED,
            method = message
        ).let { properties ->
            AnalyticsService.track(PlaybackEvent(properties))
        }
    }

    /**
     * Tracks the player error Analytics event.
     *
     * @param error The playback exception.
     */
    private fun trackPlayerError(error: PlaybackException) {
        getPlaybackProperties(
            eventType = PlaybackEventType.PLAYBACK_INTERRUPTED,
            method = error.errorCodeName
        ).let { properties ->
            AnalyticsService.track(PlaybackEvent(properties))
        }
    }

    /**
     * Invoked when Player state changes to [Player.STATE_READY]
     * If isSeeking, records the [PlaybackEventType.SEEK_COMPLETED] analytics event
     * If isBuffering, updates buffering status in internal state and records [elapsedBufferSec]
     */
    private fun handlePlaybackStateReady() {
        if (isBuffering) {
            isBuffering = false
            bufferStartTimeMs?.let {
                elapsedBufferSec = ((System.currentTimeMillis() - it) / 1000).toInt()
            }
            if (!isSeeking) {
                elapsedBufferSec = 0
            }
        }
        if (isSeeking) {
            getPlaybackProperties(PlaybackEventType.SEEK_COMPLETED).let {
                AnalyticsService.track(
                    PlaybackEvent(it)
                )
            }
        }
        return
    }

    /**
     * Invoked when Player state changes to [Player.STATE_BUFFERING]
     * Sets [isPlaying] to false and [isBuffering] to true
     * Records the [PlaybackEventType.BUFFER_STARTED] analytics event
     */
    private fun handlePlaybackStateBuffering() {
        bufferStartTimeMs = System.currentTimeMillis()
        isPlaying = false
        isBuffering = true
        getPlaybackProperties(PlaybackEventType.BUFFER_STARTED).let {
            AnalyticsService.track(
                PlaybackEvent(it)
            )
        }
        return
    }

    /**
     * Invoked when Player state changes to [Player.STATE_ENDED]
     * Sets [isPlaying] to false and records the [PlaybackEventType.PLAYBACK_COMPLETED] analytics event
     */
    private fun handlePlaybackStateEnded() {
        isPlaying = false
        getPlaybackProperties(PlaybackEventType.PLAYBACK_COMPLETED).let {
            AnalyticsService.track(
                PlaybackEvent(it)
            )
        }
        return
    }

    /**
     * Sets the internal [isPaused] state item to true records the
     * pause event via [AnalyticsService].
     */
    fun handlePauseEvent() {
        isPaused = true
        getPlaybackProperties(PlaybackEventType.PLAYBACK_PAUSED).let {
            AnalyticsService.track(
                PlaybackEvent(it)
            )
        }
    }

    /**
     * Retrieves the properties required for all media player events from the current [Player] instance.
     *
     * @param eventType The type of playback event.
     * @param positionOverride Optional override for the playback position.
     * @param seekPosition Optional seek position.
     * @param method Optional method or reason for the event.
     * @return A [PlaybackProperties] object with the current playback session details.
     */
    @OptIn(UnstableApi::class)
    private fun getPlaybackProperties(
        eventType: PlaybackEventType,
        positionOverride: Int? = null,
        seekPosition: Int? = null,
        method: String? = null
    ): PlaybackProperties {
        player.apply {
            val playbackQuality = getPlaybackQuality()
            val playbackTime =
                currentTimeline.getPlaybackTime(currentMediaItemIndex, currentPosition)
            val videoPlayer = currentMediaItem?.getCustomMetadata()?.videoPlayer?.name?.split("_")
                ?.first()?.lowercase()
                ?: "unknown"
            val assetIDs: List<String> = getCurrentMediaItems().map { item -> item.mediaId }
            val mediaSessionId = MediaPlayerService.mediaSession?.id
            val props = PlaybackProperties(
                name = eventType.name,
                sessionId = mediaSessionId ?: "unknown",
                contentAssetIDs = assetIDs.ifEmpty { null },
                position = positionOverride ?: playbackTime.positionWithAdTime,
                seekPosition = seekPosition,
                totalLength = playbackTime.totalLength,
                bitrate = playbackQuality.bitrate,
                frameRate = averageFrameRate, // TODO: Framerate needs to be tracked properly
                videoPlayer = videoPlayer,
                sound = player.volume.toInt(),
                fullScreen = (MediaPlayerUIState.mode.value == PlayerMode.LandscapeFull),
                quality = playbackQuality.resolution,
                method = method,
                liveStream = player.isCurrentMediaItemLive,
                playbackDelay = elapsedBufferSec
            )
            return props
        }
    }
}

data class PlaybackProperties(
    val name: String,
    val sessionId: String,
    val contentAssetIDs: List<String>?,
    val position: Int,
    val seekPosition: Int?,
    val totalLength: Int?,
    val bitrate: Int,
    val frameRate: Int,
    val videoPlayer: String,
    val sound: Int,
    val fullScreen: Boolean,
    val quality: String,
    val method: String?,
    val liveStream: Boolean,
    val playbackDelay: Int?
)

data class PlaybackQuality(
    val bitrate: Int,
    val frameRate: Float,
    val resolution: String
)

data class PlaybackTime(
    val totalLength: Int?,
    val positionWithAdTime: Int
)
