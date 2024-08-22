// swiftlint:disable all
import Amplify
import Foundation

extension ActiveViewSession {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case id
    case userProfile
    case socialProof
    case heartbeatCount
    case createdAt
    case updatedAt
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let activeViewSession = ActiveViewSession.keys
    
    model.authRules = [
      rule(allow: .private, operations: [.read]),
      rule(allow: .public, provider: .iam, operations: [.read]),
      rule(allow: .public, provider: .apiKey, operations: [.read]),
      rule(allow: .groups, groupClaim: "cognito:groups", groups: ["content"], provider: .userPools, operations: [.create, .update, .delete, .read]),
      rule(allow: .owner, ownerField: "owner", identityClaim: "cognito:username", provider: .userPools, operations: [.create, .update, .delete, .read])
    ]
    
    model.listPluralName = "ActiveViewSessions"
    model.syncPluralName = "ActiveViewSessions"
    
    model.attributes(
      .index(fields: ["id"], name: nil),
      .index(fields: ["entityId", "updatedAt"], name: "activeViewSessionsByEntityIdAndUpdatedAt"),
      .index(fields: ["userProfileId"], name: "activeViewSessionsByUserProfileId"),
      .primaryKey(fields: [activeViewSession.id])
    )
    
    model.fields(
      .field(activeViewSession.id, is: .required, ofType: .string),
      .belongsTo(activeViewSession.userProfile, is: .optional, ofType: UserProfile.self, targetNames: ["userProfileId"]),
      .belongsTo(activeViewSession.socialProof, is: .optional, ofType: SocialProof.self, targetNames: ["entityId"]),
      .field(activeViewSession.heartbeatCount, is: .required, ofType: .int),
      .field(activeViewSession.createdAt, is: .required, ofType: .dateTime),
      .field(activeViewSession.updatedAt, is: .required, ofType: .dateTime)
    )
    }
    public class Path: ModelPath<ActiveViewSession> { }
    
    public static var rootPath: PropertyContainerPath? { Path() }
}

extension ActiveViewSession: ModelIdentifiable {
  public typealias IdentifierFormat = ModelIdentifierFormat.Default
  public typealias IdentifierProtocol = DefaultModelIdentifier<Self>
}
extension ModelPath where ModelType == ActiveViewSession {
  public var id: FieldPath<String>   {
      string("id") 
    }
  public var userProfile: ModelPath<UserProfile>   {
      UserProfile.Path(name: "userProfile", parent: self) 
    }
  public var socialProof: ModelPath<SocialProof>   {
      SocialProof.Path(name: "socialProof", parent: self) 
    }
  public var heartbeatCount: FieldPath<Int>   {
      int("heartbeatCount") 
    }
  public var createdAt: FieldPath<Temporal.DateTime>   {
      datetime("createdAt") 
    }
  public var updatedAt: FieldPath<Temporal.DateTime>   {
      datetime("updatedAt") 
    }
}