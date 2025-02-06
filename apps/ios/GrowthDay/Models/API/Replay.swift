import Foundation
import AVFoundation
import Amplify

struct Replay: Searchable, Playable {
    var visibility: EntityVisibility
    var id: String = ""
    var title: String
    var description: String?
    var entityType: EntityType
    var images: [EntityImage?]?
    var rootEntityId: String?
    var assets: Items<Asset>?
    var playbackPercentage: Double?
    var recommendationId: String?
    var shareUrl: String? {
        "https://app.growthday.com/learn/replays/\(id)"
    }
    var requiredEntitlements: [String?]?

    init(from entity: EntityWithoutChildren, playbackPercentage: Double? = 0, recommendationId: String? = nil) {
        self.visibility = entity.visibility
        self.id = entity.id
        self.title = entity.title
        self.description = entity.description
        self.entityType = entity.entityType
        self.images = entity.images
        self.rootEntityId = entity.rootEntityId
        self.assets = entity.assets
        self.playbackPercentage = playbackPercentage
        self.requiredEntitlements = entity.requiredEntitlements
        self.recommendationId = recommendationId
    }

    init(from recommendedItem: RecommendedItem, recommendationId: String?) {
        self.visibility = recommendedItem.visibility ?? EntityVisibility.public
        self.id = recommendedItem.id
        self.title = recommendedItem.title
        self.description = recommendedItem.description
        self.entityType = recommendedItem.entityType
        self.images = recommendedItem.images
        self.rootEntityId = recommendedItem.rootEntityId
        self.recommendationId = recommendationId
        self.requiredEntitlements = recommendedItem.requiredEntitlements
    }

    init(from searchEntity: SearchHitEntity_source, playbackPercentage: Double? = 0) {
        self.visibility = searchEntity.visibility ?? EntityVisibility.public
        self.id = searchEntity.id
        self.title = searchEntity.title
        self.description = searchEntity.description
        self.entityType = searchEntity.entityType
        self.images = searchEntity.images
        self.rootEntityId = searchEntity.rootEntityId
        self.playbackPercentage = playbackPercentage
        self.requiredEntitlements = searchEntity.requiredEntitlements

    }

    @MainActor
    func action(context: SearchContext) async {
        guard let player = context.player else { return }

        /// There are cases on the Learn screen where Replays are listed without assets. Here, we want to load the assets, then re-call this action.
        guard let asset = assets?.items.first(
            where: { $0.assetType == .wistiaId || $0.assetType == .videoUrl }
        )

        else {
            if let entity = await GrowthDayAPI.query(request: .getEntity(id: id)) {
                if let _ = entity.assets?.items.first(where: { $0.assetType == .wistiaId || $0.assetType == .videoUrl }) {
                    await Replay(from: entity, recommendationId: recommendationId).action(context: context)
                } else {
                    player.errorMessage = "Unable to load media"
                }
            } else {
                player.errorMessage = "Replay not found"
            }
            return
        }

        player.mode = .portrait

        /// Get the playback url from the `getPlaybackMedia` query.
        if let playbackContents = await GrowthDayAPI.query(request: .getPlaybackMedia(locator: asset.locator, assetType: asset.assetType)),
           let url = URL(string: playbackContents.src) {
            let playerItem = AVPlayerItem(url: url)
            playerItem.externalMetadata = externalMetadata()
            player.add([playerItem])
        }
    }
}
