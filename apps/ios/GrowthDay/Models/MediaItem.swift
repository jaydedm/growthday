import Foundation
import AVKit

struct MediaItem: Codable, Identifiable {
    let id: String
    var slugId: String? = ""
    let title: String
    var description: String?
    var mediaType: MediaType?
    let images: ImageResponse?
    let playbackContents: PlaybackContentsResponse?
    var childRelationships: ChildRelationshipsResponse?
}

struct MediaItemsResponse: Codable {
    let nextToken: String?
    let items: [MediaItem]
}

struct ChildRelationshipsResponse: Codable {
    var medias: MediaItemsResponse
}

struct ChildRelationships: Codable {
    let id: String?
    let medias: [MediaItem]
}
enum MediaType: String, Codable {
    case dailyFire = "DAILYFIRE"
    case replay = "REPLAY"
    case featuredVideo = "FEATUREDVIDEO"
    case courseLesson = "COURSE_LESSON"
    case courseChapter = "COURSE_CHAPTER"
    case course = "COURSE"
}


