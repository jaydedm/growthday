import Foundation
import AVFoundation

class CourseLesson: Searchable, Playable {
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
    
    init(_ lesson: any Searchable) {
        self.id = lesson.id
        self.slugId = lesson.slugId
        title = lesson.title
        description = lesson.description
        entityType = lesson.entityType
        images = lesson.images
        playbackContents = lesson.playbackContents
        children = lesson.children
    }
    
    var AVPlayerItems: [AVPlayerItem?] {
        return [self.asAVPlayerItem()].compactMap {$0}
    }
    
    func asAVPlayerItem() -> AVPlayerItem? {
        guard let locator = playbackContents?.items.first?.locator,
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
        
        let descriptionMetadataItem = AVMutableMetadataItem()
        descriptionMetadataItem.identifier = .commonIdentifierDescription
        
        if let description = description {
            descriptionMetadataItem.value = description as NSString
        }
        descriptionMetadataItem.extendedLanguageTag = "und"
        
        return [titleMetadataItem, descriptionMetadataItem]
    }
}
