import Foundation
import AVFoundation
import Amplify

class DailyFire: Searchable, Playable {
    var id: String = ""
    var title: String
    var description: String?
    var entityType: EntityType
    var images: [EntityImage?]?
    var assets: Items<Asset>?
    var children: EntityRelations?
    var rootEntityId: String?
    var playbackPercentage: Double?
    var shareUrl: String? { "https://app.growthday.com/campaign/daily-fire" }
    var recommendationId: String?
    var isExternal: Bool?
    var requiredEntitlements: [String?]? = nil
    init(from entity: EntityWithoutChildren, isExternal: Bool) {
        self.id = entity.id
        self.title = entity.title
        self.description = entity.description
        self.entityType = entity.entityType
        self.images = entity.images
        self.assets = entity.assets
        self.rootEntityId = entity.rootEntityId
        self.isExternal = isExternal
        self.requiredEntitlements = entity.requiredEntitlements
    }
    
    
    var AVPlayerItems: [AVPlayerItem?] {
        if let item = self.asAVPlayerItem() {
            return [item]
        } else { return [] }
    }
    
    func asAVPlayerItem() -> AVPlayerItem? {
        guard let locator = assets?.items.first?.locator,
              let itemUrl = URL(string: locator) else {
            return nil
        }
        let playerItem = AVPlayerItem(url: itemUrl)
        playerItem.externalMetadata = externalMetadata()
        return playerItem
    }
    
    func externalMetadata() -> [AVMetadataItem] {
        var metadata = defaultMetadata()
        
        let mediaTypeMetadataItem = AVMutableMetadataItem()
        mediaTypeMetadataItem.key = "mediaType" as (NSCopying & NSObjectProtocol)?
        mediaTypeMetadataItem.keySpace = .common
        mediaTypeMetadataItem.value = "audio" as (NSCopying & NSObjectProtocol)?
        mediaTypeMetadataItem.locale = Locale.current
       
        metadata.append(mediaTypeMetadataItem)
        
        return metadata
    }
    
    @MainActor
    func action(context: SearchContext) {
        guard let player = context.player else { return }

        player.reset()
        
        Task {
            if let response = await GrowthDayAPI.query(request: .getRecentlyPlayed(entityId: id)) {
                self.playbackPercentage = response.items.first?.playbackPercentage ?? 0
            }
                
            if isExternal ?? false {
                player.add(self.AVPlayerItems, playerMode: .minimized, autoPlay: true)
            } else {
                guard player.currentItem == nil else { return }
                player.add(self.AVPlayerItems, playerMode: .minimized, autoPlay: true)
            }
        }
    }
}
