import Foundation
import AVFoundation
import Amplify

class GrowthRecommendation: Searchable, Playable {
    var shareUrl: String?
    var visibility: EntityVisibility
    var id: String
    var title: String
    var order: Int
    var description: String?
    var entityType: EntityType
    var images: [EntityImage?]?
    var assets: Items<Asset>?
    var rootEntityId: String?
    var playbackPercentage: Double?
    var recommendationId: String?
    var requiredEntitlements: [String?]?

    init(from entity: EntityWithoutChildren, recommendationId: String? = nil) {
        self.id = entity.id
        self.title = entity.title
        self.description = entity.description
        self.entityType = entity.entityType
        self.images = entity.images
        self.rootEntityId = entity.rootEntityId
        self.order = entity.order
        self.assets = entity.assets
        self.visibility = entity.visibility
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
        self.order = recommendedItem.order ?? 0
        self.recommendationId = recommendationId
        self.requiredEntitlements = recommendedItem.requiredEntitlements
    }

    init(from searchEntity: SearchHitEntity_source, playbackPercentage: Double? = 0) {
        self.visibility = searchEntity.visibility ?? EntityVisibility.public
        self.id = searchEntity.id
        self.title = searchEntity.title
        self.description = searchEntity.description
        self.entityType = .courseLesson
        self.images = searchEntity.images
        self.rootEntityId = searchEntity.rootEntityId
        self.playbackPercentage = playbackPercentage
        self.order = searchEntity.order ?? 0
        self.requiredEntitlements = searchEntity.requiredEntitlements
    }

    func getPlaybackUrl() async -> URL? {
        guard let locator = assets?.items.first?.locator,
              let assetType = assets?.items.first?.assetType else {
            return nil
        }

        if let urlString = await GrowthDayAPI.query(request: .getPlaybackMedia(locator: locator, assetType: assetType)) {
            return URL(string: urlString.src)
        }

        return nil
    }

    /// Get AVPlayerItems for the current
    @MainActor
    func asAVPlayerItem() async -> AVPlayerItem? {
        guard let itemUrl = await getPlaybackUrl() else { return nil }

        let playerItem = AVPlayerItem(url: itemUrl)
        playerItem.externalMetadata = defaultMetadata()
        return playerItem
    }

    @MainActor
    func action(context: SearchContext) async {
        guard self.assets != nil else {
            if let response = await GrowthDayAPI.query(request: .getEntity(id: self.id)) {
                let recommendation = GrowthRecommendation(from: response, recommendationId: recommendationId)
                await recommendation.action(context: context)
            }

            return
        }

        if let player = context.player,
           let playerItem = await self.asAVPlayerItem() {
            player.add([playerItem])
        }
    }
}
