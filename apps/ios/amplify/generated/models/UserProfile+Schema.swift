// swiftlint:disable all
import Amplify
import Foundation

extension UserProfile {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case owner
    case displayName
    case bio
    case totalCoinsCount
    case profileImage
    case cover
    case publicProfileId
    case badges
    case attributes
    case socialMediaLinks
    case entityLikes
    case commentLikes
    case comments
    case messages
    case activeViewSessions
    case rsvps
    case leaderboards
    case meetups
    case createdAt
    case updatedAt
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let userProfile = UserProfile.keys
    
    model.authRules = [
      rule(allow: .private, operations: [.read]),
      rule(allow: .groups, groupClaim: "cognito:groups", groups: ["content"], provider: .userPools, operations: [.create, .update, .delete, .read]),
      rule(allow: .owner, ownerField: "owner", identityClaim: "cognito:username", provider: .userPools, operations: [.create, .update, .delete, .read])
    ]
    
    model.listPluralName = "UserProfiles"
    model.syncPluralName = "UserProfiles"
    
    model.attributes(
      .index(fields: ["owner"], name: nil),
      .index(fields: ["publicProfileId"], name: "userProfilesByPublicProfileId"),
      .primaryKey(fields: [userProfile.owner])
    )
    
    model.fields(
      .field(userProfile.owner, is: .required, ofType: .string),
      .field(userProfile.displayName, is: .optional, ofType: .string),
      .field(userProfile.bio, is: .optional, ofType: .string),
      .field(userProfile.totalCoinsCount, is: .optional, ofType: .int),
      .field(userProfile.profileImage, is: .optional, ofType: .embedded(type: CdnImage.self)),
      .field(userProfile.cover, is: .optional, ofType: .embedded(type: CdnImage.self)),
      .field(userProfile.publicProfileId, is: .required, ofType: .string),
      .field(userProfile.badges, is: .optional, ofType: .embedded(type: UserProfileBadges.self)),
      .field(userProfile.attributes, is: .optional, ofType: .embedded(type: UserAttributes.self)),
      .field(userProfile.socialMediaLinks, is: .optional, ofType: .embedded(type: SocialMediaLinks.self)),
      .hasMany(userProfile.entityLikes, is: .optional, ofType: EntityLike.self, associatedFields: [EntityLike.keys.userProfile]),
      .hasMany(userProfile.commentLikes, is: .optional, ofType: CommentLike.self, associatedFields: [CommentLike.keys.userProfile]),
      .hasMany(userProfile.comments, is: .optional, ofType: Comment.self, associatedFields: [Comment.keys.author]),
      .hasMany(userProfile.messages, is: .optional, ofType: Message.self, associatedFields: [Message.keys.author]),
      .hasMany(userProfile.activeViewSessions, is: .optional, ofType: ActiveViewSession.self, associatedFields: [ActiveViewSession.keys.userProfile]),
      .hasMany(userProfile.rsvps, is: .optional, ofType: EventRsvp.self, associatedFields: [EventRsvp.keys.userProfile]),
      .hasMany(userProfile.leaderboards, is: .optional, ofType: Leaderboard.self, associatedFields: [Leaderboard.keys.profile]),
      .hasMany(userProfile.meetups, is: .optional, ofType: Meetup.self, associatedFields: [Meetup.keys.author]),
      .field(userProfile.createdAt, is: .optional, isReadOnly: true, ofType: .dateTime),
      .field(userProfile.updatedAt, is: .optional, isReadOnly: true, ofType: .dateTime)
    )
    }
    public class Path: ModelPath<UserProfile> { }
    
    public static var rootPath: PropertyContainerPath? { Path() }
}

extension UserProfile: ModelIdentifiable {
  public typealias IdentifierFormat = ModelIdentifierFormat.Custom
  public typealias IdentifierProtocol = ModelIdentifier<Self, ModelIdentifierFormat.Custom>
}

extension UserProfile.IdentifierProtocol {
  public static func identifier(owner: String) -> Self {
    .make(fields:[(name: "owner", value: owner)])
  }
}
extension ModelPath where ModelType == UserProfile {
  public var owner: FieldPath<String>   {
      string("owner") 
    }
  public var displayName: FieldPath<String>   {
      string("displayName") 
    }
  public var bio: FieldPath<String>   {
      string("bio") 
    }
  public var totalCoinsCount: FieldPath<Int>   {
      int("totalCoinsCount") 
    }
  public var publicProfileId: FieldPath<String>   {
      string("publicProfileId") 
    }
  public var entityLikes: ModelPath<EntityLike>   {
      EntityLike.Path(name: "entityLikes", isCollection: true, parent: self) 
    }
  public var commentLikes: ModelPath<CommentLike>   {
      CommentLike.Path(name: "commentLikes", isCollection: true, parent: self) 
    }
  public var comments: ModelPath<Comment>   {
      Comment.Path(name: "comments", isCollection: true, parent: self) 
    }
  public var messages: ModelPath<Message>   {
      Message.Path(name: "messages", isCollection: true, parent: self) 
    }
  public var activeViewSessions: ModelPath<ActiveViewSession>   {
      ActiveViewSession.Path(name: "activeViewSessions", isCollection: true, parent: self) 
    }
  public var rsvps: ModelPath<EventRsvp>   {
      EventRsvp.Path(name: "rsvps", isCollection: true, parent: self) 
    }
  public var leaderboards: ModelPath<Leaderboard>   {
      Leaderboard.Path(name: "leaderboards", isCollection: true, parent: self) 
    }
  public var meetups: ModelPath<Meetup>   {
      Meetup.Path(name: "meetups", isCollection: true, parent: self) 
    }
  public var createdAt: FieldPath<Temporal.DateTime>   {
      datetime("createdAt") 
    }
  public var updatedAt: FieldPath<Temporal.DateTime>   {
      datetime("updatedAt") 
    }
}