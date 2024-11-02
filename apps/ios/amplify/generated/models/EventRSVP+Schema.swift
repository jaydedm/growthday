// swiftlint:disable all
import Amplify
import Foundation

extension EventRsvp {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case parentId
    case parentType
    case eventStartTime
    case owner
    case userProfile
    case socialProof
    case meetup
    case createdAt
    case updatedAt
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let eventRsvp = EventRsvp.keys
    
    model.authRules = [
      rule(allow: .private, operations: [.read]),
      rule(allow: .public, provider: .iam, operations: [.read]),
      rule(allow: .public, provider: .apiKey, operations: [.read]),
      rule(allow: .groups, groupClaim: "cognito:groups", groups: ["content"], provider: .userPools, operations: [.create, .update, .delete, .read]),
      rule(allow: .owner, ownerField: "owner", identityClaim: "cognito:username", provider: .userPools, operations: [.create, .update, .delete, .read])
    ]
    
    model.listPluralName = "EventRsvps"
    model.syncPluralName = "EventRsvps"
    
    model.attributes(
      .index(fields: ["owner", "parentId"], name: nil),
      .index(fields: ["owner", "parentType", "eventStartTime", "createdAt"], name: "eventRsvpsByOwnerAndParentTypeAndEventStartTimeAndCreatedAt"),
      .primaryKey(fields: [eventRsvp.owner, eventRsvp.parentId])
    )
    
    model.fields(
      .field(eventRsvp.parentId, is: .required, ofType: .string),
      .field(eventRsvp.parentType, is: .optional, ofType: .enum(type: EventRsvpParentType.self)),
      .field(eventRsvp.eventStartTime, is: .required, ofType: .dateTime),
      .field(eventRsvp.owner, is: .required, ofType: .string),
      .belongsTo(eventRsvp.userProfile, is: .optional, ofType: UserProfile.self, targetNames: ["userProfileId"]),
      .belongsTo(eventRsvp.socialProof, is: .optional, ofType: SocialProof.self, targetNames: ["socialProofId"]),
      .belongsTo(eventRsvp.meetup, is: .optional, ofType: Meetup.self, targetNames: ["meetupId"]),
      .field(eventRsvp.createdAt, is: .required, ofType: .dateTime),
      .field(eventRsvp.updatedAt, is: .optional, isReadOnly: true, ofType: .dateTime)
    )
    }
    public class Path: ModelPath<EventRsvp> { }
    
    public static var rootPath: PropertyContainerPath? { Path() }
}

extension EventRsvp: ModelIdentifiable {
  public typealias IdentifierFormat = ModelIdentifierFormat.Custom
  public typealias IdentifierProtocol = ModelIdentifier<Self, ModelIdentifierFormat.Custom>
}

extension EventRsvp.IdentifierProtocol {
  public static func identifier(owner: String,
      parentId: String) -> Self {
    .make(fields:[(name: "owner", value: owner), (name: "parentId", value: parentId)])
  }
}
extension ModelPath where ModelType == EventRsvp {
  public var parentId: FieldPath<String>   {
      string("parentId") 
    }
  public var eventStartTime: FieldPath<Temporal.DateTime>   {
      datetime("eventStartTime") 
    }
  public var owner: FieldPath<String>   {
      string("owner") 
    }
  public var userProfile: ModelPath<UserProfile>   {
      UserProfile.Path(name: "userProfile", parent: self) 
    }
  public var socialProof: ModelPath<SocialProof>   {
      SocialProof.Path(name: "socialProof", parent: self) 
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