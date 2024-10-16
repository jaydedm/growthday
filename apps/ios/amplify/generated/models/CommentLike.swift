// swiftlint:disable all
import Amplify
import Foundation

public struct CommentLike: Model {
  public let id: String
  public var threadId: String
  internal var _socialProof: LazyReference<SocialProof>
  public var socialProof: SocialProof?   {
      get async throws { 
        try await _socialProof.get()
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
      threadId: String,
      socialProof: SocialProof? = nil,
      userProfile: UserProfile? = nil) {
    self.init(id: id,
      threadId: threadId,
      socialProof: socialProof,
      userProfile: userProfile,
      createdAt: nil,
      updatedAt: nil)
  }
  internal init(id: String = UUID().uuidString,
      threadId: String,
      socialProof: SocialProof? = nil,
      userProfile: UserProfile? = nil,
      createdAt: Temporal.DateTime? = nil,
      updatedAt: Temporal.DateTime? = nil) {
      self.id = id
      self.threadId = threadId
      self._socialProof = LazyReference(socialProof)
      self._userProfile = LazyReference(userProfile)
      self.createdAt = createdAt
      self.updatedAt = updatedAt
  }
  public mutating func setSocialProof(_ socialProof: SocialProof? = nil) {
    self._socialProof = LazyReference(socialProof)
  }
  public mutating func setUserProfile(_ userProfile: UserProfile? = nil) {
    self._userProfile = LazyReference(userProfile)
  }
  public init(from decoder: Decoder) throws {
      let values = try decoder.container(keyedBy: CodingKeys.self)
      id = try values.decode(String.self, forKey: .id)
      threadId = try values.decode(String.self, forKey: .threadId)
      _socialProof = try values.decodeIfPresent(LazyReference<SocialProof>.self, forKey: .socialProof) ?? LazyReference(identifiers: nil)
      _userProfile = try values.decodeIfPresent(LazyReference<UserProfile>.self, forKey: .userProfile) ?? LazyReference(identifiers: nil)
      createdAt = try? values.decode(Temporal.DateTime?.self, forKey: .createdAt)
      updatedAt = try? values.decode(Temporal.DateTime?.self, forKey: .updatedAt)
  }
  public func encode(to encoder: Encoder) throws {
      var container = encoder.container(keyedBy: CodingKeys.self)
      try container.encode(id, forKey: .id)
      try container.encode(threadId, forKey: .threadId)
      try container.encode(_socialProof, forKey: .socialProof)
      try container.encode(_userProfile, forKey: .userProfile)
      try container.encode(createdAt, forKey: .createdAt)
      try container.encode(updatedAt, forKey: .updatedAt)
  }
}