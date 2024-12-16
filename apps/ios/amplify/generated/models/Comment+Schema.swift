// swiftlint:disable all
import Amplify
import Foundation

extension Comment {
  // MARK: - CodingKeys 
   public enum CodingKeys: String, ModelKey {
    case id
    case content
    case visibility
    case threadId
    case parentType
    case type
    case pinnedState
    case version
    case isEdited
    case author
    case likesCount
    case likes
    case commentsCount
    case replies
    case parent
    case createdAt
    case images
    case updatedAt
  }
  
  public static let keys = CodingKeys.self
  //  MARK: - ModelSchema 
  
  public static let schema = defineSchema { model in
    let comment = Comment.keys
    
    model.authRules = [
      rule(allow: .private, operations: [.read]),
      rule(allow: .groups, groupClaim: "cognito:groups", groups: ["content"], provider: .userPools, operations: [.create, .update, .delete, .read]),
      rule(allow: .owner, ownerField: "owner", identityClaim: "cognito:username", provider: .userPools, operations: [.create, .update, .delete, .read])
    ]
    
    model.listPluralName = "Comments"
    model.syncPluralName = "Comments"
    
    model.attributes(
      .index(fields: ["id"], name: nil),
      .index(fields: ["threadId", "parentId", "createdAt"], name: "commentsByThreadIdAndParentIdAndCreatedAt"),
      .index(fields: ["threadId", "pinnedState", "createdAt"], name: "commentsByThreadIdAndPinnedStateAndCreatedAt"),
      .index(fields: ["type", "createdAt"], name: "byType"),
      .primaryKey(fields: [comment.id])
    )
    
    model.fields(
      .field(comment.id, is: .required, ofType: .string),
      .field(comment.content, is: .required, ofType: .string),
      .field(comment.visibility, is: .required, ofType: .enum(type: CommentVisibility.self)),
      .field(comment.threadId, is: .required, ofType: .string),
      .field(comment.parentType, is: .optional, ofType: .enum(type: CommentParentType.self)),
      .field(comment.type, is: .optional, ofType: .enum(type: CommentType.self)),
      .field(comment.pinnedState, is: .optional, ofType: .enum(type: CommentPinnedState.self)),
      .field(comment.version, is: .optional, ofType: .int),
      .field(comment.isEdited, is: .optional, ofType: .bool),
      .belongsTo(comment.author, is: .optional, ofType: UserProfile.self, targetNames: ["owner"]),
      .field(comment.likesCount, is: .optional, ofType: .int),
      .hasMany(comment.likes, is: .optional, ofType: CommentLike.self, associatedFields: [CommentLike.keys.comment]),
      .field(comment.commentsCount, is: .optional, ofType: .int),
      .hasMany(comment.replies, is: .optional, ofType: Comment.self, associatedFields: [Comment.keys.replies]),
      .belongsTo(comment.parent, is: .optional, ofType: Comment.self, targetNames: ["parentId"]),
      .field(comment.createdAt, is: .required, ofType: .dateTime),
      .field(comment.images, is: .optional, ofType: .embeddedCollection(of: CdnImage.self)),
      .field(comment.updatedAt, is: .optional, isReadOnly: true, ofType: .dateTime)
    )
    }
    public class Path: ModelPath<Comment> { }
    
    public static var rootPath: PropertyContainerPath? { Path() }
}

extension Comment: ModelIdentifiable {
  public typealias IdentifierFormat = ModelIdentifierFormat.Default
  public typealias IdentifierProtocol = DefaultModelIdentifier<Self>
}
extension ModelPath where ModelType == Comment {
  public var id: FieldPath<String>   {
      string("id") 
    }
  public var content: FieldPath<String>   {
      string("content") 
    }
  public var threadId: FieldPath<String>   {
      string("threadId") 
    }
  public var version: FieldPath<Int>   {
      int("version") 
    }
  public var isEdited: FieldPath<Bool>   {
      bool("isEdited") 
    }
  public var author: ModelPath<UserProfile>   {
      UserProfile.Path(name: "author", parent: self) 
    }
  public var likesCount: FieldPath<Int>   {
      int("likesCount") 
    }
  public var likes: ModelPath<CommentLike>   {
      CommentLike.Path(name: "likes", isCollection: true, parent: self) 
    }
  public var commentsCount: FieldPath<Int>   {
      int("commentsCount") 
    }
  public var replies: ModelPath<Comment>   {
      Comment.Path(name: "replies", isCollection: true, parent: self) 
    }
  public var parent: ModelPath<Comment>   {
      Comment.Path(name: "parent", parent: self) 
    }
  public var createdAt: FieldPath<Temporal.DateTime>   {
      datetime("createdAt") 
    }
  public var updatedAt: FieldPath<Temporal.DateTime>   {
      datetime("updatedAt") 
    }
}