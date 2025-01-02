// swiftlint:disable all
import Amplify
import Foundation

public struct Meetup: Model {
    public let slugId: String
    public var title: String
    public var visibility: EntityVisibility
    public var agenda: String
    public var liveState: MeetupLiveState
    public var thumbnail: MeetupThumbnail?
    public var roomUrl: String?
    public var startTime: Temporal.DateTime
    public var endTime: Temporal.DateTime
    public var duration: Double
    public var chatRoomId: String?
    internal var _author: LazyReference<UserProfile>
    public var author: UserProfile?   {
        get async throws {
            try await _author.get()
        }
    }
    public var rsvpCount: Int?
    public var rsvps: List<EventRsvp>?
    public var hostReferralId: String?
    public var version: Int?
    public var createdAt: Temporal.DateTime?
    public var updatedAt: Temporal.DateTime?
    
    public init(slugId: String,
                title: String,
                visibility: EntityVisibility,
                agenda: String,
                liveState: MeetupLiveState,
                thumbnail: MeetupThumbnail? = nil,
                roomUrl: String? = nil,
                startTime: Temporal.DateTime,
                endTime: Temporal.DateTime,
                duration: Double,
                chatRoomId: String? = nil,
                author: UserProfile? = nil,
                rsvpCount: Int? = nil,
                rsvps: List<EventRsvp>? = [],
                hostReferralId: String? = nil,
                version: Int? = nil) {
        self.init(slugId: slugId,
                  title: title,
                  visibility: visibility,
                  agenda: agenda,
                  liveState: liveState,
                  thumbnail: thumbnail,
                  roomUrl: roomUrl,
                  startTime: startTime,
                  endTime: endTime,
                  duration: duration,
                  chatRoomId: chatRoomId,
                  author: author,
                  rsvpCount: rsvpCount,
                  rsvps: rsvps,
                  hostReferralId: hostReferralId,
                  version: version,
                  createdAt: nil,
                  updatedAt: nil)
    }
    internal init(slugId: String,
                  title: String,
                  visibility: EntityVisibility,
                  agenda: String,
                  liveState: MeetupLiveState,
                  thumbnail: MeetupThumbnail? = nil,
                  roomUrl: String? = nil,
                  startTime: Temporal.DateTime,
                  endTime: Temporal.DateTime,
                  duration: Double,
                  chatRoomId: String? = nil,
                  author: UserProfile? = nil,
                  rsvpCount: Int? = nil,
                  rsvps: List<EventRsvp>? = [],
                  hostReferralId: String? = nil,
                  version: Int? = nil,
                  createdAt: Temporal.DateTime? = nil,
                  updatedAt: Temporal.DateTime? = nil) {
        self.slugId = slugId
        self.title = title
        self.visibility = visibility
        self.agenda = agenda
        self.liveState = liveState
        self.thumbnail = thumbnail
        self.roomUrl = roomUrl
        self.startTime = startTime
        self.endTime = endTime
        self.duration = duration
        self.chatRoomId = chatRoomId
        self._author = LazyReference(author)
        self.rsvpCount = rsvpCount
        self.rsvps = rsvps
        self.hostReferralId = hostReferralId
        self.version = version
        self.createdAt = createdAt
        self.updatedAt = updatedAt
    }
    public mutating func setAuthor(_ author: UserProfile? = nil) {
        self._author = LazyReference(author)
    }
    public init(from decoder: Decoder) throws {
        let values = try decoder.container(keyedBy: CodingKeys.self)
        slugId = try values.decode(String.self, forKey: .slugId)
        title = try values.decode(String.self, forKey: .title)
        visibility = try values.decode(EntityVisibility.self, forKey: .visibility)
        agenda = try values.decode(String.self, forKey: .agenda)
        liveState = try values.decode(MeetupLiveState.self, forKey: .liveState)
        thumbnail = try? values.decode(MeetupThumbnail?.self, forKey: .thumbnail)
        roomUrl = try? values.decode(String?.self, forKey: .roomUrl)
        startTime = try values.decode(Temporal.DateTime.self, forKey: .startTime)
        endTime = try values.decode(Temporal.DateTime.self, forKey: .endTime)
        duration = try values.decode(Double.self, forKey: .duration)
        chatRoomId = try? values.decode(String?.self, forKey: .chatRoomId)
        _author = try values.decodeIfPresent(LazyReference<UserProfile>.self, forKey: .author) ?? LazyReference(identifiers: nil)
        rsvpCount = try? values.decode(Int?.self, forKey: .rsvpCount)
        rsvps = try values.decodeIfPresent(List<EventRsvp>?.self, forKey: .rsvps) ?? .init()
        hostReferralId = try? values.decode(String?.self, forKey: .hostReferralId)
        version = try? values.decode(Int?.self, forKey: .version)
        createdAt = try? values.decode(Temporal.DateTime?.self, forKey: .createdAt)
        updatedAt = try? values.decode(Temporal.DateTime?.self, forKey: .updatedAt)
    }
    public func encode(to encoder: Encoder) throws {
        var container = encoder.container(keyedBy: CodingKeys.self)
        try container.encode(slugId, forKey: .slugId)
        try container.encode(title, forKey: .title)
        try container.encode(visibility, forKey: .visibility)
        try container.encode(agenda, forKey: .agenda)
        try container.encode(liveState, forKey: .liveState)
        try container.encode(thumbnail, forKey: .thumbnail)
        try container.encode(roomUrl, forKey: .roomUrl)
        try container.encode(startTime, forKey: .startTime)
        try container.encode(endTime, forKey: .endTime)
        try container.encode(duration, forKey: .duration)
        try container.encode(chatRoomId, forKey: .chatRoomId)
        try container.encode(_author, forKey: .author)
        try container.encode(rsvpCount, forKey: .rsvpCount)
        try container.encode(rsvps, forKey: .rsvps)
        try container.encode(hostReferralId, forKey: .hostReferralId)
        try container.encode(version, forKey: .version)
        try container.encode(createdAt, forKey: .createdAt)
        try container.encode(updatedAt, forKey: .updatedAt)
    }
}
