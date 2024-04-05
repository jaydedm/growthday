import Foundation

struct MediaItem: Codable, Identifiable {
    let id: String
    var slugId: String? = ""
    let title: String
    var description: String? = ""
    var mediaType: String? = ""
    let images: ImageResponse
}


