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
     private(set) var hasScreenSharingParticipant: Bool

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
        self.hasScreenSharingParticipant = manager.participants.hasScreenSharingParticipant
    }


    private var participants: DailyCallParticipants {
        didSet {
            self.localParticipant = participants.local
            self.visibleParticipants = participants.visible
        }
    }


    func gridSize() -> GridGeometry {
        return GridGeometry(participantsCount: participants.count)
    }

    func removeParticipant(_ id:  Daily.ParticipantID) async {
        await manager.removeRemoteParticipant(id)
    }

    func muteParticipant(_ id: Daily.ParticipantID) async {
        await manager.muteRemoteParticipant(id)
    }
}


struct GridGeometry: Equatable {
    let rowCount: Int
    let columnCount: Int
}

extension GridGeometry {

    init(
        participantsCount: Int
    ) {
        switch ( participantsCount) {
        case 0:
            self.rowCount = 0
            self.columnCount = 0

        case 1:
            self.rowCount = 1
            self.columnCount = 1

        case (2...3):
            self.rowCount = participantsCount
            self.columnCount = 1


        case (4):
            self.rowCount = 2
            self.columnCount = 2

        case (5)  :
            self.rowCount = 3
            self.columnCount = 2

        case (6...):
            self.rowCount = 3
            self.columnCount = 2
        default:
            fatalError("Unexpected ")
        }
    }
}
