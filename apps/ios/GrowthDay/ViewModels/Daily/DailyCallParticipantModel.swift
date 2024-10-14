import SwiftUI
import Daily

@MainActor
@Observable
final class DailyParticipantViewModel {
    private let manager: DailyCallManageable

     private(set) var participantsCount: Int = 0
     private(set) var localParticipant: DailyCallParticipant
     private(set) var remoteParticipants: [DailyCallParticipant]
     private(set) var visibleParticipants: [Int: DailyCallParticipant]
     private(set) var screenSharingParticipant: DailyCallParticipant?

    private static let remoteParticipantSortOrder: (DailyCallParticipant, DailyCallParticipant) -> Bool = {
        $0.username.localizedCaseInsensitiveCompare($1.username) == .orderedAscending
    }

    init(manager: DailyCallManageable) {
        self.manager = manager
        self.localParticipant = manager.participants.local
        self.remoteParticipants = manager.participants.remote.values.sorted(by: Self.remoteParticipantSortOrder)
        self.participantsCount = manager.participants.count
        self.participants = manager.participants
        self.visibleParticipants = manager.participants.visible
        self.screenSharingParticipant = manager.participants.screenSharingParticipant
    }


    private var participants: DailyCallParticipants {
        didSet {
            self.localParticipant = participants.local
            self.visibleParticipants = participants.visible
            self.screenSharingParticipant = participants.screenSharingParticipant
        }
    }

    func removeParticipant(_ id:  Daily.ParticipantID) async {
        await manager.removeRemoteParticipant(id)
    }

    func muteParticipant(_ id: Daily.ParticipantID) async {
        await manager.muteRemoteParticipant(id)
    }


}
