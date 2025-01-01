// swiftlint:disable all
import Amplify
import Foundation

extension RecentlyPlayed {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case id
    case entityId
    case entityType
    case lastPlayedAt
    case playbackPercentage
    case completeTime
    case children
    case images
    case owner
    case createdAt
    case updatedAt
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let recentlyPlayed = RecentlyPlayed.keys
    
    model.authRules = [
      rule(allow: .owner, ownerField: "owner", identityClaim: "cognito:username", provider: .userPools, operations: [.create, .update, .delete, .read])
    ]
    
    model.listPluralName = "RecentlyPlayeds"
    model.syncPluralName = "RecentlyPlayeds"
    
    model.attributes(
      .index(fields: ["owner", "lastPlayedAt"], name: "recentlyPlayedsByOwnerAndLastPlayedAt"),
      .primaryKey(fields: [recentlyPlayed.id])
    )
    
    model.fields(
      .field(recentlyPlayed.id, is: .required, ofType: .string),
      .field(recentlyPlayed.entityId, is: .required, ofType: .string),
      .field(recentlyPlayed.entityType, is: .required, ofType: .enum(type: EntityType.self)),
      .field(recentlyPlayed.lastPlayedAt, is: .required, ofType: .dateTime),
      .field(recentlyPlayed.playbackPercentage, is: .required, ofType: .double),
      .field(recentlyPlayed.completeTime, is: .optional, ofType: .dateTime),
      .field(recentlyPlayed.children, is: .optional, ofType: .embeddedCollection(of: RecentlyPlayedChild.self)),
      .field(recentlyPlayed.images, is: .optional, ofType: .embeddedCollection(of: EntityImage.self)),
      .field(recentlyPlayed.owner, is: .optional, ofType: .string),
      .field(recentlyPlayed.createdAt, is: .optional, isReadOnly: true, ofType: .dateTime),
      .field(recentlyPlayed.updatedAt, is: .optional, isReadOnly: true, ofType: .dateTime)
    )
    }
    public class Path: ModelPath<RecentlyPlayed> { }
    
    public static var rootPath: PropertyContainerPath? { Path() }
}

extension RecentlyPlayed: ModelIdentifiable {
  public typealias IdentifierFormat = ModelIdentifierFormat.Default
  public typealias IdentifierProtocol = DefaultModelIdentifier<Self>
}
extension ModelPath where ModelType == RecentlyPlayed {
  public var id: FieldPath<String>   {
      string("id") 
    }
  public var entityId: FieldPath<String>   {
      string("entityId") 
    }
  public var lastPlayedAt: FieldPath<Temporal.DateTime>   {
      datetime("lastPlayedAt") 
    }
  public var playbackPercentage: FieldPath<Double>   {
      double("playbackPercentage") 
    }
  public var completeTime: FieldPath<Temporal.DateTime>   {
      datetime("completeTime") 
    }
  public var owner: FieldPath<String>   {
      string("owner") 
    }
  public var createdAt: FieldPath<Temporal.DateTime>   {
      datetime("createdAt") 
    }
  public var updatedAt: FieldPath<Temporal.DateTime>   {
      datetime("updatedAt") 
    }
}