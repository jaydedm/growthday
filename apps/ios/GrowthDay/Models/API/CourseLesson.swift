import Foundation
import AVFoundation
import Amplify

class CourseLesson: Searchable {
    var id: String = ""
    var slugId: String = ""
    var courseSlugId: String? = nil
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
    
    init(_ entity: Entity, courseSlugId: String?) {
        id = entity.id
        slugId = entity.slugId
        self.courseSlugId = courseSlugId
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
        if let courseSlugId = self.courseSlugId {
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
