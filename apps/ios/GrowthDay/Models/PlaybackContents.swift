import Foundation

struct PlaybackContent: Codable {
    var assetType: String? = ""
    var locator: String? = ""
}

struct PlaybackContentsResponse: Codable {
    var items: [PlaybackContent]
}
