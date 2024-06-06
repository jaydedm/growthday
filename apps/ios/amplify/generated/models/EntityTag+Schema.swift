// swiftlint:disable all
import Amplify
import Foundation

extension EntityTag {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case id
    case entity
    case tag
    case createdAt
    case updatedAt
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let entityTag = EntityTag.keys
    
    model.authRules = [
      rule(allow: .public, provider: .iam, operations: [.read]),
      rule(allow: .public, provider: .apiKey, operations: [.read]),
      rule(allow: .private, operations: [.read]),
      rule(allow: .groups, groupClaim: "cognito:groups", groups: ["content"], provider: .userPools, operations: [.create, .update, .delete, .read])
    ]
    
    model.listPluralName = "EntityTags"
    model.syncPluralName = "EntityTags"
    
    model.attributes(
      .primaryKey(fields: [entityTag.id])
    )
    
    model.fields(
      .field(entityTag.id, is: .required, ofType: .string),
      .belongsTo(entityTag.entity, is: .optional, ofType: Entity.self, targetNames: ["entityId"]),
      .belongsTo(entityTag.tag, is: .optional, ofType: Tag.self, targetNames: ["tagId"]),
      .field(entityTag.createdAt, is: .optional, isReadOnly: true, ofType: .dateTime),
      .field(entityTag.updatedAt, is: .optional, isReadOnly: true, ofType: .dateTime)
    )
    }
    public class Path: ModelPath<EntityTag> { }
    
    public static var rootPath: PropertyContainerPath? { Path() }
}

extension EntityTag: ModelIdentifiable {
  public typealias IdentifierFormat = ModelIdentifierFormat.Default
  public typealias IdentifierProtocol = DefaultModelIdentifier<Self>
}
extension ModelPath where ModelType == EntityTag {
  public var id: FieldPath<String>   {
      string("id") 
    }
  public var entity: ModelPath<Entity>   {
      Entity.Path(name: "entity", parent: self) 
    }
  public var tag: ModelPath<Tag>   {
      Tag.Path(name: "tag", parent: self) 
    }
  public var createdAt: FieldPath<Temporal.DateTime>   {
      datetime("createdAt") 
    }
  public var updatedAt: FieldPath<Temporal.DateTime>   {
      datetime("updatedAt") 
    }
}