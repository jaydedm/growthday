import Foundation
import AVFoundation
import Amplify

struct Replay: Searchable {
    var visibility: EntityVisibility
    var slugId: String = ""
    var title: String
    var description: String?
    var entityType: EntityType
    var images: [EntityImage?]?
    var rootSlugId: String?
    var assets: Items<Asset>?
    
    var AVPlayerItems: [AVPlayerItem?] {
        if let item = self.asAVPlayerItem() {
            return [item]
        } else { return [] }
        
    }
    
    func asAVPlayerItem() -> AVPlayerItem? {
        guard let locator = assets?.items.first?.locator,
              let itemUrl = URL(string: "https://fast.wistia.com/embed/medias/\(locator).m3u8") else {
            return nil
        }
        let playerItem = AVPlayerItem(url: itemUrl)
        playerItem.externalMetadata = externalMetadata()
        return playerItem
    }
    
    init(from entity: EntityWithoutChildren) {
        self.visibility = entity.visibility
        self.slugId = entity.slugId
        self.title = entity.title
        self.description = entity.description
        self.entityType = entity.entityType
        self.images = entity.images
        self.rootSlugId = entity.rootSlugId
        self.assets = entity.assets
    }
    
    func externalMetadata() -> [AVMetadataItem] {
        let titleMetadataItem = AVMutableMetadataItem()
        titleMetadataItem.identifier = .commonIdentifierTitle
        titleMetadataItem.value = title as NSString
        titleMetadataItem.extendedLanguageTag = "und"
        
        let shareUrlMetadataItem = AVMutableMetadataItem()
        shareUrlMetadataItem.key = "shareUrl" as (NSCopying & NSObjectProtocol)?
        shareUrlMetadataItem.keySpace = .common
        shareUrlMetadataItem.value = "https://app.growthday.com/learn/replays/\(slugId)" as (NSCopying & NSObjectProtocol)?
        shareUrlMetadataItem.locale = Locale.current
        
        let descriptionMetadataItem = AVMutableMetadataItem()
        descriptionMetadataItem.identifier = .commonIdentifierDescription
        
        if let description = description {
            descriptionMetadataItem.value = description as NSString
        }
        descriptionMetadataItem.extendedLanguageTag = "und"
        
        return [titleMetadataItem, descriptionMetadataItem, shareUrlMetadataItem]
    }
    
    func action(context: SearchContext) {
        if let player = context.player {
            player.add(self.AVPlayerItems)
        }
//        
//        if let homeNavigation = context.homeNavigation {
//            homeNavigation.goBack()
//        }
    }
}
