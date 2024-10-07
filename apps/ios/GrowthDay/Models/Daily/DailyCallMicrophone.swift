import Daily
import AVFoundation

public struct DailyCallMicrophone: Equatable {
    public let audio: DailyCallMuteState
    public var isMuted: Bool { audio == .muted }
    public init(audio: DailyCallMuteState) {
        self.audio = audio
    }
}

extension DailyCallMicrophone {
    public init(
        _ settings: MicrophoneInputSettings,
        status: AVAuthorizationStatus = AVCaptureDevice.authorizationStatus(for: .audio)
    ) {
        self.audio = DailyCallMuteState(settings, status: status)
    }
}
