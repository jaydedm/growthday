import AVFoundation
import Daily
import SwiftUI

struct CameraControlsView: View {
    @Environment(DailyCallViewModel.self) private var model

    var body: some View {
        Button(action: {
            Task { await model.cameraButtonTapped() }
        }) {
            Image(systemName: model.camera.isMuted ? "video.slash" : "video")
                .font(.system(size: 24))
                .foregroundStyle(model.camera.isMuted ? Color.red : Color.neutral900, Color.neutral900)
        }
        .frame(width: 48, height: 48)
        .background(Color.neutral50)
        .cornerRadius(8)
    }
}

struct MicControlsView: View {
    @Environment(DailyCallViewModel.self) private var model

    var body: some View {
        Button(action: {
            Task { await model.microphoneButtonTapped() }
        }) {
            Image(systemName: model.microphone.isMuted ? "mic.slash" : "mic")
                .font(.system(size: 24))
                .foregroundStyle(model.microphone.isMuted ? Color.red : Color.neutral900, Color.neutral900)
        }
        .frame(width: 48, height: 48)
        .background(Color.neutral50)
        .cornerRadius(8)
    }
}
