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
  public var entityLikes: List<EntityLike>?
  public var commentLikes: List<CommentLike>?
  public var createdAt: Temporal.DateTime?
  public var updatedAt: Temporal.DateTime?
  
  public init(parentId: String,
      version: Int? = nil,
      likesCount: Int? = nil,
      joinCount: Int? = nil,
      commentsCount: Int? = nil,
      sharesCount: Int? = nil,
      entityLikes: List<EntityLike>? = [],
      commentLikes: List<CommentLike>? = []) {
    self.init(parentId: parentId,
      version: version,
      likesCount: likesCount,
      joinCount: joinCount,
      commentsCount: commentsCount,
      sharesCount: sharesCount,
      entityLikes: entityLikes,
      commentLikes: commentLikes,
      createdAt: nil,
      updatedAt: nil)
  }
  internal init(parentId: String,
      version: Int? = nil,
      likesCount: Int? = nil,
      joinCount: Int? = nil,
      commentsCount: Int? = nil,
      sharesCount: Int? = nil,
      entityLikes: List<EntityLike>? = [],
      commentLikes: List<CommentLike>? = [],
      createdAt: Temporal.DateTime? = nil,
      updatedAt: Temporal.DateTime? = nil) {
      self.parentId = parentId
      self.version = version
      self.likesCount = likesCount
      self.joinCount = joinCount
      self.commentsCount = commentsCount
      self.sharesCount = sharesCount
      self.entityLikes = entityLikes
      self.commentLikes = commentLikes
      self.createdAt = createdAt
      self.updatedAt = updatedAt
  }
}