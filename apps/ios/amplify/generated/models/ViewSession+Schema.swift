// swiftlint:disable all
import Amplify
import Foundation

extension ViewSession {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case id
    case userProfileId
    case joinTime
    case lastHeartbeat
    case leaveTime
    case entityView
    case createdAt
    case updatedAt
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let viewSession = ViewSession.keys
    
    model.authRules = [
      rule(allow: .private, operations: [.read]),
      rule(allow: .public, provider: .iam, operations: [.read]),
      rule(allow: .public, provider: .apiKey, operations: [.read]),
      rule(allow: .groups, groupClaim: "cognito:groups", groups: ["content"], provider: .userPools, operations: [.create, .update, .delete, .read]),
      rule(allow: .owner, ownerField: "owner", identityClaim: "cognito:username", provider: .userPools, operations: [.create, .update, .delete, .read])
    ]
    
    model.listPluralName = "ViewSessions"
    model.syncPluralName = "ViewSessions"
    
    model.attributes(
      .index(fields: ["entityId", "userProfileId"], name: "viewSessionsByEntityIdAndUserProfileId"),
      .index(fields: ["userProfileId"], name: "viewSessionsByUserProfileId"),
      .primaryKey(fields: [viewSession.id])
    )
    
    model.fields(
      .field(viewSession.id, is: .required, ofType: .string),
      .field(viewSession.userProfileId, is: .required, ofType: .string),
      .field(viewSession.joinTime, is: .required, ofType: .dateTime),
      .field(viewSession.lastHeartbeat, is: .required, ofType: .dateTime),
      .field(viewSession.leaveTime, is: .optional, ofType: .dateTime),
      .belongsTo(viewSession.entityView, is: .optional, ofType: EntityViews.self, targetNames: ["entityId"]),
      .field(viewSession.createdAt, is: .optional, isReadOnly: true, ofType: .dateTime),
      .field(viewSession.updatedAt, is: .optional, isReadOnly: true, ofType: .dateTime)
    )
    }
    public class Path: ModelPath<ViewSession> { }
    
    public static var rootPath: PropertyContainerPath? { Path() }
}

extension ViewSession: ModelIdentifiable {
  public typealias IdentifierFormat = ModelIdentifierFormat.Default
  public typealias IdentifierProtocol = DefaultModelIdentifier<Self>
}
extension ModelPath where ModelType == ViewSession {
  public var id: FieldPath<String>   {
      string("id") 
    }
  public var userProfileId: FieldPath<String>   {
      string("userProfileId") 
    }
  public var joinTime: FieldPath<Temporal.DateTime>   {
      datetime("joinTime") 
    }
  public var lastHeartbeat: FieldPath<Temporal.DateTime>   {
      datetime("lastHeartbeat") 
    }
  public var leaveTime: FieldPath<Temporal.DateTime>   {
      datetime("leaveTime") 
    }
  public var entityView: ModelPath<EntityViews>   {
      EntityViews.Path(name: "entityView", parent: self) 
    }
  public var createdAt: FieldPath<Temporal.DateTime>   {
      datetime("createdAt") 
    }
  public var updatedAt: FieldPath<Temporal.DateTime>   {
      datetime("updatedAt") 
    }
}