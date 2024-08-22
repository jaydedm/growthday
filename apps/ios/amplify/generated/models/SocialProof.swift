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
      rsvps: List<EventRSVP>? = []) {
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
      self.createdAt = createdAt
      self.updatedAt = updatedAt
  }
}