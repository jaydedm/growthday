import SwiftUI
import AVFoundation
import Amplify

struct EventEntity: Searchable, Playable {

    var visibility: EntityVisibility?
    var id: String = ""
    var title: String = ""
    var description: String?
    var entityType: EntityType
    var images: [EntityImage?]?
    var rootEntityId: String?
    var assets: Items<Asset>?
    var startTime: Temporal.DateTime?
    var validUntil: Temporal.DateTime?
    var liveState: EntityLiveState?
    var duration: Double?
    var redirectId: String?
    var recommendationId: String?
    var shareUrl: String? {
        "https://app.growthday.com/learn/events/\(id)"
    }
    var playbackPercentage: Double?
    var requiredEntitlements: [String?]? = nil


    init(from entity: EntityWithoutChildren, playbackPercentage: Double? = 0) {
        self.visibility = entity.visibility
        self.id = entity.id
        self.title = entity.title
        self.description = entity.description
        self.entityType = entity.entityType
        self.images = entity.images
        self.rootEntityId = entity.rootEntityId
        self.assets = entity.assets
        self.startTime = entity.startTime
        self.validUntil = entity.validUntil
        self.liveState = entity.liveState
        self.duration = entity.duration
        self.redirectId = entity.redirectId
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
        self.recommendationId = recommendationId
        self.requiredEntitlements = recommendedItem.requiredEntitlements

    }
    
    init(from searchEntity: SearchHitEntity_source, playbackPercentage: Double? = 0) {
        self.visibility = searchEntity.visibility ?? EntityVisibility.public
        self.id = searchEntity.id
        self.title = searchEntity.title
        self.description = searchEntity.description
        self.entityType = .event
        self.images = searchEntity.images
        self.rootEntityId = searchEntity.rootEntityId
        self.playbackPercentage = playbackPercentage
        self.startTime = searchEntity.startTime
        self.liveState = searchEntity.liveState
        self.duration = searchEntity.duration
        self.requiredEntitlements = searchEntity.requiredEntitlements


    }

    func externalMetadata() -> [AVMetadataItem] {
        var metadataItems = defaultMetadata()


        let liveStateMetadataItem = AVMutableMetadataItem()
        liveStateMetadataItem.key = "liveState" as (NSCopying & NSObjectProtocol)?
        liveStateMetadataItem.keySpace = .common
        liveStateMetadataItem.value = liveState?.rawValue as (NSCopying & NSObjectProtocol)?
        liveStateMetadataItem.locale = Locale.current

        metadataItems.append(liveStateMetadataItem)
        return metadataItems
    }

    @MainActor
    func action(context: SearchContext) async {
        guard let player = context.player else { return }

        guard let asset = assets?.items.first(
            where: { $0.assetType == .wistiaId || $0.assetType == .videoUrl }
        )
        else {
            if let entity = await GrowthDayAPI.query(request: .getEntity(id: id)) {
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

extension EventEntity {
    var formattedTime: String {
        guard let startDate = startTime?.foundationDate else {
            return ""
        }

        let startTimeString = startTime?.formattedAsDateAndTime ?? ""

        guard let duration = duration else {
            return startTimeString
        }
        
        // Calculate the end date and time
        guard let endDate = Calendar.current.date(byAdding: .minute, value: Int(duration), to: startDate) else {
            return startTimeString
        }
        
        if Calendar.current.isDate(startDate, inSameDayAs: endDate) {
            // Same day, return time only
            let endTimeString = endDate.formattedAsHMM
            return "\(startTimeString) - \(endTimeString)"
        } else {
            // Different days, include full date and time
            let endDateString = Temporal.DateTime(endDate).formattedAsDateAndTime
            return "\(startTimeString) - \(endDateString)"
        }

    }

    var dateTextColor: Color  {
        if self.liveState == .live {
            return .red
        }

        if let startTime, Calendar.current.isToday(startTime) {
            return .accent
        }

        return .textSecondary
    }
    
    func getDateTextColor(liveState: EntityLiveState) -> Color  {
        if liveState == .live {
            return .red
        }

        if let startTime, Calendar.current.isToday(startTime) {
            return .accent
        }

        return .textSecondary
    }
}
