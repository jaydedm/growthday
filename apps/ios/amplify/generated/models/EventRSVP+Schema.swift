// swiftlint:disable all
import Amplify
import Foundation

extension EventRSVP {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case entityId
    case owner
    case userProfile
    case socialProof
    case createdAt
    case updatedAt
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let eventRSVP = EventRSVP.keys
    
    model.authRules = [
      rule(allow: .private, operations: [.read]),
      rule(allow: .public, provider: .iam, operations: [.read]),
      rule(allow: .public, provider: .apiKey, operations: [.read]),
      rule(allow: .groups, groupClaim: "cognito:groups", groups: ["content"], provider: .userPools, operations: [.create, .update, .delete, .read]),
      rule(allow: .owner, ownerField: "owner", identityClaim: "cognito:username", provider: .userPools, operations: [.create, .update, .delete, .read])
    ]
    
    model.listPluralName = "EventRSVPS"
    model.syncPluralName = "EventRSVPS"
    
    model.attributes(
      .index(fields: ["owner", "entityId"], name: nil),
      .index(fields: ["entityId", "createdAt"], name: "eventRSVPSByEntityIdAndCreatedAt"),
      .primaryKey(fields: [eventRSVP.owner, eventRSVP.entityId])
    )
    
    model.fields(
      .field(eventRSVP.entityId, is: .required, ofType: .string),
      .field(eventRSVP.owner, is: .required, ofType: .string),
      .belongsTo(eventRSVP.userProfile, is: .optional, ofType: UserProfile.self, targetNames: ["userProfileId"]),
      .belongsTo(eventRSVP.socialProof, is: .optional, ofType: SocialProof.self, targetNames: ["socialProofId"]),
      .field(eventRSVP.createdAt, is: .optional, ofType: .dateTime),
      .field(eventRSVP.updatedAt, is: .optional, isReadOnly: true, ofType: .dateTime)
    )
    }
    public class Path: ModelPath<EventRSVP> { }
    
    public static var rootPath: PropertyContainerPath? { Path() }
}

extension EventRSVP: ModelIdentifiable {
  public typealias IdentifierFormat = ModelIdentifierFormat.Custom
  public typealias IdentifierProtocol = ModelIdentifier<Self, ModelIdentifierFormat.Custom>
}

extension EventRSVP.IdentifierProtocol {
  public static func identifier(owner: String,
      entityId: String) -> Self {
    .make(fields:[(name: "owner", value: owner), (name: "entityId", value: entityId)])
  }
}
extension ModelPath where ModelType == EventRSVP {
  public var entityId: FieldPath<String>   {
      string("entityId") 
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
  public var createdAt: FieldPath<Temporal.DateTime>   {
      datetime("createdAt") 
    }
  public var updatedAt: FieldPath<Temporal.DateTime>   {
      datetime("updatedAt") 
    }
}