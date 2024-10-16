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
  public var duration: Double
  internal var _author: LazyReference<UserProfile>
  public var author: UserProfile?   {
      get async throws { 
        try await _author.get()
      } 
    }
  internal var _socialProof: LazyReference<SocialProof>
  public var socialProof: SocialProof?   {
      get async throws { 
        try await _socialProof.get()
      } 
    }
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
      duration: Double,
      author: UserProfile? = nil,
      socialProof: SocialProof? = nil) {
    self.init(slugId: slugId,
      title: title,
      visibility: visibility,
      agenda: agenda,
      liveState: liveState,
      thumbnail: thumbnail,
      roomUrl: roomUrl,
      startTime: startTime,
      duration: duration,
      author: author,
      socialProof: socialProof,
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
      duration: Double,
      author: UserProfile? = nil,
      socialProof: SocialProof? = nil,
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
      self.duration = duration
      self._author = LazyReference(author)
      self._socialProof = LazyReference(socialProof)
      self.createdAt = createdAt
      self.updatedAt = updatedAt
  }
  public mutating func setAuthor(_ author: UserProfile? = nil) {
    self._author = LazyReference(author)
  }
  public mutating func setSocialProof(_ socialProof: SocialProof? = nil) {
    self._socialProof = LazyReference(socialProof)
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
      duration = try values.decode(Double.self, forKey: .duration)
      _author = try values.decodeIfPresent(LazyReference<UserProfile>.self, forKey: .author) ?? LazyReference(identifiers: nil)
      _socialProof = try values.decodeIfPresent(LazyReference<SocialProof>.self, forKey: .socialProof) ?? LazyReference(identifiers: nil)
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
      try container.encode(duration, forKey: .duration)
      try container.encode(_author, forKey: .author)
      try container.encode(_socialProof, forKey: .socialProof)
      try container.encode(createdAt, forKey: .createdAt)
      try container.encode(updatedAt, forKey: .updatedAt)
  }
}