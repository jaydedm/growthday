// swiftlint:disable all
import Amplify
import Foundation

public struct UserProfile: Model {
  public let owner: String
  public var displayName: String?
  public var bio: String?
  public var profileImage: UserProfileImage?
  public var cover: UserProfileImage?
  public var publicProfileId: String
  public var socialMediaLinks: SocialMediaLinks?
  public var entityLikes: List<EntityLike>?
  public var commentLikes: List<CommentLike>?
  public var comments: List<Comment>?
  public var messages: List<Message>?
  public var activeViewSessions: List<ActiveViewSession>?
  public var rsvps: List<EventRSVP>?
  public var leaderboards: List<Leaderboard>?
  public var createdAt: Temporal.DateTime?
  public var updatedAt: Temporal.DateTime?
  
  public init(owner: String,
      displayName: String? = nil,
      bio: String? = nil,
      profileImage: UserProfileImage? = nil,
      cover: UserProfileImage? = nil,
      publicProfileId: String,
      socialMediaLinks: SocialMediaLinks? = nil,
      entityLikes: List<EntityLike>? = [],
      commentLikes: List<CommentLike>? = [],
      comments: List<Comment>? = [],
      messages: List<Message>? = [],
      activeViewSessions: List<ActiveViewSession>? = [],
      rsvps: List<EventRSVP>? = [],
      leaderboards: List<Leaderboard>? = []) {
    self.init(owner: owner,
      displayName: displayName,
      bio: bio,
      profileImage: profileImage,
      cover: cover,
      publicProfileId: publicProfileId,
      socialMediaLinks: socialMediaLinks,
      entityLikes: entityLikes,
      commentLikes: commentLikes,
      comments: comments,
      messages: messages,
      activeViewSessions: activeViewSessions,
      rsvps: rsvps,
      leaderboards: leaderboards,
      createdAt: nil,
      updatedAt: nil)
  }
  internal init(owner: String,
      displayName: String? = nil,
      bio: String? = nil,
      profileImage: UserProfileImage? = nil,
      cover: UserProfileImage? = nil,
      publicProfileId: String,
      socialMediaLinks: SocialMediaLinks? = nil,
      entityLikes: List<EntityLike>? = [],
      commentLikes: List<CommentLike>? = [],
      comments: List<Comment>? = [],
      messages: List<Message>? = [],
      activeViewSessions: List<ActiveViewSession>? = [],
      rsvps: List<EventRSVP>? = [],
      leaderboards: List<Leaderboard>? = [],
      createdAt: Temporal.DateTime? = nil,
      updatedAt: Temporal.DateTime? = nil) {
      self.owner = owner
      self.displayName = displayName
      self.bio = bio
      self.profileImage = profileImage
      self.cover = cover
      self.publicProfileId = publicProfileId
      self.socialMediaLinks = socialMediaLinks
      self.entityLikes = entityLikes
      self.commentLikes = commentLikes
      self.comments = comments
      self.messages = messages
      self.activeViewSessions = activeViewSessions
      self.rsvps = rsvps
      self.leaderboards = leaderboards
      self.createdAt = createdAt
      self.updatedAt = updatedAt
  }
}