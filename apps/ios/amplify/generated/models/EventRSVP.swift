// swiftlint:disable all
import Amplify
import Foundation

public struct EventRsvp: Model {
  public let parentId: String
  public var parentType: EventRsvpParentType?
  public var eventStartTime: Temporal.DateTime
  public let owner: String
  internal var _userProfile: LazyReference<UserProfile>
  public var userProfile: UserProfile?   {
      get async throws { 
        try await _userProfile.get()
      } 
    }
  internal var _socialProof: LazyReference<SocialProof>
  public var socialProof: SocialProof?   {
      get async throws { 
        try await _socialProof.get()
      } 
    }
  internal var _meetup: LazyReference<Meetup>
  public var meetup: Meetup?   {
      get async throws { 
        try await _meetup.get()
      } 
    }
  public var createdAt: Temporal.DateTime
  public var updatedAt: Temporal.DateTime?
  
  public init(parentId: String,
      parentType: EventRsvpParentType? = nil,
      eventStartTime: Temporal.DateTime,
      owner: String,
      userProfile: UserProfile? = nil,
      socialProof: SocialProof? = nil,
      meetup: Meetup? = nil,
      createdAt: Temporal.DateTime) {
    self.init(parentId: parentId,
      parentType: parentType,
      eventStartTime: eventStartTime,
      owner: owner,
      userProfile: userProfile,
      socialProof: socialProof,
      meetup: meetup,
      createdAt: createdAt,
      updatedAt: nil)
  }
  internal init(parentId: String,
      parentType: EventRsvpParentType? = nil,
      eventStartTime: Temporal.DateTime,
      owner: String,
      userProfile: UserProfile? = nil,
      socialProof: SocialProof? = nil,
      meetup: Meetup? = nil,
      createdAt: Temporal.DateTime,
      updatedAt: Temporal.DateTime? = nil) {
      self.parentId = parentId
      self.parentType = parentType
      self.eventStartTime = eventStartTime
      self.owner = owner
      self._userProfile = LazyReference(userProfile)
      self._socialProof = LazyReference(socialProof)
      self._meetup = LazyReference(meetup)
      self.createdAt = createdAt
      self.updatedAt = updatedAt
  }
  public mutating func setUserProfile(_ userProfile: UserProfile? = nil) {
    self._userProfile = LazyReference(userProfile)
  }
  public mutating func setSocialProof(_ socialProof: SocialProof? = nil) {
    self._socialProof = LazyReference(socialProof)
  }
  public mutating func setMeetup(_ meetup: Meetup? = nil) {
    self._meetup = LazyReference(meetup)
  }
  public init(from decoder: Decoder) throws {
      let values = try decoder.container(keyedBy: CodingKeys.self)
      parentId = try values.decode(String.self, forKey: .parentId)
      parentType = try? values.decode(EventRsvpParentType?.self, forKey: .parentType)
      eventStartTime = try values.decode(Temporal.DateTime.self, forKey: .eventStartTime)
      owner = try values.decode(String.self, forKey: .owner)
      _userProfile = try values.decodeIfPresent(LazyReference<UserProfile>.self, forKey: .userProfile) ?? LazyReference(identifiers: nil)
      _socialProof = try values.decodeIfPresent(LazyReference<SocialProof>.self, forKey: .socialProof) ?? LazyReference(identifiers: nil)
      _meetup = try values.decodeIfPresent(LazyReference<Meetup>.self, forKey: .meetup) ?? LazyReference(identifiers: nil)
      createdAt = try values.decode(Temporal.DateTime.self, forKey: .createdAt)
      updatedAt = try? values.decode(Temporal.DateTime?.self, forKey: .updatedAt)
  }
  public func encode(to encoder: Encoder) throws {
      var container = encoder.container(keyedBy: CodingKeys.self)
      try container.encode(parentId, forKey: .parentId)
      try container.encode(parentType, forKey: .parentType)
      try container.encode(eventStartTime, forKey: .eventStartTime)
      try container.encode(owner, forKey: .owner)
      try container.encode(_userProfile, forKey: .userProfile)
      try container.encode(_socialProof, forKey: .socialProof)
      try container.encode(_meetup, forKey: .meetup)
      try container.encode(createdAt, forKey: .createdAt)
      try container.encode(updatedAt, forKey: .updatedAt)
  }
}