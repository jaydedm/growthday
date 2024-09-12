import Foundation
import AVFoundation

struct ChallengeTask: Codable, Identifiable, Playable {

    var entityType: EntityType
    var description: String?
    var order: Int?
    var rootSlugId: String?
    var id: String? { slugId }
    var slugId: String
    var title: String
    var images: [EntityImage?]?
    var visibility: EntityVisibility?
    var assets: Items<Asset>?
    var playbackPercentage: Double?
    var imageUrl: URL?
    var shareUrl: String?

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

    func action(context: SearchContext, challengeId: String?, mediaUrl: String?) async {
        guard let player = context.player else { return }

        player.mode = .portrait

        guard let mediaUrl else {
            if let playerItem = asAVPlayerItem(){
                player.add([playerItem])
            }
            return
        }

        if let url = URL(string: mediaUrl) {
            let playerItem = AVPlayerItem(url: url)
            let metadataItems = externalMetadata(challengeId: challengeId)
            playerItem.externalMetadata = metadataItems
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
