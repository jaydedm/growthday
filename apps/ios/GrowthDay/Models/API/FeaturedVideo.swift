import Foundation
import AVFoundation
import Amplify


struct FeaturedVideo: Searchable, Playable {
    var id: String = ""
    var visibility: EntityVisibility
    var title: String
    var description: String?
    var entityType: EntityType
    var images: [EntityImage?]?
    var assets: Items<Asset>?
    var children: EntityRelations?
    var rootEntityId: String?
    var playbackPercentage: Double?
    var publishAt: Temporal.Date?
    var recommendationId: String?
    var shareUrl: String? {
            guard let publishAt else { return nil }
            let date = publishAt.foundationDate
            
            var utcCalendar = Calendar(identifier: .gregorian)
            utcCalendar.timeZone = TimeZone(identifier: "UTC")!
            
            let day = utcCalendar.component(.day, from: date)
            let month = utcCalendar.component(.month, from: date)
            let year = utcCalendar.component(.year, from: date) % 100
            
            let formattedDate = String(format: "%02d%02d%02d", day, month, year)
            return "https://app.growthday.com/featured?dt=\(formattedDate)"
    }
    var requiredEntitlements: [String?]? = nil
    init(from entity: EntityWithoutChildren) {
        self.visibility = entity.visibility
        self.id = entity.id
        self.title = entity.title
        self.description = entity.description
        self.entityType = entity.entityType
        self.images = entity.images
        self.rootEntityId = entity.rootEntityId
        self.assets = entity.assets
        self.publishAt = entity.publishAt
    }
    
    @MainActor
    func action(context: SearchContext) async {
        guard let player = context.player else { return }
        
        player.mode = .portrait
        
        if let locator = assets?.items.first?.locator {
            player.add([self.asAVPlayerItem()])
        }
    }
}
