import Daily
import AVFoundation

public struct DailyCallCamera: Equatable {
    public enum FacingMode: Equatable {
        case user
        case environment
    }

    public let video: DailyCallMuteState
    public let mode: FacingMode
    public var isMuted: Bool { video == .muted }

    public init(video: DailyCallMuteState, mode: FacingMode) {
        self.video = video
        self.mode = mode
    }
}

extension DailyCallCamera.FacingMode {
    public init(_ camera: CameraInputSettings) {
        switch camera.settings.facingMode {
        case .user:
            self = .user
        case .environment:
            self = .environment
        @unknown default:
            fatalError("Unexpected facing mode: \(camera.settings.facingMode).")
        }
    }
}

extension DailyCallCamera {
    public init(
        _ settings: CameraInputSettings,
        status: AVAuthorizationStatus = AVCaptureDevice.authorizationStatus(for: .video)
    ) {
        self.video = DailyCallMuteState(settings, status: status)
        self.mode = FacingMode(settings)
    }
}
