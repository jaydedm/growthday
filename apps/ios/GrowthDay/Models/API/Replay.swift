import Foundation
import AVFoundation
import Amplify

struct Replay: Searchable, Playable {
    var id: String { slugId }
    var visibility: EntityVisibility
    var slugId: String = ""
    var title: String
    var description: String?
    var entityType: EntityType
    var images: [EntityImage?]?
    var rootSlugId: String?
    var assets: Items<Asset>?
    var playbackPercentage: Double?
    var shareUrl: String? {
        "https://app.growthday.com/learn/replays/\(slugId)"
    }

    init(from entity: EntityWithoutChildren, playbackPercentage: Double? = 0) {
        self.visibility = entity.visibility
        self.slugId = entity.slugId
        self.title = entity.title
        self.description = entity.description
        self.entityType = entity.entityType
        self.images = entity.images
        self.rootSlugId = entity.rootSlugId
        self.assets = entity.assets
        self.playbackPercentage = playbackPercentage
    }

    func action(context: SearchContext) async {
        guard let player = context.player else { return }

        if let locator = assets?.items.first?.locator, let playerItem = self.asAVPlayerItem() {
            player.add([playerItem])
        } else {
            if let entity = await GrowthDayAPI.query(request: .getEntity(id: slugId)), let playerItem = Replay(from: entity).asAVPlayerItem() {
                player.add([playerItem])
            }
        }
    }
}
