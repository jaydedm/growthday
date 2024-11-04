import AVFoundation
import UIKit
import Daily


public final class DailyCallManager: DailyCallManageable {
    public static let live: DailyCallManager = .init()
    private var store: DailyCallClientState

    public var url: URL? { store.url }
    public var callState: CallState { store.callState }
    public var camera: DailyCallCamera { store.camera }
    public var microphone: DailyCallMicrophone { store.microphone }
    public var participants: DailyCallParticipants { store.participants }

    private let callClient: CallClient
    private var participantsBuilder: DailyCallParticipants.Builder
    private var previousVisibleParticipants: [Int: DailyCallParticipant]
    private let notificationCenter: NotificationCenter = .default

    public convenience init() {
        self.init(callClient: CallClient())
    }

    required init(callClient: CallClient) {
        self.callClient = callClient
        self.participantsBuilder = DailyCallParticipants.Builder(callClient)
        
        let initialParticipants = participantsBuilder.build()
        self.store = DailyCallClientState(
            url: callClient.url,
            callState: callClient.callState,
            camera: DailyCallCamera(callClient.inputs.camera),
            microphone: DailyCallMicrophone(callClient.inputs.microphone),
            participants: initialParticipants
        )
        
        self.previousVisibleParticipants = initialParticipants.visible
        callClient.delegate = self

        Task { await applyDefaults() }
        setupNotificationObservers()
    }

    // Stabilize only `visible` participants after building
    private func buildAndStabilizeVisibleParticipants() {
        let newParticipants = participantsBuilder.build()
        let stabilizedVisible = DailyCallParticipants.stabilize(
            currentVisible: previousVisibleParticipants,
            newVisible: newParticipants.visible
        )

        // Update store with the new stabilized visible participants
        store.participants = DailyCallParticipants(
            local: newParticipants.local,
            remote: newParticipants.remote,
            visible: stabilizedVisible,
            screenSharingParticipant: newParticipants.screenSharingParticipant
        )

        // Update previous visible participants for the next stabilization
        previousVisibleParticipants = stabilizedVisible
    }

    private func applyDefaults() async {
        callClient.setInputsEnabled([.camera: false, .microphone: false], completion: nil)
        callClient.setIsPublishing([.camera: true, .microphone: true], completion: nil)
    }

    private func setupNotificationObservers() {
        notificationCenter.addObserver(self, selector: #selector(didEnterBackground), name: UIApplication.didEnterBackgroundNotification, object: nil)
        notificationCenter.addObserver(self, selector: #selector(didBecomeActive), name: UIApplication.didBecomeActiveNotification, object: nil)
    }

    @objc private func didEnterBackground() {
        if callClient.publishing.camera.isPublishing {
            callClient.setIsPublishing(.camera, false, completion: nil)
        }
    }

    @objc private func didBecomeActive() {
        if !callClient.publishing.camera.isPublishing {
            callClient.setIsPublishing(.camera, true, completion: nil)
        }
    }

    public func isAuthorized(for mediaType: AVMediaType) async -> Bool {
        let isAuthorized = await AVCaptureDevice.requestAccess(for: mediaType)

        switch mediaType {
        case .audio:
            store.microphone = DailyCallMicrophone(callClient.inputs.microphone)
        case .video:
            store.camera = DailyCallCamera(callClient.inputs.camera)
        default:
            NSLog("Expected either audio or video.")
        }

        return isAuthorized
    }

    public func toggleCamera(_ camera: DailyCallCamera) {
        switch camera.video {
        case .muted:
            callClient.setInputsEnabled([.camera: true], completion: nil)
        case .unmuted:
            callClient.setInputsEnabled([.camera: false], completion: nil)
        }
    }

    public func toggleMicrophone(_ microphone: DailyCallMicrophone) {
        callClient.setInputsEnabled([.microphone: microphone.isMuted], completion: nil)
    }

    public func setUsername(_ username: String?) {
        callClient.set(username: username, completion: nil)
    }

    public func join(url: URL, token: String) {
         callClient.join(url: url, token: Daily.MeetingToken(stringValue: token), completion: nil)
         store.url = url
         store.callState = .joining
    }

    public func leave() {
        callClient.leave(completion: nil)
        store.callState = .left
    }

    public func muteRemoteParticipant(_ id: Daily.ParticipantID) async {
        do {
            try await callClient.updateRemoteParticipants([
                id: .init(inputsEnabled: .init(microphone: false))
            ])
            buildAndStabilizeVisibleParticipants()
        } catch {
            print("Failed to update remote participant: \(error)")
        }
    }

    public func removeRemoteParticipant(_ id: Daily.ParticipantID) async {
        do {
            try await callClient.ejectRemoteParticipants([id])
            buildAndStabilizeVisibleParticipants()
        } catch {
            print("Failed to remove remote participant: \(error)")
        }
    }
}

// MARK: - CallClientDelegate Implementation
extension DailyCallManager: CallClientDelegate {
    public func callClient(_ callClient: CallClient, callStateUpdated state: CallState) {
        store.callState = state

        if state == .left {
            Task { await applyDefaults() }
            participantsBuilder = DailyCallParticipants.Builder(callClient)
        }
    }

    public func callClient(_ callClient: CallClient, error: CallClientError) {
        NSLog("Error: \(error)")
    }

    public func callClient(_ callClient: CallClient, inputsUpdated inputs: InputSettings) {
        store.camera = DailyCallCamera(inputs.camera)
        store.microphone = DailyCallMicrophone(inputs.microphone)
        participantsBuilder.handleUpdated(DailyCallParticipant(callClient.participants.local, camera: inputs.camera))
        buildAndStabilizeVisibleParticipants()
    }

    public func callClient(_ callClient: CallClient, participantJoined participant: Participant) {
        participantsBuilder.handleJoined(DailyCallParticipant(participant, camera: callClient.inputs.camera))
        buildAndStabilizeVisibleParticipants()
    }

    public func callClient(_ callClient: CallClient, participantLeft participant: Participant, withReason reason: ParticipantLeftReason) {
        participantsBuilder.handleLeft(DailyCallParticipant(participant, camera: callClient.inputs.camera))
        buildAndStabilizeVisibleParticipants()
    }

    public func callClient(_ callClient: CallClient, participantUpdated participant: Participant) {
        participantsBuilder.handleUpdated(DailyCallParticipant(participant, camera: callClient.inputs.camera))
        buildAndStabilizeVisibleParticipants()
    }

    public func callClient(_ callClient: CallClient, activeSpeakerChanged activeSpeaker: Participant?) {
        participantsBuilder.activeSpeaker = activeSpeaker.map { DailyCallParticipant($0, camera: callClient.inputs.camera) }
        buildAndStabilizeVisibleParticipants()
    }
}


