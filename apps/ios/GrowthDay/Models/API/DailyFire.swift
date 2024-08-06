import Foundation
import AVFoundation
import Amplify

struct DailyFire: Searchable, Playable {
    var slugId: String = ""
    var title: String
    var description: String?
    var entityType: EntityType
    var images: [EntityImage?]?
    var assets: Items<Asset>?
    var children: EntityRelations?
    var rootSlugId: String?
    var playbackPercentage: Double?
    var shareUrl: String? { "https://app.growthday.com/dailyfire" }
    var isExternal: Bool?

    init(from entity: EntityWithoutChildren, isExternal: Bool) {
        self.slugId = entity.slugId
        self.title = entity.title
        self.description = entity.description
        self.entityType = entity.entityType
        self.images = entity.images
        self.assets = entity.assets
        self.rootSlugId = entity.rootSlugId
        self.isExternal = isExternal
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
    
    func action(context: SearchContext) {
        guard let player = context.player else { return }

        player.reset()
        
        if isExternal ?? false {
            player.add(self.AVPlayerItems, playerMode: .minimized, autoPlay: true)
        } else {
            guard player.currentItem == nil else { return }
            player.add(self.AVPlayerItems, playerMode: .minimized, autoPlay: true)
        }
    }
}
