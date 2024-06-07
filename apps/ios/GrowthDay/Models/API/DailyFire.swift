import Foundation
import AVFoundation
import Amplify

struct DailyFire: Searchable {
    var slugId: String = ""
    var title: String
    var description: String?
    var entityType: EntityType
    var images: [EntityImage?]?
    var assets: Items<Asset>?
    var children: EntityRelations?
    var rootSlugId: String?
    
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
        let titleMetadataItem = AVMutableMetadataItem()
        titleMetadataItem.identifier = .commonIdentifierTitle
        titleMetadataItem.value = title as NSString
        titleMetadataItem.extendedLanguageTag = "und"
        
        let descriptionMetadataItem = AVMutableMetadataItem()
        descriptionMetadataItem.identifier = .commonIdentifierDescription
        
        if let description = description {
            descriptionMetadataItem.value = description as NSString
        }
        descriptionMetadataItem.extendedLanguageTag = "und"
        
        return [titleMetadataItem, descriptionMetadataItem]
    }
    
    func action(context: SearchContext) {
        if context.player?.currentItem != nil { return }
        
        if let player = context.player {
            player.add(self.AVPlayerItems, playerMode: .hidden, autoPlay: false)
        }
    }
}
