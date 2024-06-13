import Foundation
import AVFoundation
import Amplify

struct Replay: Searchable, Playable {
    var visibility: EntityVisibility
    var slugId: String = ""
    var title: String
    var description: String?
    var entityType: EntityType
    var images: [EntityImage?]?
    var rootSlugId: String?
    var assets: Items<Asset>?
    
    init(from entity: EntityWithoutChildren) {
        self.visibility = entity.visibility
        self.slugId = entity.slugId
        self.title = entity.title
        self.description = entity.description
        self.entityType = entity.entityType
        self.images = entity.images
        self.rootSlugId = entity.rootSlugId
        self.assets = entity.assets
    }
    
    func action(context: SearchContext) async {
        guard let player = context.player else { return }
        
        if let locator = assets?.items.first?.locator {
            player.add([self.asAVPlayerItem()])
        } else {
            if let entity = await GrowthDayAPI.query(request: .getEntity(id: slugId)) {
                player.add([Replay(from: entity).asAVPlayerItem()])                
            }
        }
    }
}
