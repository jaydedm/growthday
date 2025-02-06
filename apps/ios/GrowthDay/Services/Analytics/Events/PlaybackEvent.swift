import SwiftUI

struct PlaybackEvent: Trackable {
    let name: String
    let sessionId: String
    let contentAssetID: String
    let title: String
    let entityId: String
    let entityType: String
    let position: Int
    let seekPosition: Int?
    let totalLength: Int
    let bitrate: Int
    let frameRate: Int
    let videoPlayer: String
    let sound: Int
    let fullScreen: Bool
    let quality: String
    let method: String?
    let liveStream: Bool
    let playbackDelay: Int
    let recommendationId: String

    var eventName: String {
        return name
    }

    var properties: [String: Any] {
        return buildRudderProperties()
    }

    func buildRudderProperties() -> [String: Any] {
        var dict: [String: Any] = [
            "session_id": sessionId,
            "interactionSessionId": recommendationId,
            "content_asset_id": contentAssetID,
            "position": position,
            "total_length": totalLength,
            "bitrate": bitrate,
            "framerate": frameRate,
            "video_player": videoPlayer,
            "sound": sound,
            "full_screen": fullScreen,
            "quality": quality,
            "livestream": liveStream,
            "playback_delay": playbackDelay,
            "title": title,
            "entity_id": entityId,
            "entity_type": entityType,
            "method": method
        ]

        return dict
    }
}

enum MediaPlaybackEventType: String {
    case playbackStarted         = "Playback Started"
    case playbackPaused          = "Playback Paused"
    case playbackResumed         = "Playback Resumed"
    case playbackSeekStarted     = "Playback Seek Started"
    case playbackSeekCompleted   = "Playback Seek Completed"
    case playbackInterrupted     = "Playback Interrupted"
    case playbackBufferStarted   = "Playback Buffer Started"
    case playbackBufferCompleted = "Playback Buffer Completed"
    case playbackCompleted       = "Playback Completed"
}
