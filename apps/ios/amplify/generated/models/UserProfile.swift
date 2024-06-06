// swiftlint:disable all
import Amplify
import Foundation

public struct UserProfile: Model {
  public let owner: String
  public var displayName: String
  public var profileImage: ProfileImage?
  public var socialMediaLinks: SocialMediaLinks?
  public var entityLikes: List<EntityLike>?
  public var commentLikes: List<CommentLike>?
  public var comments: List<Comment>?
  public var createdAt: Temporal.DateTime?
  public var updatedAt: Temporal.DateTime?
  
  public init(owner: String,
      displayName: String,
      profileImage: ProfileImage? = nil,
      socialMediaLinks: SocialMediaLinks? = nil,
      entityLikes: List<EntityLike>? = [],
      commentLikes: List<CommentLike>? = [],
      comments: List<Comment>? = []) {
    self.init(owner: owner,
      displayName: displayName,
      profileImage: profileImage,
      socialMediaLinks: socialMediaLinks,
      entityLikes: entityLikes,
      commentLikes: commentLikes,
      comments: comments,
      createdAt: nil,
      updatedAt: nil)
  }
  internal init(owner: String,
      displayName: String,
      profileImage: ProfileImage? = nil,
      socialMediaLinks: SocialMediaLinks? = nil,
      entityLikes: List<EntityLike>? = [],
      commentLikes: List<CommentLike>? = [],
      comments: List<Comment>? = [],
      createdAt: Temporal.DateTime? = nil,
      updatedAt: Temporal.DateTime? = nil) {
      self.owner = owner
      self.displayName = displayName
      self.profileImage = profileImage
      self.socialMediaLinks = socialMediaLinks
      self.entityLikes = entityLikes
      self.commentLikes = commentLikes
      self.comments = comments
      self.createdAt = createdAt
      self.updatedAt = updatedAt
  }
}