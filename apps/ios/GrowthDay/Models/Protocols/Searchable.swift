import Foundation
import Amplify
import AVFoundation

/// Generic type for Courses, Replays, and other searchable items.
/// This protocol is intended to be used to display search results in a List/Card UI,
/// then delegate the tap action to the model implementing Searchable.
protocol Searchable: Codable {
    var rootEntityId: String? { get }
    var id: String { get }
    var title: String { get }
    var description: String? { get }
    var entityType: EntityType { get }
    var images: [EntityImage?]? { get }
    var imageUrl: URL? { get }
    var recommendationId: String? { get }
    var imagePortraitUrl: URL? { get }
    var requiredEntitlements: [String?]? { get }

    /// Used by any `Searchable` to perform actions when item is shown in the UI as a card.
    func action(context: SearchContext) async
}

extension Searchable {
    /// Utility function used by any `Searchable` to render an image in the UI on a card.
    var imageUrl: URL? {
        if let url = images?.first?.unsafelyUnwrapped.url {
            return URL(string: url)
        } else {
            return nil
        }
    }
    /// Utility function used by any `Searchable` to render the portrait image in the UI on a card.
    var imagePortraitUrl: URL? {
        if let portraitImage = images?.compactMap({ $0 }).first(where: { $0.imageType == .portrait }) {
            return URL(string: portraitImage.url)
        }
        return nil
    }
}

struct SearchContext {
    var player: MediaPlayerModel?
}
