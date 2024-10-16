import SwiftUI

@MainActor
@Observable
final class DailyCallViewModel {
    private let manager: DailyCallManageable
    var isInCall: Bool = false

    private(set) var camera: DailyCallCamera
    private(set) var microphone: DailyCallMicrophone
    private(set) var participantsCount: Int = 1

    private(set) var entity: Entity?
    private(set) var meetup: Meetup?
    private(set) var roomURL: URL?
    private(set) var token: String
    private(set) var duration: Int
    private(set) var isHost: Bool
    private(set) var shareUrl: String?

    private(set) var isJoining: Bool = false
    var isParticipantListPresented = false

    init(manager: DailyCallManageable, entity: Entity? = nil,  meetup: Meetup? = nil, roomURL: URL? = nil, token: String = "", duration: Int = 0, isHost: Bool = false, shareUrl: String? = nil) {
        self.manager = manager
        self.isInCall = [.joining, .joined].contains(manager.callState)
        self.participantsCount = manager.participants.count
        self.camera = manager.camera
        self.microphone = manager.microphone

        self.entity = entity
        self.meetup = meetup
        self.roomURL = roomURL
        self.token = token
        self.duration = duration
        self.isHost = isHost
        self.shareUrl = shareUrl
    }

  func leaveButtonTapped() {
        manager.leave()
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

    func joinButtonTapped() {
        if let roomURL {
            manager.join(url: roomURL, token: token)
        }
        isJoining = true
    }
}
