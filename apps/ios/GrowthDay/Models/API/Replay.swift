import Foundation
import AVFoundation
import Amplify

struct AssetsResponse: Codable {
    var items: [Asset]?
}

struct Replay: Searchable {
    var visibility: EntityVisibility
    var slugId: String = ""
    var title: String
    var description: String?
    var entityType: EntityType
    var images: [EntityImage?]?
    var rootSlugId: String?
    var assets: AssetsResponse?
    
    var AVPlayerItems: [AVPlayerItem?] {
        return [self.asAVPlayerItem()]
    }
    
    func asAVPlayerItem() -> AVPlayerItem? {
        guard let locator = assets?.items?.first?.locator,
              let itemUrl = URL(string: "https://fast.wistia.com/embed/medias/\(locator).m3u8") else {
            return nil
        }
        let playerItem = AVPlayerItem(url: itemUrl)
        playerItem.externalMetadata = externalMetadata()
        return playerItem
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
