import SwiftUI
import Daily

@Observable
final class DailyCallClientState {
    var url: URL?
    var callState: CallState
    var camera: DailyCallCamera
    var microphone: DailyCallMicrophone
    var participants: DailyCallParticipants
    
    init(
        url: URL? = nil,
        callState: CallState,
        camera: DailyCallCamera,
        microphone: DailyCallMicrophone,
        participants: DailyCallParticipants
    ) {
        self.url = url
        self.callState = callState
        self.camera = camera
        self.microphone = microphone
        self.participants = participants
    }
}
