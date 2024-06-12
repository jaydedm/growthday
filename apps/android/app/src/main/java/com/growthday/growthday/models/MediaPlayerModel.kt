package com.growthday.growthday.models

import android.content.Context
import androidx.annotation.OptIn
import androidx.lifecycle.MutableLiveData
import androidx.media3.common.C
import androidx.media3.common.MediaItem
import androidx.media3.common.PlaybackException
import androidx.media3.common.Player
import androidx.media3.common.Player.DISCONTINUITY_REASON_SEEK
import androidx.media3.common.Timeline
import androidx.media3.common.Tracks
import androidx.media3.common.util.UnstableApi
import androidx.media3.exoplayer.ExoPlayer
import androidx.media3.exoplayer.analytics.AnalyticsListener
import androidx.media3.session.MediaSession
import com.amplifyframework.datastore.generated.model.EntityImage
import com.amplifyframework.datastore.generated.model.EntityType
import com.growthday.growthday.services.analytics.AnalyticsService
import com.growthday.growthday.services.analytics.PlaybackEvent
import com.growthday.growthday.services.analytics.PlaybackEventType
import com.growthday.growthday.services.api.mutations.createRecentlyPlayed
import com.growthday.growthday.services.api.mutations.updateRecentlyPlayed
import com.growthday.growthday.services.api.GrowthDayAPI
import com.growthday.growthday.services.api.queries.listRecentlyPlayedByEntityId
import com.growthday.growthday.views.player.MediaPlayerUIState
import com.growthday.growthday.views.player.PlayerMode
import java.time.LocalDateTime
import java.util.UUID
import java.util.concurrent.TimeUnit


// TODO: PlaybackProgressModel - Will contain tools to manage playback progress and analytics triggers for playback events
object MediaPlayerModel {
    private val tag = "MediaPlayerModel"

    val isPlaying = MutableLiveData(false)
    val totalDuration = MutableLiveData(0L)
    val currentTime = MutableLiveData(0L)
    val bufferedPercentage = MutableLiveData(0)
    val playbackSpeed = MutableLiveData(PlaybackSpeedOptions.x1)
    val session = MutableLiveData<MediaSession?>(null)
    val currentMediaItem = MutableLiveData<MediaItem?>(null)
    private val totalFrameRate = MutableLiveData(0F)
    private val averageFrameRate = MutableLiveData(0)
    private val currentMediaItems = MutableLiveData<List<MediaItem?>>(listOf())
    private val isPaused = MutableLiveData(false)
    private val exoPlayer = MutableLiveData<ExoPlayer?>(null)
    private val isSeeking = MutableLiveData(false)
    private val isBuffering = MutableLiveData(false)
    private val bufferStartTimeMs = MutableLiveData<Long?>(null)
    private val elapsedBufferSec = MutableLiveData<Int?>(null)

    fun seekBack() {
        session.value?.player?.seekBack()
    }

    fun seekForward() {
        session.value?.player?.seekForward()
    }

    fun play() {
        session.value?.player?.play()
    }

    fun setPlaybackSpeed(speed: PlaybackSpeedOptions) {
        playbackSpeed.postValue(speed)
        session.value?.player?.setPlaybackSpeed(speed.value)
    }

    fun pause() {
        session.value?.player?.pause()
        isPaused.postValue(true)
        val playbackProperties = getPlaybackProperties(PlaybackEventType.PLAYBACK_PAUSED)
        playbackProperties?.let {
            AnalyticsService.track(
                PlaybackEvent(it)
            )
        }
    }

    fun initialize(context: Context, mediaItems: List<MediaItem?>) {
        val sessionId = UUID.randomUUID().toString()
        val player: ExoPlayer = exoPlayer.value ?: ExoPlayer.Builder(context).build().apply {
            addAnalyticsListener(getAnalyticsListener(this))
            playWhenReady = true
        }
        currentMediaItems.postValue(mediaItems.filterNotNull())
        player.addMediaItems(mediaItems.filterNotNull())
        player.prepare()
        val mediaSession = MediaSession.Builder(context, player).setId(sessionId).build()
        session.postValue(mediaSession)
        if (MediaPlayerUIState.isVisible.value == false) {
            MediaPlayerUIState.isVisible.postValue(true)
        }
    }

