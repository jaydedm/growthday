import Foundation
import AVFoundation
import Amplify

class CourseLesson: Searchable {
    var visibility: EntityVisibility
    var slugId: String = ""
    var title: String
    var order: Int
    var description: String?
    var entityType: EntityType
    var images: [EntityImage?]?
    var assets: Items<Asset>?
    var rootSlugId: String?
    
    init(_ courseEntity: CourseEntity) {
        self.slugId = courseEntity.slugId
        self.title = courseEntity.title
        self.description = courseEntity.description
        self.entityType = courseEntity.entityType
        self.images = courseEntity.images
        self.rootSlugId = courseEntity.rootSlugId
        self.order = courseEntity.order
        self.assets = courseEntity.assets
        self.visibility = courseEntity.visibility
    }
    
    var AVPlayerItems: [AVPlayerItem?] {
        return [self.asAVPlayerItem()].compactMap {$0}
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
    
    func externalMetadata() -> [AVMetadataItem] {
        let titleMetadataItem = AVMutableMetadataItem()
        titleMetadataItem.identifier = .commonIdentifierTitle
        titleMetadataItem.value = title as NSString
        titleMetadataItem.extendedLanguageTag = "und"
        
        
        let shareUrlMetadataItem = AVMutableMetadataItem()
        if let courseSlugId = self.rootSlugId {
            shareUrlMetadataItem.key = "shareUrl" as (NSCopying & NSObjectProtocol)?
            shareUrlMetadataItem.keySpace = .common
            shareUrlMetadataItem.value = "https://app.growthday.com/learn/courses/\(courseSlugId)/\(slugId)" as (NSCopying & NSObjectProtocol)?
            shareUrlMetadataItem.locale = Locale.current
        }
        
        let descriptionMetadataItem = AVMutableMetadataItem()
        descriptionMetadataItem.identifier = .commonIdentifierDescription
        
        if let description = description {
            descriptionMetadataItem.value = description as NSString
        }
        descriptionMetadataItem.extendedLanguageTag = "und"
        
        return [titleMetadataItem, descriptionMetadataItem, shareUrlMetadataItem]
    }
    
    func action(context: SearchContext) {
        context.player?.add(self.AVPlayerItems)
    }
}
