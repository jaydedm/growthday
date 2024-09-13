import Foundation
import AVFoundation
import Amplify

struct Replay: Searchable, Playable {
    var id: String { slugId }
    var visibility: EntityVisibility
    var slugId: String = ""
    var title: String
    var description: String?
    var entityType: EntityType
    var images: [EntityImage?]?
    var rootSlugId: String?
    var assets: Items<Asset>?
    var playbackPercentage: Double?
    var shareUrl: String? {
        "https://app.growthday.com/learn/replays/\(slugId)"
    }

    init(from entity: EntityWithoutChildren, playbackPercentage: Double? = 0) {
        self.visibility = entity.visibility
        self.slugId = entity.slugId
        self.title = entity.title
        self.description = entity.description
        self.entityType = entity.entityType
        self.images = entity.images
        self.rootSlugId = entity.rootSlugId
        self.assets = entity.assets
        self.playbackPercentage = playbackPercentage
    }

    func action(context: SearchContext) async {
        guard let player = context.player else { return }
        
        /// There are cases on the Learn screen where Replays are listed without assets. Here, we want to load the assets, then re-call this action.
        guard let asset = assets?.items.first(
            where: { $0.assetType == .wistiaId || $0.assetType == .videoUrl }
        )
        else {
            if let entity = await GrowthDayAPI.query(request: .getEntity(id: slugId)) {
                if let _ = entity.assets?.items.first(where: { $0.assetType == .wistiaId || $0.assetType == .videoUrl }) {
                    await Replay(from: entity).action(context: context)
                } else {
                    player.errorMessage = "Unable to load media"
                }
            } else {
                player.errorMessage = "Replay not found"
            }
            return
        }
        
        player.mode = .portrait
        
        /// Get the playback url from the `getPlaybackMedia` query.
        if let playbackContents = await GrowthDayAPI.query(request: .getPlaybackMedia(locator: asset.locator, assetType: asset.assetType)),
           let url = URL(string: playbackContents.src)
        {
            let playerItem = AVPlayerItem(url: url)
            playerItem.externalMetadata = externalMetadata()
            player.add([playerItem])
        }
    }
}
