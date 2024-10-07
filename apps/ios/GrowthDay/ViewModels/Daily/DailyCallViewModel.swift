import SwiftUI

@MainActor
@Observable
final class DailyCallViewModel {
    private let manager: DailyCallManageable

    private(set) var camera: DailyCallCamera
    private(set) var microphone: DailyCallMicrophone

    init(manager: DailyCallManageable) {
        self.manager = manager
        self.camera = manager.camera
        self.microphone = manager.microphone
    }


   func cameraButtonTapped() async {
       guard await manager.isAuthorized(for: .video) else {
           openSettings()
           return
       }
       manager.toggleCamera(camera)
   }

   func microphoneButtonTapped() async {
       guard await manager.isAuthorized(for: .audio) else {
           openSettings()
           return
       }
       manager.toggleMicrophone(microphone)
   }

   // Opens the app settings in case of missing permissions
   private func openSettings() {
       guard let url = URL(string: UIApplication.openSettingsURLString) else { return }
       UIApplication.shared.open(url)
   }
}
