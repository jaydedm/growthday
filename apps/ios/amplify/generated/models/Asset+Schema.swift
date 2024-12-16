// swiftlint:disable all
import Amplify
import Foundation

extension Asset {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case id
    case locator
    case title
    case description
    case assetType
    case offering
    case entity
    case createdAt
    case updatedAt
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let asset = Asset.keys
    
    model.authRules = [
      rule(allow: .public, provider: .iam, operations: [.read]),
      rule(allow: .public, provider: .apiKey, operations: [.read]),
      rule(allow: .private, operations: [.read]),
      rule(allow: .groups, groupClaim: "cognito:groups", groups: ["content"], provider: .userPools, operations: [.create, .update, .delete, .read])
    ]
    
    model.listPluralName = "Assets"
    model.syncPluralName = "Assets"
    
    model.attributes(
      .index(fields: ["entityId"], name: "assetsByEntityId"),
      .primaryKey(fields: [asset.id])
    )
    
    model.fields(
      .field(asset.id, is: .required, ofType: .string),
      .field(asset.locator, is: .required, ofType: .string),
      .field(asset.title, is: .optional, ofType: .string),
      .field(asset.description, is: .optional, ofType: .string),
      .field(asset.assetType, is: .required, ofType: .enum(type: AssetType.self)),
      .belongsTo(asset.offering, is: .optional, ofType: Offering.self, targetNames: ["offeringId"]),
      .belongsTo(asset.entity, is: .optional, ofType: Entity.self, targetNames: ["entityId"]),
      .field(asset.createdAt, is: .optional, isReadOnly: true, ofType: .dateTime),
      .field(asset.updatedAt, is: .optional, isReadOnly: true, ofType: .dateTime)
    )
    }
    public class Path: ModelPath<Asset> { }
    
    public static var rootPath: PropertyContainerPath? { Path() }
}

extension Asset: ModelIdentifiable {
  public typealias IdentifierFormat = ModelIdentifierFormat.Default
  public typealias IdentifierProtocol = DefaultModelIdentifier<Self>
}
extension ModelPath where ModelType == Asset {
  public var id: FieldPath<String>   {
      string("id") 
    }
  public var locator: FieldPath<String>   {
      string("locator") 
    }
  public var title: FieldPath<String>   {
      string("title") 
    }
  public var description: FieldPath<String>   {
      string("description") 
    }
  public var offering: ModelPath<Offering>   {
      Offering.Path(name: "offering", parent: self) 
    }
  public var entity: ModelPath<Entity>   {
      Entity.Path(name: "entity", parent: self) 
    }
  public var createdAt: FieldPath<Temporal.DateTime>   {
      datetime("createdAt") 
    }
  public var updatedAt: FieldPath<Temporal.DateTime>   {
      datetime("updatedAt") 
    }
}