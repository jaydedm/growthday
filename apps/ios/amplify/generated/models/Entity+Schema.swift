// swiftlint:disable all
import Amplify
import Foundation

extension Entity {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case slugId
    case entityType
    case title
    case description
    case publishAt
    case validUntil
    case liveState
    case startTime
    case duration
    case redirectId
    case visibility
    case shareContent
    case images
    case assets
    case tags
    case order
    case rootSlugId
    case children
    case parent
    case authorPublicProfileId
    case createdAt
    case updatedAt
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let entity = Entity.keys
    
    model.authRules = [
      rule(allow: .public, provider: .iam, operations: [.read]),
      rule(allow: .public, provider: .apiKey, operations: [.read]),
      rule(allow: .private, operations: [.read]),
      rule(allow: .groups, groupClaim: "cognito:groups", groups: ["content"], provider: .userPools, operations: [.create, .update, .delete, .read])
    ]
    
    model.listPluralName = "Entities"
    model.syncPluralName = "Entities"
    
    model.attributes(
      .index(fields: ["slugId"], name: nil),
      .index(fields: ["entityType", "publishAt"], name: "entitiesByEntityTypeAndPublishAt"),
      .primaryKey(fields: [entity.slugId])
    )
    
    model.fields(
      .field(entity.slugId, is: .required, ofType: .string),
      .field(entity.entityType, is: .required, ofType: .enum(type: EntityType.self)),
      .field(entity.title, is: .required, ofType: .string),
      .field(entity.description, is: .optional, ofType: .string),
      .field(entity.publishAt, is: .optional, ofType: .date),
      .field(entity.validUntil, is: .optional, ofType: .dateTime),
      .field(entity.liveState, is: .optional, ofType: .enum(type: EntityLiveState.self)),
      .field(entity.startTime, is: .optional, ofType: .dateTime),
      .field(entity.duration, is: .optional, ofType: .int),
      .field(entity.redirectId, is: .optional, ofType: .string),
      .field(entity.visibility, is: .required, ofType: .enum(type: EntityVisibility.self)),
      .field(entity.shareContent, is: .optional, ofType: .embedded(type: EntityShareContent.self)),
      .field(entity.images, is: .optional, ofType: .embeddedCollection(of: EntityImage.self)),
      .hasMany(entity.assets, is: .optional, ofType: Asset.self, associatedFields: [Asset.keys.entity]),
      .hasMany(entity.tags, is: .optional, ofType: EntityTag.self, associatedFields: [EntityTag.keys.entity]),
      .field(entity.order, is: .optional, ofType: .int),
      .field(entity.rootSlugId, is: .optional, ofType: .string),
      .hasOne(entity.children, is: .optional, ofType: EntityRelations.self, associatedFields: [EntityRelations.keys.entity]),
      .belongsTo(entity.parent, is: .optional, ofType: EntityRelations.self, targetNames: ["parentId"]),
      .field(entity.authorPublicProfileId, is: .optional, ofType: .string),
      .field(entity.createdAt, is: .optional, isReadOnly: true, ofType: .dateTime),
      .field(entity.updatedAt, is: .optional, isReadOnly: true, ofType: .dateTime)
    )
    }
    public class Path: ModelPath<Entity> { }
    
    public static var rootPath: PropertyContainerPath? { Path() }
}

extension Entity: ModelIdentifiable {
  public typealias IdentifierFormat = ModelIdentifierFormat.Custom
  public typealias IdentifierProtocol = ModelIdentifier<Self, ModelIdentifierFormat.Custom>
}

extension Entity.IdentifierProtocol {
  public static func identifier(slugId: String) -> Self {
    .make(fields:[(name: "slugId", value: slugId)])
  }
}
extension ModelPath where ModelType == Entity {
  public var slugId: FieldPath<String>   {
      string("slugId") 
    }
  public var title: FieldPath<String>   {
      string("title") 
    }
  public var description: FieldPath<String>   {
      string("description") 
    }
  public var publishAt: FieldPath<Temporal.Date>   {
      date("publishAt") 
    }
  public var validUntil: FieldPath<Temporal.DateTime>   {
      datetime("validUntil") 
    }
  public var startTime: FieldPath<Temporal.DateTime>   {
      datetime("startTime") 
    }
  public var duration: FieldPath<Int>   {
      int("duration") 
    }
  public var redirectId: FieldPath<String>   {
      string("redirectId") 
    }
  public var assets: ModelPath<Asset>   {
      Asset.Path(name: "assets", isCollection: true, parent: self) 
    }
  public var tags: ModelPath<EntityTag>   {
      EntityTag.Path(name: "tags", isCollection: true, parent: self) 
    }
  public var order: FieldPath<Int>   {
      int("order") 
    }
  public var rootSlugId: FieldPath<String>   {
      string("rootSlugId") 
    }
  public var children: ModelPath<EntityRelations>   {
      EntityRelations.Path(name: "children", parent: self) 
    }
  public var parent: ModelPath<EntityRelations>   {
      EntityRelations.Path(name: "parent", parent: self) 
    }
  public var authorPublicProfileId: FieldPath<String>   {
      string("authorPublicProfileId") 
    }
  public var createdAt: FieldPath<Temporal.DateTime>   {
      datetime("createdAt") 
    }
  public var updatedAt: FieldPath<Temporal.DateTime>   {
      datetime("updatedAt") 
    }
}