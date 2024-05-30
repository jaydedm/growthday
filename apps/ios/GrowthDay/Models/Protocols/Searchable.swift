import Foundation
import Amplify

protocol Searchable: Codable {
    var visibility: EntityVisibility { get }
    var rootSlugId: String? { get }
    var slugId: String { get }
    var title: String { get }
    var description: String? { get }
    var entityType: EntityType { get }
    var images: [EntityImage?]? { get }
    var imageUrl: URL? { get }
    func action(context: SearchContext) async
}

extension Searchable {
    var imageUrl: URL? {
        if let url = images?.first?.unsafelyUnwrapped.url {
            return URL(string: url)
        } else {
            return nil
        }
    }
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
    var searchEntities: [Entity]
}
