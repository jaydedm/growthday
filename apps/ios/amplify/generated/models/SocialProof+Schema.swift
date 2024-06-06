// swiftlint:disable all
import Amplify
import Foundation

extension SocialProof {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case entityId
    case likesCount
    case likes
    case createdAt
    case updatedAt
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let socialProof = SocialProof.keys
    
    model.authRules = [
      rule(allow: .public, provider: .iam, operations: [.read]),
      rule(allow: .public, provider: .apiKey, operations: [.read]),
      rule(allow: .private, operations: [.create, .read, .update]),
      rule(allow: .groups, groupClaim: "cognito:groups", groups: ["content"], provider: .userPools, operations: [.create, .update, .delete, .read])
    ]
    
    model.listPluralName = "SocialProofs"
    model.syncPluralName = "SocialProofs"
    
    model.attributes(
      .index(fields: ["entityId"], name: nil),
      .primaryKey(fields: [socialProof.entityId])
    )
    
    model.fields(
      .field(socialProof.entityId, is: .required, ofType: .string),
      .field(socialProof.likesCount, is: .optional, ofType: .int),
      .hasMany(socialProof.likes, is: .optional, ofType: EntityLike.self, associatedFields: [EntityLike.keys.entity]),
      .field(socialProof.createdAt, is: .optional, isReadOnly: true, ofType: .dateTime),
      .field(socialProof.updatedAt, is: .optional, isReadOnly: true, ofType: .dateTime)
    )
    }
    public class Path: ModelPath<SocialProof> { }
    
    public static var rootPath: PropertyContainerPath? { Path() }
}

extension SocialProof: ModelIdentifiable {
  public typealias IdentifierFormat = ModelIdentifierFormat.Custom
  public typealias IdentifierProtocol = ModelIdentifier<Self, ModelIdentifierFormat.Custom>
}

extension SocialProof.IdentifierProtocol {
  public static func identifier(entityId: String) -> Self {
    .make(fields:[(name: "entityId", value: entityId)])
  }
}
extension ModelPath where ModelType == SocialProof {
  public var entityId: FieldPath<String>   {
      string("entityId") 
    }
  public var likesCount: FieldPath<Int>   {
      int("likesCount") 
    }
  public var likes: ModelPath<EntityLike>   {
      EntityLike.Path(name: "likes", isCollection: true, parent: self) 
    }
  public var createdAt: FieldPath<Temporal.DateTime>   {
      datetime("createdAt") 
    }
  public var updatedAt: FieldPath<Temporal.DateTime>   {
      datetime("updatedAt") 
    }
}