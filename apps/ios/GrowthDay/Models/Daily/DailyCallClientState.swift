import SwiftUI
import Daily

@Observable
final class DailyCallClientState {
    var url: URL?
    var callState: CallState
    var camera: DailyCallCamera
    var microphone: DailyCallMicrophone

    init(
        url: URL? = nil,
        callState: CallState,
        camera: DailyCallCamera ,
        microphone: DailyCallMicrophone 
    ) {
        self.url = url
        self.callState = callState
        self.camera = camera
        self.microphone = microphone
    }
}
