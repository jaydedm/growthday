package com.growthday.models.mediaPlayer

data class PlaybackProperties(
    val name: String,
    val sessionId: String,
    val recommendationId: String?,
    val contentAssetID: String,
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
