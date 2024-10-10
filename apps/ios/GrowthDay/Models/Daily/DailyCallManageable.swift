import AVFoundation
import Daily

@MainActor
public protocol DailyCallManageable {
    var url: URL? { get }
    var callState: CallState { get }
    var camera: DailyCallCamera { get }
    var microphone: DailyCallMicrophone { get }
    var participants: DailyCallParticipants { get }
    func isAuthorized(for mediaType: AVMediaType) async -> Bool
    func toggleCamera(_ camera: DailyCallCamera)
    func toggleMicrophone(_ microphone: DailyCallMicrophone)
    func setUsername(_ username: String?)
    func join(url: URL, token: String)
    func leave()
    func muteRemoteParticipant(_ id:  Daily.ParticipantID) async
    func removeRemoteParticipant(_ id:  Daily.ParticipantID) async

}
