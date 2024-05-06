import Foundation
import AVFoundation
import Amplify

struct DailyFire: Searchable {
    var id: String = ""
    var slugId: String = ""
    var title: String
    var description: String?
    var entityType: EntityType
    var images: List<Image>?
    var playbackContents: List<Asset>?
    var children: List<Entity>?
    var imageUrl: URL? {
        if let url = images?.first?.url {
            return URL(string: url)
        } else {
            return nil
        }
    }
    
    init(_ entity: Entity) {
        self.id = entity.id
        self.slugId = entity.slugId
        title = entity.title
        description = entity.description
        entityType = entity.entityType
        images = entity.images
        playbackContents = entity.playbackContents
        children = entity.children
    }
    
    var AVPlayerItems: [AVPlayerItem?] {
        return [self.asAVPlayerItem()].compactMap {$0}
    }
    
    func asAVPlayerItem() -> AVPlayerItem? {
        guard let locator = playbackContents?.first?.locator,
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
