// swiftlint:disable all
import Amplify
import Foundation

public struct EntityLike: Model {
  public let id: String
  internal var _entity: LazyReference<SocialProof>
  public var entity: SocialProof?   {
      get async throws { 
        try await _entity.get()
      } 
    }
  internal var _userProfile: LazyReference<UserProfile>
  public var userProfile: UserProfile?   {
      get async throws { 
        try await _userProfile.get()
      } 
    }
  public var createdAt: Temporal.DateTime?
  public var updatedAt: Temporal.DateTime?
  
  public init(id: String = UUID().uuidString,
      entity: SocialProof? = nil,
      userProfile: UserProfile? = nil) {
    self.init(id: id,
      entity: entity,
      userProfile: userProfile,
      createdAt: nil,
      updatedAt: nil)
  }
  internal init(id: String = UUID().uuidString,
      entity: SocialProof? = nil,
      userProfile: UserProfile? = nil,
      createdAt: Temporal.DateTime? = nil,
      updatedAt: Temporal.DateTime? = nil) {
      self.id = id
      self._entity = LazyReference(entity)
      self._userProfile = LazyReference(userProfile)
      self.createdAt = createdAt
      self.updatedAt = updatedAt
  }
  public mutating func setEntity(_ entity: SocialProof? = nil) {
    self._entity = LazyReference(entity)
  }
  public mutating func setUserProfile(_ userProfile: UserProfile? = nil) {
    self._userProfile = LazyReference(userProfile)
  }
  public init(from decoder: Decoder) throws {
      let values = try decoder.container(keyedBy: CodingKeys.self)
      id = try values.decode(String.self, forKey: .id)
      _entity = try values.decodeIfPresent(LazyReference<SocialProof>.self, forKey: .entity) ?? LazyReference(identifiers: nil)
      _userProfile = try values.decodeIfPresent(LazyReference<UserProfile>.self, forKey: .userProfile) ?? LazyReference(identifiers: nil)
      createdAt = try? values.decode(Temporal.DateTime?.self, forKey: .createdAt)
      updatedAt = try? values.decode(Temporal.DateTime?.self, forKey: .updatedAt)
  }
  public func encode(to encoder: Encoder) throws {
      var container = encoder.container(keyedBy: CodingKeys.self)
      try container.encode(id, forKey: .id)
      try container.encode(_entity, forKey: .entity)
      try container.encode(_userProfile, forKey: .userProfile)
      try container.encode(createdAt, forKey: .createdAt)
      try container.encode(updatedAt, forKey: .updatedAt)
  }
}