import Foundation
import AVFoundation
import Amplify

//extension RecentlyPlayed: Searchable {
//    var slugId: String {
//        entity?.slugId ?? ""
//    }
//    
//    var description: String? {
//        entity?.description ?? ""
//    }
//    
//    var entityType: EntityType {
//        entity?.entityType ?? EntityType.replay
//    }
//    
//    var images: List<Image>? {
//        entity?.images
//    }
//    
//    var playbackContents: List<Asset>? {
//        entity?.playbackContents
//    }
//    
//    var children: List<Entity>? {
//        entity?.children
//    }
//    
//    func action(context: SearchContext) {
//        if let player = context.player {
//            player.add(AVPlayerItems)
//        }
//    }
//    
//    var id: String {
//        get {
//            self.entityId
//        }
//    }
//    
//    var imageUrl: URL? {
//        if let url = entity?.images?.first?.url {
//            return (URL(string: url))
//        } else {
//            return nil
//        }
//    }
//    
//    var title: String {
//        if let title = entity?.title {
//            return title
//        } else {
//            return ""
//        }
//    }
//    
//    var AVPlayerItems: [AVPlayerItem?] {
//        var playerItems: [AVPlayerItem?] = []
//        
//        if let entity = entity {
//            switch entity.entityType {
//            case .replay:
//                playerItems = Replay(entity).AVPlayerItems
//            case .course:
//                playerItems = Course(entity).AVPlayerItems
//            default:
//                playerItems = []
//            }
//        }
//        
//        return playerItems
//    }
//}