    fun destroy() {
        session.value?.player?.let {
            it.stop()
            it.release()
        }
        exoPlayer.value = null
    }

    fun reset() {
        session.value?.let {
            it.player.stop()
            it.player.clearMediaItems()
            it.release()
        }
        isPlaying.value = false
        totalDuration.value = 0L
        currentTime.value = 0L
        bufferedPercentage.value = 0
        playbackSpeed.value = PlaybackSpeedOptions.x1
        currentMediaItem.value = null
        currentMediaItems.value = emptyList()
        isPaused.value = false
        isSeeking.value = false
        isBuffering.value = false
        bufferStartTimeMs.value = null
        elapsedBufferSec.value = null
        totalFrameRate.value = 0F
        averageFrameRate.value = 0
        session.value = (null)
    }

    fun trackFrameRate() {
        session.value?.let {
            val playbackQuality = getPlaybackQuality(it.player.currentTracks.groups)
            totalFrameRate.value = totalFrameRate.value?.plus(playbackQuality.frameRate)
            currentTime.value?.let { time ->
                averageFrameRate.value = totalFrameRate.value?.div(time)?.toInt()
            }
        }
    }

//    suspend fun recordRecentlyPlayed() {
//        getRecentlyPlayedInput()?.let { input ->
//            listRecentlyPlayedByEntityId(input.entityId)?.apply {
//                if (this.isEmpty()) {
//                    createRecentlyPlayed(input)
//                } else {
//                    updateRecentlyPlayed(input)
//                }
//            }
//        }
//    }

//    private fun getRecentlyPlayedInput(): RecentlyPlayedInput? {
//        return currentMediaItem.value?.let {
//            it.localConfiguration?.tag?.let { tag ->
//                (tag as CustomTag).recentlyPlayedInput
//            }
//        }
//    }

