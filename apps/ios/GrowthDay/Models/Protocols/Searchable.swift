import Foundation

protocol Searchable: Codable {
    var id: String { get set }
    var slugId: String? { get }
    var title: String { get }
    var description: String? { get }
    var entityType: EntityType? { get }
    var images: ImageResponse? { get }
    var playbackContents: PlaybackContentsResponse? { get }
    var children: SearchableResponse? { get }
}

struct SearchEntitiesResponse: Codable {
    var searchEntities: SearchableResponse
}

struct SearchableResponse: Codable {
    var nextToken: String?
    var items: [Searchable]
    var total: Int?

    enum CodingKeys: String, CodingKey {
        case nextToken
        case items
        case total
        case entityType
    }

    init(from decoder: Decoder) throws {
        let container = try decoder.container(keyedBy: CodingKeys.self)
        nextToken = try container.decodeIfPresent(String.self, forKey: .nextToken)
        total = try container.decodeIfPresent(Int.self, forKey: .total)
        var itemsArrayForType = try container.nestedUnkeyedContainer(forKey: .items)
        var items = [Searchable]()

        var itemsArray = itemsArrayForType
        while !itemsArray.isAtEnd {
            let item = try itemsArray.nestedContainer(keyedBy: CodingKeys.self)
            let type = try item.decode(EntityType.self, forKey: .entityType)
            switch type {
            case .course:
                items.append(try itemsArrayForType.decode(Course.self))
            case .courseChapter:
                items.append(try itemsArrayForType.decode(CourseChapter.self))
            case .courseLesson:
                items.append(try itemsArrayForType.decode(CourseLesson.self))
            case .dailyFire:
                items.append(try itemsArrayForType.decode(DailyFire.self))
            case .replay:
                items.append(try itemsArrayForType.decode(Replay.self))
            case .featuredVideo:
                items.append(try itemsArrayForType.decode(Replay.self)) // Swap this when implementing Featured Vid.
            }
        }

        self.items = items
    }

    func encode(to encoder: Encoder) throws {
        var container = encoder.container(keyedBy: CodingKeys.self)
        try container.encode(nextToken, forKey: .nextToken)

        var itemsArray = container.nestedUnkeyedContainer(forKey: .items)
        for item in items {
            switch item.entityType {
            case .course:
                try itemsArray.encode(item as! Course)
            case .courseChapter:
                try itemsArray.encode(item as! CourseChapter)
            case .courseLesson:
                try itemsArray.encode(item as! CourseLesson)
            case .dailyFire:
                try itemsArray.encode(item as! DailyFire)
            case .replay:
                try itemsArray.encode(item as! Replay)
            default:
                try itemsArray.encode(item as! Replay) // Swap this when implementing featured vid.
            }
        }
    }
}


enum EntityType: String, Codable {
    case dailyFire = "DAILYFIRE"
    case replay = "REPLAY"
    case featuredVideo = "FEATUREDVIDEO"
    case courseLesson = "COURSE_LESSON"
    case courseChapter = "COURSE_CHAPTER"
    case course = "COURSE"
}
