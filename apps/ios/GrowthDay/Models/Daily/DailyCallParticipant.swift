import Daily
import SwiftUI

public struct DailyCallParticipant: Hashable, Identifiable {
    enum Constants {
        static let defaultUsername: String = "Guest"
    }

    public let id: AnyHashable

    public let participantId: Daily.ParticipantID

    public internal(set) var username: String

    public internal(set) var userID: String?

    public var hasPresence: Bool?

    public var canSend: Set<Daily.CanSendPermission>?

    public var canAdmin: Set<Daily.CanAdminPermission>?

    public let isOwner: Bool

    public let isLocal: Bool

    public let hasAudio: Bool

    public let hasVideo: Bool

    public let isVideoMirrored: Bool

    public let isSharingScreen: Bool

    public let videoTrack: VideoTrack?

    public let screenTrack: VideoTrack?

    public var videoScaleMode: VideoView.VideoScaleMode { isLocal ? .fit : .fill }
}

extension DailyCallParticipant {
    /// Makes a call participant for the specified `Participant`.
    ///
    /// - Parameters:
    ///   - participant: the `Participant` from which to make a `DailyCallParticipant`.
    ///   - camera: the camera settings from which to obtain the `MediaTrackFacingMode`.
    init(_ participant: Participant, camera: CameraInputSettings) {
        // Only use the screen track if it is `playable`.
        let screenTrack = participant.media.flatMap { media in
            media.screenVideo.state == .playable ? media.screenVideo.track : nil
        }

        // Only use the camera track if it is `playable`.
        let cameraTrack = participant.media.flatMap { media in
            media.camera.state == .playable ? media.camera.track : nil
        }

        let videoTrack =  cameraTrack

        self.id = participant.id
        self.participantId = participant.id

        if let username = participant.info.username, !username.isEmpty {
            self.username = username
        } else {
            self.username = Constants.defaultUsername
        }
        self.isLocal = participant.info.isLocal
        self.isOwner = participant.info.isOwner
        self.userID = participant.info.userID
        self.hasPresence = participant.info.permissions?.hasPresence
        self.canSend = participant.info.permissions?.canSend
        self.canAdmin = participant.info.permissions?.canAdmin

        // Only indicate this participant has audio if the `microphone` is `playable`.
        self.hasAudio = participant.media?.microphone.state == .playable

        self.videoTrack = videoTrack
        self.hasVideo = videoTrack != nil

        // Video for the local participant is only mirrored when the camera is in user facing mode.
        self.isVideoMirrored = participant.info.isLocal && camera.settings.facingMode == .user

        self.isSharingScreen = screenTrack != nil

        self.screenTrack = screenTrack


    }
}


extension VideoTrack: @retroactive Hashable {
    public func hash(into hasher: inout Hasher) {
        hasher.combine(id)
        hasher.combine(isEnabled)
    }
}
