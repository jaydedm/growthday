import Foundation
import AVFoundation


struct ChallengeTask: Codable, Identifiable, Playable {
    var entityType: EntityType
    var description: String?
    var order: Int?
    var rootEntityId: String?
    var id: String
    var title: String
    var images: [EntityImage?]?
    var visibility: EntityVisibility?
    var assets: Items<Asset>?
    var playbackPercentage: Double?
    var imageUrl: URL?
    var shareUrl: String?
    
    var mediaAsset: Asset? {
        guard let assets = self.assets?.items else { return nil }
        
        if let audioAsset = assets.first(where: { $0.assetType == .audioUrl }) {
            return audioAsset
        }

        if let videoAsset = assets.first(where: { $0.assetType == .wistiaId || $0.assetType == .videoUrl }) {
            return videoAsset
        }
        
        return nil
    }

    func externalMetadata(challengeId: String?) -> [AVMetadataItem] {
        var metadataItems = defaultMetadata()

        if let challengeId {
            if let idMetadataItem = metadataItems.first(where: { $0.identifier == .commonIdentifierAssetIdentifier }) as? AVMutableMetadataItem {
                idMetadataItem.value = challengeId as NSString
            }
            if let entityTypeMetadataItem = metadataItems.first(where: { $0.identifier == .commonIdentifierType }) as? AVMutableMetadataItem {
                entityTypeMetadataItem.value = entityType.rawValue as NSString
            }
        }

        return metadataItems
    }
    
    func asAVPlayerItem(_ playbackMedia: PlaybackMedia) async -> AVPlayerItem? {
        if let url = URL(string: playbackMedia.src)
        {
            return AVPlayerItem(url: url)
        }
        
        return nil
    }
    
    func getPlaybackMedia() async -> PlaybackMedia? {
        guard let mediaAsset else { return nil }
        
        return await GrowthDayAPI.query(request: .getPlaybackMedia(
            locator: mediaAsset.locator,
            assetType: mediaAsset.assetType
        ))
    }

    @MainActor
    func action(context: SearchContext, challengeId: String?, playbackMedia: PlaybackMedia?) async {
        guard let player = context.player else { return }
        guard let playbackMedia else { return }

        player.mode = .portrait

        if let playerItem = await asAVPlayerItem(playbackMedia) {
            playerItem.externalMetadata = externalMetadata(challengeId: challengeId)
            player.add([playerItem])
        }
    }
}

struct ChallengeTasksRelationship: Codable {
    var entities: Items<ChallengeTask>
}

extension ChallengeTask {
    var bannerImage: EntityImage? {
        if let bannerImage = images?.first(where: { $0?.imageType == .banner }) {
            return bannerImage
        }
        return images?.first ?? nil
    }

    var thumbnailImage: EntityImage? {
        if let bannerImage = images?.first(where: { $0?.imageType == .thumbnail }) {
            return bannerImage
        }
        return images?.first ?? nil
    }
}
