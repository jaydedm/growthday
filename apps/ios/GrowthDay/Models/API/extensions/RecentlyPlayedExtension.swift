import Foundation
import AVFoundation
import Amplify

extension RecentlyPlayed: Searchable {
    var rootEntityId: String? { nil }
    var description: String? { nil }
    var title: String { "" }
    var recommendationId: String? { nil }
    var imageUrl: URL? {
        if let image = images?.first {
            guard let url = image?.url else { return nil }
            return URL(string: url)
        } else { return nil }
    }
    var requiredEntitlements: [String?]? { nil }

    /// Initializer for Entities, used by the `Progress` class to perform mutations
    init(from entity: EntityWithoutChildren) {
        self.lastPlayedAt = Temporal.DateTime.now()
        self.playbackPercentage = 0
        self.children = nil
        self.images = nil
        self.id = UUID().uuidString
        self.owner = nil
        
        switch entity.entityType {
        case .courseLesson:
            self.entityId = entity.rootEntityId ?? ""
            self.entityType = .course
        default:
            self.entityId = entity.id
            self.entityType = entity.entityType
        }
    }

    @MainActor
    func action(context: SearchContext) async {
        guard let player = context.player else { return }
        player.mode = .portrait
        let items = await AVPlayerItems()

        if !items.isEmpty {
            player.add(items)
        }
    }


    func AVPlayerItems() async -> [AVPlayerItem?] {
        var playerItems: [AVPlayerItem?] = []

        switch entityType {
        case .replay:
            guard let entity = await GrowthDayAPI.query(request: .getEntity(id: entityId))
            else { return [] }
            playerItems.append(Replay(from: entity, playbackPercentage: self.playbackPercentage).asAVPlayerItem())
        case .course:
            guard let entity = await GrowthDayAPI.query(request: .getCourse(id: entityId))
            else { return [] }
            playerItems = Course(from: entity, recentlyPlayedLessons: self.children).AVPlayerItems
        default:
            return []
        }

        return playerItems
    }
}
