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
    var requiredEntitlements: [String?]?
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

    init(from entity: CourseEntity, playbackPercentage: Double? = 0, recommendationId: String? = nil) {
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
        self.recommendationId = recommendationId
    }

    func getMetadata(mediaType: AVMediaType) -> [AVMetadataItem] {
        var metadata = defaultMetadata()

        let mediaTypeMetadataItem = AVMutableMetadataItem()
        mediaTypeMetadataItem.key = "mediaType" as (NSCopying & NSObjectProtocol)?
        mediaTypeMetadataItem.keySpace = .common
        mediaTypeMetadataItem.value = mediaType.rawValue as (NSCopying & NSObjectProtocol)?
        mediaTypeMetadataItem.locale = Locale.current

        metadata.append(mediaTypeMetadataItem)
        return metadata
    }

    func asAVPlayerItem() -> AVPlayerItem? {
        guard let assets = assets?.items else { return nil }

        let videoAssetTypes: Set<AssetType> = [
            .videoUrl,
            .vimeoId,
            .wistiaId,
            .youtubeId
        ]

        let videoAssets = assets.filter { videoAssetTypes.contains($0.assetType) }
        let audioAssets = assets.filter { $0.assetType == .audioUrl }

        var mediaType: AVMediaType = .video
        let itemUrl: URL?

        if let videoAsset = videoAssets.first {
            itemUrl = createVideoAssetURL(from: videoAsset)
        } else if let audioAsset = audioAssets.first {
            itemUrl = URL(string: audioAsset.locator)
            mediaType = .audio
        } else {
            // Fallback to placeholder URL in-case of text lesson
            itemUrl = URL(string: "https://growthday-static-assets.s3.amazonaws.com/placeholder.mp3")
            mediaType = .text
        }

        guard let validItemUrl = itemUrl else {
            print("Failed to create URL for media asset.")
            return nil
        }

        let playerItem = AVPlayerItem(url: validItemUrl)
        playerItem.externalMetadata = getMetadata(mediaType: mediaType)
        return playerItem
    }

    private func createVideoAssetURL(from asset: Asset) -> URL? {
        switch asset.assetType {
        case .wistiaId:
            return URL(string: "https://fast.wistia.com/embed/medias/\(asset.locator).m3u8")
        default:
            return URL(string: asset.locator)
        }
    }

    @MainActor
    func action(context: SearchContext) async {
        if let player = context.player, let id = rootEntityId {
            /// Trigger player animation to load state
            player.mode = .portrait

            /// Get the full course from API, then sort by order.
            guard let entity = await GrowthDayAPI.query(request: .getCourse(id: id)) else { return }
            let instance = Course(from: entity, recommendationId: recommendationId)
            let lessons = instance.lessons

            if images == nil {
                self.images = instance.images
            }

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
