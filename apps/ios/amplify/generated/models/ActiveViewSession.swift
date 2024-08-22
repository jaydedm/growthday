// swiftlint:disable all
import Amplify
import Foundation

public struct ActiveViewSession: Model {
  public let id: String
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
  public var heartbeatCount: Int
  public var createdAt: Temporal.DateTime
  public var updatedAt: Temporal.DateTime
  
  public init(id: String = UUID().uuidString,
      userProfile: UserProfile? = nil,
      socialProof: SocialProof? = nil,
      heartbeatCount: Int,
      createdAt: Temporal.DateTime,
      updatedAt: Temporal.DateTime) {
      self.id = id
      self._userProfile = LazyReference(userProfile)
      self._socialProof = LazyReference(socialProof)
      self.heartbeatCount = heartbeatCount
      self.createdAt = createdAt
      self.updatedAt = updatedAt
  }
  public mutating func setUserProfile(_ userProfile: UserProfile? = nil) {
    self._userProfile = LazyReference(userProfile)
  }
  public mutating func setSocialProof(_ socialProof: SocialProof? = nil) {
    self._socialProof = LazyReference(socialProof)
  }
  public init(from decoder: Decoder) throws {
      let values = try decoder.container(keyedBy: CodingKeys.self)
      id = try values.decode(String.self, forKey: .id)
      _userProfile = try values.decodeIfPresent(LazyReference<UserProfile>.self, forKey: .userProfile) ?? LazyReference(identifiers: nil)
      _socialProof = try values.decodeIfPresent(LazyReference<SocialProof>.self, forKey: .socialProof) ?? LazyReference(identifiers: nil)
      heartbeatCount = try values.decode(Int.self, forKey: .heartbeatCount)
      createdAt = try values.decode(Temporal.DateTime.self, forKey: .createdAt)
      updatedAt = try values.decode(Temporal.DateTime.self, forKey: .updatedAt)
  }
  public func encode(to encoder: Encoder) throws {
      var container = encoder.container(keyedBy: CodingKeys.self)
      try container.encode(id, forKey: .id)
      try container.encode(_userProfile, forKey: .userProfile)
      try container.encode(_socialProof, forKey: .socialProof)
      try container.encode(heartbeatCount, forKey: .heartbeatCount)
      try container.encode(createdAt, forKey: .createdAt)
      try container.encode(updatedAt, forKey: .updatedAt)
  }
}