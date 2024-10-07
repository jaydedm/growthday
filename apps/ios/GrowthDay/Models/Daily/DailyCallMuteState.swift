import Daily
import AVFoundation

public enum DailyCallMuteState: Equatable {
    case muted
    case unmuted
}

extension DailyCallMuteState {
    init(
        _ settings: CameraInputSettings,
        status: AVAuthorizationStatus
    ) {
        switch (settings.isEnabled, status) {
        case (true, .authorized):
            self = .unmuted

        case (_, _):
            self = .muted
        }
    }

    init(
        _ settings: MicrophoneInputSettings,
        status: AVAuthorizationStatus
    ) {
        switch (settings.isEnabled, status) {
        case (true, .authorized):
            self = .unmuted

        case (_, _):
            self = .muted
        }
    }
}
