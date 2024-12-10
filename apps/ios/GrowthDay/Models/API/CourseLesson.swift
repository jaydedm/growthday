import Foundation
import AVFoundation
import Amplify

class CourseLesson: Searchable, Playable {
    var visibility: EntityVisibility
    var id: String
    var title: String
    var order: Int
    var description: String?
    var entityType: EntityType
    var images: [EntityImage?]?
    var assets: Items<Asset>?
    var rootEntityId: String?
    var playbackPercentage: Double?
    var recommendationId: String?
    var shareUrl: String? {
        if let rootEntityId {
            return "https://app.growthday.com/learn/courses/\(rootEntityId)/\(id)"
        }
        return nil
    }
    var requiredEntitlements: [String?]? = nil
    init(from entity: EntityWithoutChildren) {
        self.id = entity.id
        self.title = entity.title
        self.description = entity.description
        self.entityType = entity.entityType
        self.images = entity.images
        self.rootEntityId = entity.rootEntityId
        self.order = entity.order
        self.assets = entity.assets
        self.visibility = entity.visibility
        self.requiredEntitlements = entity.requiredEntitlements
    }
    
    init(from recommendedItem: RecommendedItem, recommendationId: String?) {
        self.visibility = recommendedItem.visibility ?? EntityVisibility.public
        self.id = recommendedItem.id
        self.title = recommendedItem.title
        self.description = recommendedItem.description
        self.entityType = recommendedItem.entityType
        self.images = recommendedItem.images
        self.rootEntityId = recommendedItem.rootEntityId
        self.requiredEntitlements = recommendedItem.requiredEntitlements
        self.order = recommendedItem.order ?? 0
        self.recommendationId = recommendationId
    }
    
    init(from searchEntity: SearchHitEntity_source, playbackPercentage: Double? = 0) {
        self.visibility = searchEntity.visibility ?? EntityVisibility.public
        self.id = searchEntity.id
        self.title = searchEntity.title
        self.description = searchEntity.description
        self.entityType = .courseLesson
        self.images = searchEntity.images
        self.rootEntityId = searchEntity.rootEntityId
        self.playbackPercentage = playbackPercentage
        self.order = searchEntity.order ?? 0
        self.requiredEntitlements = searchEntity.requiredEntitlements
    }

    init(from entity: CourseEntity, playbackPercentage: Double? = 0) {
        self.id = entity.id
        self.title = entity.title
        self.description = entity.description
        self.entityType = entity.entityType
        self.images = entity.images
        self.rootEntityId = entity.rootEntityId
        self.order = entity.order
        self.assets = entity.assets
        self.visibility = entity.visibility
        self.playbackPercentage = playbackPercentage
        self.requiredEntitlements = entity.requiredEntitlements
    }
    
    func getPlaybackUrl() -> URL? {
        if let locator = assets?.items.first?.locator {
            let urlString = "https://fast.wistia.com/embed/medias/\(locator).m3u8"
            return URL(string: urlString)
        } else {
            let placeholderUrlString = "https://growthday-static-assets.s3.amazonaws.com/placeholder.mp3"
            return URL(string: placeholderUrlString)
        }
    }

    func getMetadata(isTextMedia: Bool) -> [AVMetadataItem] {
        var metadata = defaultMetadata()
        
        if isTextMedia {
            let mediaTypeMetadataItem = AVMutableMetadataItem()
            mediaTypeMetadataItem.key = "mediaType" as (NSCopying & NSObjectProtocol)?
            mediaTypeMetadataItem.keySpace = .common
            mediaTypeMetadataItem.value = "text" as (NSCopying & NSObjectProtocol)?
            mediaTypeMetadataItem.locale = Locale.current
           
            metadata.append(mediaTypeMetadataItem)
          
        }
        
        return metadata
    }

    /// Get AVPlayerItems for the current model.
    func asAVPlayerItem() -> AVPlayerItem? {
        guard let itemUrl = getPlaybackUrl() else { return nil }
        
        let playerItem = AVPlayerItem(url: itemUrl)
        let isTextMedia = itemUrl.absoluteString.contains("placeholder.mp3")
        
        let metadata = getMetadata(isTextMedia: isTextMedia)
        playerItem.externalMetadata = metadata
        return playerItem
    }
    
    @MainActor
    func action(context: SearchContext) async {
        if let player = context.player, let id = rootEntityId {
            /// Trigger player animation to load state
            player.mode = .portrait

            /// Get the full course from API, then sort by order.
            guard let entity = await GrowthDayAPI.query(request: .getCourse(id: id)) else { return }
            let instance = Course(from: entity)
            let lessons = instance.lessons


            /// Make the tapped course lesson the first in the playlist
            let index = lessons.firstIndex(where: { $0.id == id })
            let nextLessons = lessons.filter { $0.entityType == .courseLesson && $0.order > index ?? 0 }

            /// Load the lessons into the player
            var nextAVPlayerItems: [AVPlayerItem?] = []

            for lesson in nextLessons {
                if let lessonAVPlayerItem = lesson.asAVPlayerItem() {
                    nextAVPlayerItems.append(lessonAVPlayerItem)
                }
            }

            player.add(nextAVPlayerItems)
        }
    }
}