    @OptIn(UnstableApi::class)
    private fun getAnalyticsListener(player: Player): AnalyticsListener {
        return object : AnalyticsListener {

            @OptIn(UnstableApi::class)
            override fun onTracksChanged(eventTime: AnalyticsListener.EventTime, tracks: Tracks) {
                super.onTracksChanged(eventTime, tracks)
                if (tracks.isEmpty) return
                currentTime.postValue(player.currentPosition.coerceAtLeast(0L))
                totalDuration.postValue(player.duration.coerceAtLeast(0L))
                currentMediaItem.value = player.currentMediaItem
            }

            @OptIn(UnstableApi::class)
            override fun onPlaybackStateChanged(
                eventTime: AnalyticsListener.EventTime,
                state: Int
            ) {
                super.onPlaybackStateChanged(eventTime, state)
                session.value?.let {
                    when (state) {
                        Player.STATE_READY -> {
                            if (isBuffering.value == true) {
                                isBuffering.value = false
                                bufferStartTimeMs.value?.let {
                                    elapsedBufferSec.value =
                                        ((System.currentTimeMillis() - it) / 1000).toInt()
                                }
                                getPlaybackProperties(PlaybackEventType.BUFFER_COMPLETED)?.let {
                                    AnalyticsService.track(
                                        PlaybackEvent(it)
                                    )
                                }
                                if (isSeeking.value == false) {
                                    elapsedBufferSec.value = 0
                                }
                            }
                            if (isSeeking.value == true) {
                                getPlaybackProperties(PlaybackEventType.SEEK_COMPLETED)?.let {
                                    AnalyticsService.track(
                                        PlaybackEvent(it)
                                    )
                                }
                            }
                            return
                        }

                        Player.STATE_BUFFERING -> {
                            bufferStartTimeMs.value = System.currentTimeMillis()
                            isPlaying.value = false
                            isBuffering.value = true
                            getPlaybackProperties(PlaybackEventType.BUFFER_STARTED)?.let {
                                AnalyticsService.track(
                                    PlaybackEvent(it)
                                )
                            }
                            return
                        }

                        Player.STATE_ENDED -> {
                            isPlaying.postValue(false)
                            val playbackProperties =
                                getPlaybackProperties(PlaybackEventType.PLAYBACK_COMPLETED)
                            playbackProperties?.let { props ->
                                AnalyticsService.track(
                                    PlaybackEvent(props)
                                )
                            }
                            return
                        }

                        Player.STATE_IDLE -> {
                            isPlaying.postValue(false)
                            return
                        }

                        else -> {}
                    }
                }
            }

            @OptIn(UnstableApi::class)
            override fun onPositionDiscontinuity(
                eventTime: AnalyticsListener.EventTime,
                oldPosition: Player.PositionInfo,
                newPosition: Player.PositionInfo,
                reason: Int
            ) {
                super.onPositionDiscontinuity(eventTime, oldPosition, newPosition, reason)
                currentTime.postValue(newPosition.positionMs.coerceAtLeast(0L))
                if (reason == DISCONTINUITY_REASON_SEEK) {
                    if (isSeeking.value == false) {
                        isSeeking.value = true
                        getPlaybackProperties(
                            eventType = PlaybackEventType.SEEK_STARTED,
                            positionOverride = (oldPosition.positionMs / 1000).toInt(),
                            seekPosition = (newPosition.positionMs / 1000).toInt(),
                        )?.let {
                            AnalyticsService.track(
                                PlaybackEvent(it)
                            )
                        }
                    }
                }
            }

            @OptIn(UnstableApi::class)
            override fun onIsPlayingChanged(
                eventTime: AnalyticsListener.EventTime,
                isPlaying: Boolean
            ) {
                super.onIsPlayingChanged(eventTime, isPlaying)
                MediaPlayerModel.isPlaying.postValue(isPlaying)

                if (totalDuration.value == 0L) {
                    totalDuration.postValue(
                        player.duration.coerceAtLeast(0L)
                    )
                }

                if (!isPlaying) {
                    return
                }

                if (isSeeking.value == true) {
                    isSeeking.value = false
                    elapsedBufferSec.value = 0
                    if (isPaused.value == false) return
                }

                val eventType = if (isPaused.value == true) {
                    isPaused.value = false
                    PlaybackEventType.PLAYBACK_RESUMED
                } else {
                    PlaybackEventType.PLAYBACK_STARTED
                }

                getPlaybackProperties(eventType)?.let { properties ->
                    AnalyticsService.track(PlaybackEvent(properties))
                }
            }

            override fun onPlaybackSuppressionReasonChanged(
                eventTime: AnalyticsListener.EventTime,
                playbackSuppressionReason: Int
            ) {
                val message = when (playbackSuppressionReason) {
                    0 -> "Unknown"
                    1 -> "Audio focus loss"
                    2 -> "Unsuitable Audio Route"
                    else -> "Unsuitable Audio Output"
                }
                super.onPlaybackSuppressionReasonChanged(eventTime, playbackSuppressionReason)
                getPlaybackProperties(
                    eventType = PlaybackEventType.PLAYBACK_INTERRUPTED,
                    method = message
                )?.let { properties ->
                    AnalyticsService.track(PlaybackEvent(properties))
                }
            }


            override fun onPlayerError(
                eventTime: AnalyticsListener.EventTime,
                error: PlaybackException
            ) {
                super.onPlayerError(eventTime, error)
                getPlaybackProperties(
                    eventType = PlaybackEventType.PLAYBACK_INTERRUPTED,
                    method = error.errorCodeName
                )?.let { properties ->
                    AnalyticsService.track(PlaybackEvent(properties))
                }
            }
        }
    }

    private fun getPlaybackProperties(
        eventType: PlaybackEventType,
        positionOverride: Int? = null,
        seekPosition: Int? = null,
        method: String? = null
    ): PlaybackProperties? {
        return session.value?.let { mediaSession ->
            val playbackQuality = getPlaybackQuality(mediaSession.player.currentTracks.groups)
            val playbackTime = getPlaybackTime(mediaSession.player)
            val currentMediaItem = mediaSession.player.currentMediaItem
            val videoPlayer =
                (currentMediaItem?.localConfiguration?.tag as? CustomTag)?.videoPlayer
                    ?: "unknown"
            val assetIDs: List<String> = currentMediaItems.value
                .orEmpty()
                .mapNotNull { item -> item?.mediaId }
            val props = PlaybackProperties(
                name = eventType.name,
                sessionId = mediaSession.id,
                contentAssetIDs = assetIDs.ifEmpty { null },
                position = positionOverride ?: playbackTime.positionWithAdTime,
                seekPosition = seekPosition,
                totalLength = playbackTime.totalLength,
                bitrate = playbackQuality.bitrate,
                frameRate = averageFrameRate.value ?: 0,
                videoPlayer = videoPlayer,
                sound = mediaSession.player.volume.toInt(), // TODO: Fetch via context, not exoplayer
                fullScreen = (MediaPlayerUIState.mode.value == PlayerMode.LandscapeFull),
                quality = playbackQuality.resolution,
                method = method,
                liveStream = playbackTime.isLive,
                playbackDelay = elapsedBufferSec.value ?: 0
            )
            props
        }
    }

