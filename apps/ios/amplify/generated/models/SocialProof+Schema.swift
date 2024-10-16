// swiftlint:disable all
import Amplify
import Foundation

extension SocialProof {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case parentId
    case version
    case likesCount
    case joinCount
    case commentsCount
    case sharesCount
    case viewerCount
    case rsvpCount
    case entityLikes
    case commentLikes
    case viewSessions
    case rsvps
    case meetup
    case createdAt
    case updatedAt
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let socialProof = SocialProof.keys
    
    model.authRules = [
      rule(allow: .public, provider: .iam, operations: [.read]),
      rule(allow: .public, provider: .apiKey, operations: [.read]),
      rule(allow: .private, operations: [.create, .read, .update]),
      rule(allow: .groups, groupClaim: "cognito:groups", groups: ["content"], provider: .userPools, operations: [.create, .update, .delete, .read])
    ]
    
    model.listPluralName = "SocialProofs"
    model.syncPluralName = "SocialProofs"
    
    model.attributes(
      .index(fields: ["parentId"], name: nil),
      .primaryKey(fields: [socialProof.parentId])
    )
    
    model.fields(
      .field(socialProof.parentId, is: .required, ofType: .string),
      .field(socialProof.version, is: .optional, ofType: .int),
      .field(socialProof.likesCount, is: .optional, ofType: .int),
      .field(socialProof.joinCount, is: .optional, ofType: .int),
      .field(socialProof.commentsCount, is: .optional, ofType: .int),
      .field(socialProof.sharesCount, is: .optional, ofType: .int),
      .field(socialProof.viewerCount, is: .optional, ofType: .int),
      .field(socialProof.rsvpCount, is: .optional, ofType: .int),
      .hasMany(socialProof.entityLikes, is: .optional, ofType: EntityLike.self, associatedFields: [EntityLike.keys.socialProof]),
      .hasMany(socialProof.commentLikes, is: .optional, ofType: CommentLike.self, associatedFields: [CommentLike.keys.socialProof]),
      .hasMany(socialProof.viewSessions, is: .optional, ofType: ActiveViewSession.self, associatedFields: [ActiveViewSession.keys.socialProof]),
      .hasMany(socialProof.rsvps, is: .optional, ofType: EventRSVP.self, associatedFields: [EventRSVP.keys.socialProof]),
      .belongsTo(socialProof.meetup, is: .optional, ofType: Meetup.self, targetNames: ["meetupId"]),
      .field(socialProof.createdAt, is: .optional, isReadOnly: true, ofType: .dateTime),
      .field(socialProof.updatedAt, is: .optional, isReadOnly: true, ofType: .dateTime)
    )
    }
    public class Path: ModelPath<SocialProof> { }
    
    public static var rootPath: PropertyContainerPath? { Path() }
}

extension SocialProof: ModelIdentifiable {
  public typealias IdentifierFormat = ModelIdentifierFormat.Custom
  public typealias IdentifierProtocol = ModelIdentifier<Self, ModelIdentifierFormat.Custom>
}

extension SocialProof.IdentifierProtocol {
  public static func identifier(parentId: String) -> Self {
    .make(fields:[(name: "parentId", value: parentId)])
  }
}
extension ModelPath where ModelType == SocialProof {
  public var parentId: FieldPath<String>   {
      string("parentId") 
    }
  public var version: FieldPath<Int>   {
      int("version") 
    }
  public var likesCount: FieldPath<Int>   {
      int("likesCount") 
    }
  public var joinCount: FieldPath<Int>   {
      int("joinCount") 
    }
  public var commentsCount: FieldPath<Int>   {
      int("commentsCount") 
    }
  public var sharesCount: FieldPath<Int>   {
      int("sharesCount") 
    }
  public var viewerCount: FieldPath<Int>   {
      int("viewerCount") 
    }
  public var rsvpCount: FieldPath<Int>   {
      int("rsvpCount") 
    }
  public var entityLikes: ModelPath<EntityLike>   {
      EntityLike.Path(name: "entityLikes", isCollection: true, parent: self) 
    }
  public var commentLikes: ModelPath<CommentLike>   {
      CommentLike.Path(name: "commentLikes", isCollection: true, parent: self) 
    }
  public var viewSessions: ModelPath<ActiveViewSession>   {
      ActiveViewSession.Path(name: "viewSessions", isCollection: true, parent: self) 
    }
  public var rsvps: ModelPath<EventRSVP>   {
      EventRSVP.Path(name: "rsvps", isCollection: true, parent: self) 
    }
  public var meetup: ModelPath<Meetup>   {
      Meetup.Path(name: "meetup", parent: self) 
    }
  public var createdAt: FieldPath<Temporal.DateTime>   {
      datetime("createdAt") 
    }
  public var updatedAt: FieldPath<Temporal.DateTime>   {
      datetime("updatedAt") 
    }
}