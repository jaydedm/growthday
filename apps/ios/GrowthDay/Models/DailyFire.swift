import Foundation
import AVFoundation

struct DailyFire: Searchable, Playable {
    var id: String = ""
    var slugId: String? = ""
    var title: String
    var description: String?
    var entityType: EntityType?
    var images: ImageResponse?
    var playbackContents: PlaybackContentsResponse?
    var children: SearchableResponse?
    var imageUrl: URL? {
        if let url = images?.items.first?.url {
            return URL(string: url)
        } else {
            return nil
        }
    }
    
    init(_ searchable: any Searchable) {
        self.id = searchable.id
        self.slugId = searchable.slugId
        title = searchable.title
        description = searchable.description
        entityType = searchable.entityType
        images = searchable.images
        playbackContents = searchable.playbackContents
        children = searchable.children
    }
    
    init(id: String, slugId: String?, title: String, description: String?, entityType: EntityType?, images: ImageResponse?, playbackContents: PlaybackContentsResponse?, children: SearchableResponse?) {
        self.id = id
        self.slugId = slugId
        self.title = title
        self.description = description
        self.entityType = entityType
        self.images = images
        self.playbackContents = playbackContents
        self.children = children
    }
    
    var AVPlayerItems: [AVPlayerItem?] {
        return [self.asAVPlayerItem()].compactMap {$0}
    }
    
    func asAVPlayerItem() -> AVPlayerItem? {
        guard let locator = playbackContents?.items.first?.locator,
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
}
