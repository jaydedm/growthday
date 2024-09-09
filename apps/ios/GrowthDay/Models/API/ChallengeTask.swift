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

    func action(context: SearchContext, playbackContents: PlaybackMedia, challengeId: String ) async {
        //todo will implement later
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
