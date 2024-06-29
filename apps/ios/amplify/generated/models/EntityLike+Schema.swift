// swiftlint:disable all
import Amplify
import Foundation

extension EntityLike {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case id
    case socialProof
    case userProfile
    case createdAt
    case updatedAt
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let entityLike = EntityLike.keys
    
    model.authRules = [
      rule(allow: .private, operations: [.read]),
      rule(allow: .public, provider: .iam, operations: [.read]),
      rule(allow: .public, provider: .apiKey, operations: [.read]),
      rule(allow: .groups, groupClaim: "cognito:groups", groups: ["content"], provider: .userPools, operations: [.create, .update, .delete, .read]),
      rule(allow: .owner, ownerField: "owner", identityClaim: "cognito:username", provider: .userPools, operations: [.create, .update, .delete, .read])
    ]
    
    model.listPluralName = "EntityLikes"
    model.syncPluralName = "EntityLikes"
    
    model.attributes(
      .index(fields: ["entityId", "userProfileId"], name: "entityLikesByEntityIdAndUserProfileId"),
      .index(fields: ["userProfileId"], name: "entityLikesByUserProfileId"),
      .primaryKey(fields: [entityLike.id])
    )
    
    model.fields(
      .field(entityLike.id, is: .required, ofType: .string),
      .belongsTo(entityLike.socialProof, is: .optional, ofType: SocialProof.self, targetNames: ["entityId"]),
      .belongsTo(entityLike.userProfile, is: .optional, ofType: UserProfile.self, targetNames: ["userProfileId"]),
      .field(entityLike.createdAt, is: .optional, isReadOnly: true, ofType: .dateTime),
      .field(entityLike.updatedAt, is: .optional, isReadOnly: true, ofType: .dateTime)
    )
    }
    public class Path: ModelPath<EntityLike> { }
    
    public static var rootPath: PropertyContainerPath? { Path() }
}

extension EntityLike: ModelIdentifiable {
  public typealias IdentifierFormat = ModelIdentifierFormat.Default
  public typealias IdentifierProtocol = DefaultModelIdentifier<Self>
}
extension ModelPath where ModelType == EntityLike {
  public var id: FieldPath<String>   {
      string("id") 
    }
  public var socialProof: ModelPath<SocialProof>   {
      SocialProof.Path(name: "socialProof", parent: self) 
    }
  public var userProfile: ModelPath<UserProfile>   {
      UserProfile.Path(name: "userProfile", parent: self) 
    }
  public var createdAt: FieldPath<Temporal.DateTime>   {
      datetime("createdAt") 
    }
  public var updatedAt: FieldPath<Temporal.DateTime>   {
      datetime("updatedAt") 
    }
}