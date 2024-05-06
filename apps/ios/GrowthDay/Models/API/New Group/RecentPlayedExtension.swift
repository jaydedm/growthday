import Foundation
import AVFoundation

extension RecentPlayed: Playable {
    var id: String {
        get {
            self.entityId
        }
    }
    
    var imageUrl: URL? {
        if let url = entity?.images?.first?.url {
            return (URL(string: url))
        } else {
            return nil
        }
    }
    
    var title: String {
        if let title = entity?.title {
            return title
        } else {
            return ""
        }
    }
    
    var AVPlayerItems: [AVPlayerItem?] {
        var playerItems: [AVPlayerItem?] = []
        
        if let entity = entity {
            switch entity.entityType {
            case .replay:
                playerItems = Replay(entity).AVPlayerItems
            case .course:
                playerItems = Course(entity).AVPlayerItems
            default:
                playerItems = []
            }
        }
        
        return playerItems
    }
}
