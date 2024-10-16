// swiftlint:disable all
import Amplify
import Foundation

extension CommentLike {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case id
    case threadId
    case socialProof
    case userProfile
    case createdAt
    case updatedAt
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let commentLike = CommentLike.keys
    
    model.authRules = [
      rule(allow: .private, operations: [.read]),
      rule(allow: .groups, groupClaim: "cognito:groups", groups: ["content"], provider: .userPools, operations: [.create, .update, .delete, .read]),
      rule(allow: .owner, ownerField: "owner", identityClaim: "cognito:username", provider: .userPools, operations: [.create, .update, .delete, .read])
    ]
    
    model.listPluralName = "CommentLikes"
    model.syncPluralName = "CommentLikes"
    
    model.attributes(
      .index(fields: ["commentId", "userProfileId"], name: "commentLikesByCommentIdAndUserProfileId"),
      .index(fields: ["userProfileId", "threadId"], name: "commentLikesByUserProfileIdAndThreadId"),
      .primaryKey(fields: [commentLike.id])
    )
    
    model.fields(
      .field(commentLike.id, is: .required, ofType: .string),
      .field(commentLike.threadId, is: .required, ofType: .string),
      .belongsTo(commentLike.socialProof, is: .optional, ofType: SocialProof.self, targetNames: ["commentId"]),
      .belongsTo(commentLike.userProfile, is: .optional, ofType: UserProfile.self, targetNames: ["userProfileId"]),
      .field(commentLike.createdAt, is: .optional, isReadOnly: true, ofType: .dateTime),
      .field(commentLike.updatedAt, is: .optional, isReadOnly: true, ofType: .dateTime)
    )
    }
    public class Path: ModelPath<CommentLike> { }
    
    public static var rootPath: PropertyContainerPath? { Path() }
}

extension CommentLike: ModelIdentifiable {
  public typealias IdentifierFormat = ModelIdentifierFormat.Default
  public typealias IdentifierProtocol = DefaultModelIdentifier<Self>
}
extension ModelPath where ModelType == CommentLike {
  public var id: FieldPath<String>   {
      string("id") 
    }
  public var threadId: FieldPath<String>   {
      string("threadId") 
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