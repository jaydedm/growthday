// swiftlint:disable all
import Amplify
import Foundation

public struct SocialProof: Model {
  public let parentId: String
  public var version: Int?
  public var likesCount: Int?
  public var joinCount: Int?
  public var commentsCount: Int?
  public var sharesCount: Int?
  public var viewerCount: Int?
  public var rsvpCount: Int?
  public var entityLikes: List<EntityLike>?
  public var commentLikes: List<CommentLike>?
  public var viewSessions: List<ActiveViewSession>?
  public var rsvps: List<EventRSVP>?
  internal var _meetup: LazyReference<Meetup>
  public var meetup: Meetup?   {
      get async throws { 
        try await _meetup.get()
      } 
    }
  public var createdAt: Temporal.DateTime?
  public var updatedAt: Temporal.DateTime?
  
  public init(parentId: String,
      version: Int? = nil,
      likesCount: Int? = nil,
      joinCount: Int? = nil,
      commentsCount: Int? = nil,
      sharesCount: Int? = nil,
      viewerCount: Int? = nil,
      rsvpCount: Int? = nil,
      entityLikes: List<EntityLike>? = [],
      commentLikes: List<CommentLike>? = [],
      viewSessions: List<ActiveViewSession>? = [],
      rsvps: List<EventRSVP>? = [],
      meetup: Meetup? = nil) {
    self.init(parentId: parentId,
      version: version,
      likesCount: likesCount,
      joinCount: joinCount,
      commentsCount: commentsCount,
      sharesCount: sharesCount,
      viewerCount: viewerCount,
      rsvpCount: rsvpCount,
      entityLikes: entityLikes,
      commentLikes: commentLikes,
      viewSessions: viewSessions,
      rsvps: rsvps,
      meetup: meetup,
      createdAt: nil,
      updatedAt: nil)
  }
  internal init(parentId: String,
      version: Int? = nil,
      likesCount: Int? = nil,
      joinCount: Int? = nil,
      commentsCount: Int? = nil,
      sharesCount: Int? = nil,
      viewerCount: Int? = nil,
      rsvpCount: Int? = nil,
      entityLikes: List<EntityLike>? = [],
      commentLikes: List<CommentLike>? = [],
      viewSessions: List<ActiveViewSession>? = [],
      rsvps: List<EventRSVP>? = [],
      meetup: Meetup? = nil,
      createdAt: Temporal.DateTime? = nil,
      updatedAt: Temporal.DateTime? = nil) {
      self.parentId = parentId
      self.version = version
      self.likesCount = likesCount
      self.joinCount = joinCount
      self.commentsCount = commentsCount
      self.sharesCount = sharesCount
      self.viewerCount = viewerCount
      self.rsvpCount = rsvpCount
      self.entityLikes = entityLikes
      self.commentLikes = commentLikes
      self.viewSessions = viewSessions
      self.rsvps = rsvps
      self._meetup = LazyReference(meetup)
      self.createdAt = createdAt
      self.updatedAt = updatedAt
  }
  public mutating func setMeetup(_ meetup: Meetup? = nil) {
    self._meetup = LazyReference(meetup)
  }
  public init(from decoder: Decoder) throws {
      let values = try decoder.container(keyedBy: CodingKeys.self)
      parentId = try values.decode(String.self, forKey: .parentId)
      version = try? values.decode(Int?.self, forKey: .version)
      likesCount = try? values.decode(Int?.self, forKey: .likesCount)
      joinCount = try? values.decode(Int?.self, forKey: .joinCount)
      commentsCount = try? values.decode(Int?.self, forKey: .commentsCount)
      sharesCount = try? values.decode(Int?.self, forKey: .sharesCount)
      viewerCount = try? values.decode(Int?.self, forKey: .viewerCount)
      rsvpCount = try? values.decode(Int?.self, forKey: .rsvpCount)
      entityLikes = try values.decodeIfPresent(List<EntityLike>?.self, forKey: .entityLikes) ?? .init()
      commentLikes = try values.decodeIfPresent(List<CommentLike>?.self, forKey: .commentLikes) ?? .init()
      viewSessions = try values.decodeIfPresent(List<ActiveViewSession>?.self, forKey: .viewSessions) ?? .init()
      rsvps = try values.decodeIfPresent(List<EventRSVP>?.self, forKey: .rsvps) ?? .init()
      _meetup = try values.decodeIfPresent(LazyReference<Meetup>.self, forKey: .meetup) ?? LazyReference(identifiers: nil)
      createdAt = try? values.decode(Temporal.DateTime?.self, forKey: .createdAt)
      updatedAt = try? values.decode(Temporal.DateTime?.self, forKey: .updatedAt)
  }
  public func encode(to encoder: Encoder) throws {
      var container = encoder.container(keyedBy: CodingKeys.self)
      try container.encode(parentId, forKey: .parentId)
      try container.encode(version, forKey: .version)
      try container.encode(likesCount, forKey: .likesCount)
      try container.encode(joinCount, forKey: .joinCount)
      try container.encode(commentsCount, forKey: .commentsCount)
      try container.encode(sharesCount, forKey: .sharesCount)
      try container.encode(viewerCount, forKey: .viewerCount)
      try container.encode(rsvpCount, forKey: .rsvpCount)
      try container.encode(entityLikes, forKey: .entityLikes)
      try container.encode(commentLikes, forKey: .commentLikes)
      try container.encode(viewSessions, forKey: .viewSessions)
      try container.encode(rsvps, forKey: .rsvps)
      try container.encode(_meetup, forKey: .meetup)
      try container.encode(createdAt, forKey: .createdAt)
      try container.encode(updatedAt, forKey: .updatedAt)
  }
}