// swiftlint:disable all
import Amplify
import Foundation

extension EntityRelations {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case id
    case entity
    case entities
    case createdAt
    case updatedAt
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let entityRelations = EntityRelations.keys
    
    model.authRules = [
      rule(allow: .public, provider: .iam, operations: [.read]),
      rule(allow: .public, provider: .apiKey, operations: [.read]),
      rule(allow: .private, operations: [.read]),
      rule(allow: .groups, groupClaim: "cognito:groups", groups: ["content"], provider: .userPools, operations: [.create, .update, .delete, .read])
    ]
    
    model.listPluralName = "EntityRelations"
    model.syncPluralName = "EntityRelations"
    
    model.attributes(
      .primaryKey(fields: [entityRelations.id])
    )
    
    model.fields(
      .field(entityRelations.id, is: .required, ofType: .string),
      .belongsTo(entityRelations.entity, is: .optional, ofType: Entity.self, targetNames: ["childId"]),
      .hasMany(entityRelations.entities, is: .optional, ofType: Entity.self, associatedFields: [Entity.keys.parent]),
      .field(entityRelations.createdAt, is: .optional, isReadOnly: true, ofType: .dateTime),
      .field(entityRelations.updatedAt, is: .optional, isReadOnly: true, ofType: .dateTime)
    )
    }
    public class Path: ModelPath<EntityRelations> { }
    
    public static var rootPath: PropertyContainerPath? { Path() }
}

extension EntityRelations: ModelIdentifiable {
  public typealias IdentifierFormat = ModelIdentifierFormat.Default
  public typealias IdentifierProtocol = DefaultModelIdentifier<Self>
}
extension ModelPath where ModelType == EntityRelations {
  public var id: FieldPath<String>   {
      string("id") 
    }
  public var entity: ModelPath<Entity>   {
      Entity.Path(name: "entity", parent: self) 
    }
  public var entities: ModelPath<Entity>   {
      Entity.Path(name: "entities", isCollection: true, parent: self) 
    }
  public var createdAt: FieldPath<Temporal.DateTime>   {
      datetime("createdAt") 
    }
  public var updatedAt: FieldPath<Temporal.DateTime>   {
      datetime("updatedAt") 
    }
}