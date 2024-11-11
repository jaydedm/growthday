// swiftlint:disable all
import Amplify
import Foundation

public struct UserProfile: Model {
  public let owner: String
  public var displayName: String?
  public var bio: String?
  public var totalCoinsCount: Int?
  public var profileImage: CdnImage?
  public var cover: CdnImage?
  public var publicProfileId: String
  public var badges: UserProfileBadges?
  public var attributes: UserAttributes?
  public var socialMediaLinks: SocialMediaLinks?
  public var entityLikes: List<EntityLike>?
  public var commentLikes: List<CommentLike>?
  public var comments: List<Comment>?
  public var messages: List<Message>?
  public var activeViewSessions: List<ActiveViewSession>?
  public var rsvps: List<EventRsvp>?
  public var leaderboards: List<Leaderboard>?
  public var meetups: List<Meetup>?
  public var createdAt: Temporal.DateTime?
  public var updatedAt: Temporal.DateTime?
  
  public init(owner: String,
      displayName: String? = nil,
      bio: String? = nil,
      totalCoinsCount: Int? = nil,
      profileImage: CdnImage? = nil,
      cover: CdnImage? = nil,
      publicProfileId: String,
      badges: UserProfileBadges? = nil,
      attributes: UserAttributes? = nil,
      socialMediaLinks: SocialMediaLinks? = nil,
      entityLikes: List<EntityLike>? = [],
      commentLikes: List<CommentLike>? = [],
      comments: List<Comment>? = [],
      messages: List<Message>? = [],
      activeViewSessions: List<ActiveViewSession>? = [],
      rsvps: List<EventRsvp>? = [],
      leaderboards: List<Leaderboard>? = [],
      meetups: List<Meetup>? = []) {
    self.init(owner: owner,
      displayName: displayName,
      bio: bio,
      totalCoinsCount: totalCoinsCount,
      profileImage: profileImage,
      cover: cover,
      publicProfileId: publicProfileId,
      badges: badges,
      attributes: attributes,
      socialMediaLinks: socialMediaLinks,
      entityLikes: entityLikes,
      commentLikes: commentLikes,
      comments: comments,
      messages: messages,
      activeViewSessions: activeViewSessions,
      rsvps: rsvps,
      leaderboards: leaderboards,
      meetups: meetups,
      createdAt: nil,
      updatedAt: nil)
  }
  internal init(owner: String,
      displayName: String? = nil,
      bio: String? = nil,
      totalCoinsCount: Int? = nil,
      profileImage: CdnImage? = nil,
      cover: CdnImage? = nil,
      publicProfileId: String,
      badges: UserProfileBadges? = nil,
      attributes: UserAttributes? = nil,
      socialMediaLinks: SocialMediaLinks? = nil,
      entityLikes: List<EntityLike>? = [],
      commentLikes: List<CommentLike>? = [],
      comments: List<Comment>? = [],
      messages: List<Message>? = [],
      activeViewSessions: List<ActiveViewSession>? = [],
      rsvps: List<EventRsvp>? = [],
      leaderboards: List<Leaderboard>? = [],
      meetups: List<Meetup>? = [],
      createdAt: Temporal.DateTime? = nil,
      updatedAt: Temporal.DateTime? = nil) {
      self.owner = owner
      self.displayName = displayName
      self.bio = bio
      self.totalCoinsCount = totalCoinsCount
      self.profileImage = profileImage
      self.cover = cover
      self.publicProfileId = publicProfileId
      self.badges = badges
      self.attributes = attributes
      self.socialMediaLinks = socialMediaLinks
      self.entityLikes = entityLikes
      self.commentLikes = commentLikes
      self.comments = comments
      self.messages = messages
      self.activeViewSessions = activeViewSessions
      self.rsvps = rsvps
      self.leaderboards = leaderboards
      self.meetups = meetups
      self.createdAt = createdAt
      self.updatedAt = updatedAt
  }
}