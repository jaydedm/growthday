// swiftlint:disable all
import Amplify
import Foundation

extension EntityViews {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case entityId
    case version
    case viewerCount
    case sessions
    case createdAt
    case updatedAt
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let entityViews = EntityViews.keys
    
    model.authRules = [
      rule(allow: .public, provider: .iam, operations: [.read]),
      rule(allow: .public, provider: .apiKey, operations: [.read]),
      rule(allow: .private, operations: [.create, .read, .update]),
      rule(allow: .groups, groupClaim: "cognito:groups", groups: ["content"], provider: .userPools, operations: [.create, .update, .delete, .read])
    ]
    
    model.listPluralName = "EntityViews"
    model.syncPluralName = "EntityViews"
    
    model.attributes(
      .index(fields: ["entityId"], name: nil),
      .primaryKey(fields: [entityViews.entityId])
    )
    
    model.fields(
      .field(entityViews.entityId, is: .required, ofType: .string),
      .field(entityViews.version, is: .optional, ofType: .int),
      .field(entityViews.viewerCount, is: .optional, ofType: .int),
      .hasMany(entityViews.sessions, is: .optional, ofType: ViewSession.self, associatedFields: [ViewSession.keys.entityView]),
      .field(entityViews.createdAt, is: .optional, isReadOnly: true, ofType: .dateTime),
      .field(entityViews.updatedAt, is: .optional, isReadOnly: true, ofType: .dateTime)
    )
    }
    public class Path: ModelPath<EntityViews> { }
    
    public static var rootPath: PropertyContainerPath? { Path() }
}

extension EntityViews: ModelIdentifiable {
  public typealias IdentifierFormat = ModelIdentifierFormat.Custom
  public typealias IdentifierProtocol = ModelIdentifier<Self, ModelIdentifierFormat.Custom>
}

extension EntityViews.IdentifierProtocol {
  public static func identifier(entityId: String) -> Self {
    .make(fields:[(name: "entityId", value: entityId)])
  }
}
extension ModelPath where ModelType == EntityViews {
  public var entityId: FieldPath<String>   {
      string("entityId") 
    }
  public var version: FieldPath<Int>   {
      int("version") 
    }
  public var viewerCount: FieldPath<Int>   {
      int("viewerCount") 
    }
  public var sessions: ModelPath<ViewSession>   {
      ViewSession.Path(name: "sessions", isCollection: true, parent: self) 
    }
  public var createdAt: FieldPath<Temporal.DateTime>   {
      datetime("createdAt") 
    }
  public var updatedAt: FieldPath<Temporal.DateTime>   {
      datetime("updatedAt") 
    }
}