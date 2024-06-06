// swiftlint:disable all
import Amplify
import Foundation

public struct SocialProof: Model {
  public let entityId: String
  public var likesCount: Int?
  public var likes: List<EntityLike>?
  public var createdAt: Temporal.DateTime?
  public var updatedAt: Temporal.DateTime?
  
  public init(entityId: String,
      likesCount: Int? = nil,
      likes: List<EntityLike>? = []) {
    self.init(entityId: entityId,
      likesCount: likesCount,
      likes: likes,
      createdAt: nil,
      updatedAt: nil)
  }
  internal init(entityId: String,
      likesCount: Int? = nil,
      likes: List<EntityLike>? = [],
      createdAt: Temporal.DateTime? = nil,
      updatedAt: Temporal.DateTime? = nil) {
      self.entityId = entityId
      self.likesCount = likesCount
      self.likes = likes
      self.createdAt = createdAt
      self.updatedAt = updatedAt
  }
}