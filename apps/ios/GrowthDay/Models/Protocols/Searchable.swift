import Foundation
import Amplify

protocol Searchable: Codable {
    var id: String { get }
    var slugId: String { get }
    var title: String { get }
    var description: String? { get }
    var entityType: EntityType { get }
    var images: List<Image>? { get }
    var playbackContents: List<Asset>? { get }
    var children: List<Entity>? { get }
    var imageUrl: URL? { get }
    func action(context: SearchContext)
}

struct SearchContext {
    var player: MediaPlayerModel?
    var homeNavigation: HomeNavigation?
    var learnNavigation: LearnNavigation?
}

struct SearchEntitiesResponse: Codable {
    var searchEntities: SearchableResponse
}

struct SearchableResponse: Codable {
    var nextToken: String?
    var items: [Entity]
    var total: Int?
}