    private fun getPlaybackTime(player: Player): PlaybackTime {
        val timeline = player.currentTimeline
        var totalLengthMs: Long? = 0L
        var positionWithAdTime = 0
        var isLive = false
        for (i in 0 until timeline.windowCount) {
            val window = timeline.getWindow(i, Timeline.Window())
            val windowDurationMs = if (window.durationMs != C.TIME_UNSET) window.durationMs else 0L
            if (timeline.windowCount == 1 && window.isLive()) {
                isLive = true
                totalLengthMs = null
                val windowStartTime =
                    if (window.windowStartTimeMs != C.TIME_UNSET) window.windowStartTimeMs else 0L
                val liveEdgeTimeMs = windowStartTime + windowDurationMs
                positionWithAdTime = ((liveEdgeTimeMs - player.currentPosition) / 1000).toInt()
                break
            } else {
                totalLengthMs = totalLengthMs?.plus(windowDurationMs)
                if (i == player.currentMediaItemIndex) {
                    positionWithAdTime = (
                        totalLengthMs?.minus(
                            windowDurationMs - player.currentPosition
                        )?.div(1000))?.toInt() ?: 0
                }
            }
        }
        val totalLength: Int? = totalLengthMs?.let { (it / 1000).toInt() }
        return PlaybackTime(isLive, totalLength, positionWithAdTime)
    }

    @OptIn(UnstableApi::class)
    private fun getPlaybackQuality(groups: List<Tracks.Group>): PlaybackQuality {
        for (i in groups.indices) {
            if (groups[i].isSelected && groups[i].length > 0) {
                val bitrate = (groups[i].getTrackFormat(0).bitrate / 1000)
                val framerate = groups[i].getTrackFormat(0).frameRate
                val quality = "${groups[i].getTrackFormat(0).height}p"
                return PlaybackQuality(
                    bitrate,
                    framerate,
                    quality
                )
            }
        }
        return PlaybackQuality(0, 0F, "unknown")

    }


    fun Long.toHourMinSecString(): String {
        return if (this == 0L) {
            "00:00"
        } else {
            val hours = TimeUnit.MILLISECONDS.toHours(this)
            val minutes = TimeUnit.MILLISECONDS.toMinutes(this) - TimeUnit.HOURS.toMinutes(hours)
            val seconds = TimeUnit.MILLISECONDS.toSeconds(this) - TimeUnit.MINUTES.toSeconds(
                TimeUnit.MILLISECONDS.toMinutes(this)
            )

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

    fun Long.toHourMinSecString(): String {
        val test = LocalDateTime.now()
        return if (this == 0L) {
            "00:00"
        } else {
            val hours = TimeUnit.MILLISECONDS.toHours(this)
            val minutes = TimeUnit.MILLISECONDS.toMinutes(this) - TimeUnit.HOURS.toMinutes(hours)
            val seconds = TimeUnit.MILLISECONDS.toSeconds(this) - TimeUnit.MINUTES.toSeconds(
                TimeUnit.MILLISECONDS.toMinutes(this)
            )

            if (hours > 0) {
                String.format("%02d:%02d:%02d", hours, minutes, seconds)
            } else {
                String.format("%02d:%02d", minutes, seconds)
            }
        }
    }
}

data class CustomTag(
    val videoPlayer: String,
    var shareUrl: String? = null,
    var recentlyPlayedInput: RecentlyPlayedInput? = null
)

data class RecentlyPlayedInput(
    val entityId: String, // slugId
    val entityType: EntityType,
    val images: List<EntityImage>?,
    val lastPlayedAt: LocalDateTime
)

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
    val isLive: Boolean,
    val totalLength: Int?,
    val positionWithAdTime: Int
)
